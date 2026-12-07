import type {
  GuideDocument,
  HybridSearchIndex,
  IndexedDocRecord,
  SearchHit,
  TeamRole,
} from "../types.ts";

const STOP_WORDS: ReadonlySet<string> = new Set([
  "a",
  "an",
  "and",
  "are",
  "as",
  "at",
  "be",
  "by",
  "for",
  "from",
  "has",
  "have",
  "in",
  "into",
  "is",
  "it",
  "its",
  "of",
  "on",
  "or",
  "that",
  "the",
  "their",
  "this",
  "to",
  "was",
  "were",
  "will",
  "with",
]);

export function tokenizeText(input: string): string[] {
  const normalized = input
    .toLowerCase()
    .replace(/wla-scs:2024/g, "wla scs 2024 wla_scs_2024")
    .replace(/800-53/g, "800 53 nist80053")
    .replace(/2\.2/g, "2_2 wcag22")
    .replace(/2\.1/g, "2_1 wcag21")
    .replace(/10\.4/g, "10_4 xp104")
    .replace(/2\.x/g, "2x")
    .replace(/[^a-z0-9_]+/g, " ")
    .trim();

  if (!normalized) return [];
  const rawTokens = normalized.split(/\s+/);
  const result: string[] = [];
  for (const token of rawTokens) {
    if (token.length < 2 && token !== "a") continue;
    if (STOP_WORDS.has(token)) continue;
    result.push(token);
  }
  return result;
}

function extractSections(body: string): Array<{ heading: string; content: string }> {
  const lines = body.split(/\r?\n/);
  const sections: Array<{ heading: string; content: string }> = [];
  let currentHeading = "Overview";
  let buffer: string[] = [];

  for (const line of lines) {
    const match = /^#{1,3}\s+(.+)$/.exec(line);
    if (match) {
      if (buffer.length > 0) {
        const text = buffer.join("\n").trim();
        if (text) sections.push({ heading: currentHeading, content: text });
      }
      currentHeading = (match[1] ?? "Section").trim();
      buffer = [];
    } else {
      buffer.push(line);
    }
  }
  if (buffer.length > 0) {
    const text = buffer.join("\n").trim();
    if (text) sections.push({ heading: currentHeading, content: text });
  }
  return sections;
}

export function buildHybridIndex(
  guides: GuideDocument[],
  options: { k1?: number; b?: number; rrfK?: number } = {},
): HybridSearchIndex {
  const k1 = options.k1 ?? 1.5;
  const b = options.b ?? 0.75;
  const rrfK = options.rrfK ?? 60;

  // Sort deterministically by guide id so builds are byte-identical across OSes.
  const sorted = [...guides].sort((a, c) => a.id.localeCompare(c.id));
  const df: Record<string, number> = {};
  const draftDocs: Array<{
    guide: GuideDocument;
    tf: Record<string, number>;
    length: number;
    sections: Array<{ heading: string; content: string }>;
  }> = [];

  let totalLength = 0;

  for (const guide of sorted) {
    // Weight title, description, standards, and systems naturally by including them cleanly.
    const weightedCorpus = [
      guide.id.replace(/-/g, " "),
      guide.title,
      guide.title,
      guide.frontmatter.description,
      guide.frontmatter.category.replace(/-/g, " "),
      guide.frontmatter.roles.join(" "),
      guide.frontmatter.standards.join(" "),
      guide.frontmatter.systems.join(" "),
      guide.body,
    ].join("\n");

    const tokens = tokenizeText(weightedCorpus);
    const tf: Record<string, number> = {};
    for (const tok of tokens) {
      tf[tok] = (tf[tok] ?? 0) + 1;
    }

    const seenTerms = Object.keys(tf).sort();
    for (const term of seenTerms) {
      df[term] = (df[term] ?? 0) + 1;
    }

    totalLength += tokens.length;
    draftDocs.push({
      guide,
      tf,
      length: tokens.length,
      sections: extractSections(guide.body),
    });
  }

  const totalDocs = draftDocs.length;
  const avgDocLength = totalDocs > 0 ? totalLength / totalDocs : 1;

  // Deterministic sorted keys for IDF dictionary.
  const sortedTerms = Object.keys(df).sort();
  const idf: Record<string, number> = {};
  const sortedDf: Record<string, number> = {};

  for (const term of sortedTerms) {
    const docFreq = df[term] ?? 0;
    sortedDf[term] = docFreq;
    // Standard smooth IDF for cosine TF-IDF: ln((N + 1) / (df + 1)) + 1
    idf[term] = Number((Math.log((totalDocs + 1) / (docFreq + 1)) + 1).toFixed(6));
  }

  const docs: IndexedDocRecord[] = draftDocs.map(({ guide, tf, length, sections }) => {
    const sortedTf: Record<string, number> = {};
    let sumSq = 0;
    for (const term of Object.keys(tf).sort()) {
      const count = tf[term] ?? 0;
      sortedTf[term] = count;
      const sublinearTf = 1 + Math.log(count);
      const w = sublinearTf * (idf[term] ?? 1);
      sumSq += w * w;
    }

    const excerptSource =
      sections.find((s) => s.heading.toLowerCase().includes("when to use"))?.content ??
      guide.frontmatter.description;

    return {
      id: guide.id,
      title: guide.title,
      category: guide.frontmatter.category,
      description: guide.frontmatter.description,
      roles: [...guide.frontmatter.roles],
      standards: [...guide.frontmatter.standards],
      systems: [...guide.frontmatter.systems],
      guideType: guide.frontmatter.guideType,
      length,
      tf: sortedTf,
      tfidfNorm: Number(Math.sqrt(sumSq).toFixed(6)) || 1,
      excerpt: excerptSource.slice(0, 280).replace(/\s+/g, " ").trim(),
      sections,
    };
  });

  return {
    schemaVersion: "1.0.0",
    bm25: {
      k1,
      b,
      avgDocLength: Number(avgDocLength.toFixed(6)),
    },
    rrfK,
    totalDocs,
    df: sortedDf,
    idf,
    docs,
  };
}

export function queryHybridIndex(
  index: HybridSearchIndex,
  query: string,
  options: { top?: number; role?: TeamRole; category?: string } = {},
): SearchHit[] {
  const top = Math.max(1, options.top ?? 5);
  const queryTokens = tokenizeText(query);
  if (queryTokens.length === 0) return [];

  const queryTf: Record<string, number> = {};
  for (const tok of queryTokens) {
    queryTf[tok] = (queryTf[tok] ?? 0) + 1;
  }
  const uniqueQueryTerms = Object.keys(queryTf).sort();

  // Compute sublinear TF-IDF query vector norm
  let queryNormSq = 0;
  const queryWeights: Record<string, number> = {};
  for (const term of uniqueQueryTerms) {
    const tfVal = queryTf[term] ?? 1;
    const idfVal =
      index.idf[term] ?? Math.log((index.totalDocs + 1) / 1) + 1;
    const w = (1 + Math.log(tfVal)) * idfVal;
    queryWeights[term] = w;
    queryNormSq += w * w;
  }
  const queryNorm = Math.sqrt(queryNormSq) || 1;

  const candidates = index.docs.filter((doc) => {
    if (options.role && !doc.roles.includes(options.role)) return false;
    if (options.category && doc.category !== options.category) return false;
    return true;
  });

  const scored: Array<{
    doc: IndexedDocRecord;
    bm25: number;
    tfidf: number;
    matchedTerms: string[];
  }> = [];

  const { k1, b, avgDocLength } = index.bm25;
  const N = index.totalDocs;

  for (const doc of candidates) {
    let bm25 = 0;
    let dot = 0;
    const matchedTerms: string[] = [];

    for (const term of uniqueQueryTerms) {
      const f = doc.tf[term] ?? 0;
      if (f <= 0) continue;
      matchedTerms.push(term);

      const dfVal = index.df[term] ?? 0;
      // Okapi BM25 IDF: ln(1 + (N - df + 0.5) / (df + 0.5))
      const bm25Idf = Math.log(1 + (N - dfVal + 0.5) / (dfVal + 0.5));
      const denom = f + k1 * (1 - b + b * (doc.length / avgDocLength));
      bm25 += bm25Idf * ((f * (k1 + 1)) / denom);

      // Sublinear TF-IDF dot product
      const docW = (1 + Math.log(f)) * (index.idf[term] ?? 1);
      dot += docW * (queryWeights[term] ?? 0);
    }

    if (matchedTerms.length === 0) continue;

    const tfidf = dot / (doc.tfidfNorm * queryNorm);
    scored.push({ doc, bm25, tfidf, matchedTerms });
  }

  if (scored.length === 0) return [];

  // Deterministic ranking for BM25 and TF-IDF (tie-break strictly by doc.id)
  const byBm25 = [...scored].sort(
    (a, c) => c.bm25 - a.bm25 || a.doc.id.localeCompare(c.doc.id),
  );
  const byTfidf = [...scored].sort(
    (a, c) => c.tfidf - a.tfidf || a.doc.id.localeCompare(c.doc.id),
  );

  const bm25Ranks = new Map<string, number>();
  byBm25.forEach((item, idx) => bm25Ranks.set(item.doc.id, idx + 1));

  const tfidfRanks = new Map<string, number>();
  byTfidf.forEach((item, idx) => tfidfRanks.set(item.doc.id, idx + 1));

  const rrfK = index.rrfK;
  const hits: SearchHit[] = scored.map(({ doc, bm25, tfidf, matchedTerms }) => {
    const bm25Rank = bm25Ranks.get(doc.id) ?? scored.length;
    const tfidfRank = tfidfRanks.get(doc.id) ?? scored.length;
    const rrfScore = 1 / (rrfK + bm25Rank) + 1 / (rrfK + tfidfRank);
    return {
      id: doc.id,
      title: doc.title,
      category: doc.category,
      description: doc.description,
      roles: doc.roles,
      standards: doc.standards,
      rrfScore: Number(rrfScore.toFixed(6)),
      bm25Score: Number(bm25.toFixed(4)),
      tfidfScore: Number(tfidf.toFixed(4)),
      bm25Rank,
      tfidfRank,
      excerpt: doc.excerpt,
      matchedTerms,
    };
  });

  hits.sort(
    (a, c) =>
      c.rrfScore - a.rrfScore ||
      c.bm25Score - a.bm25Score ||
      a.id.localeCompare(c.id),
  );

  return hits.slice(0, top);
}
