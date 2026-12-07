import fs from "node:fs";
import path from "node:path";
import type {
  GuideDocument,
  GuideFrontmatter,
  GuideType,
  TeamRole,
} from "../types.ts";

export const REQUIRED_H2_SECTIONS = [
  "When to Use",
  "Recommended Operating Model & Implementation",
  "Anti-Patterns & Audit Findings",
  "Cross-Functional Team & Stakeholder Alignment",
  "Verification & Readiness Checklist",
] as const;

export const OPERATIONAL_CATEGORIES: ReadonlySet<string> = new Set([
  "pi-planning-delivery",
  "stakeholder-gov-governance",
  "sitecore-modernization",
  "qa-accessibility-release",
  "cloud-infra-sre",
  "security-wla-nist",
]);

export const REQUIRED_OPERATIONAL_H3_SECTIONS = [
  "Engineering Manager & Stakeholder Responsibilities",
  "Dev, QA, Infra & Sec Ownership Split",
  "Stage Handoffs, Gates & Escalation Paths",
  "Concrete Deliverables & Audit Artifacts",
] as const;

function parseYamlArray(raw: string): string[] {
  const trimmed = raw.trim();
  if (trimmed.startsWith("[") && trimmed.endsWith("]")) {
    const inner = trimmed.slice(1, -1).trim();
    if (!inner) return [];
    return inner
      .split(",")
      .map((s) => s.trim().replace(/^["']|["']$/g, ""))
      .filter(Boolean);
  }
  return trimmed
    ? [trimmed.replace(/^["']|["']$/g, "")]
    : [];
}

function slugifyHeading(text: string): string {
  return text
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "");
}

export function parseGuideMarkdown(filePath: string, raw: string): GuideDocument {
  const fmMatch = /^---\r?\n([\s\S]*?)\r?\n---\r?\n([\s\S]*)$/.exec(raw);
  if (!fmMatch) {
    throw new Error(`Missing YAML frontmatter in ${filePath}`);
  }

  const fmBlock = fmMatch[1] ?? "";
  const body = (fmMatch[2] ?? "").trim();
  const fields: Record<string, string> = {};

  for (const line of fmBlock.split(/\r?\n/)) {
    const m = /^([a-zA-Z0-9_-]+)\s*:\s*(.*)$/.exec(line.trim());
    if (m && m[1]) {
      fields[m[1]] = (m[2] ?? "").trim();
    }
  }

  const frontmatter: GuideFrontmatter = {
    name: (fields.name ?? "").replace(/^["']|["']$/g, ""),
    description: (fields.description ?? "").replace(/^["']|["']$/g, ""),
    category: (fields.category ?? "").replace(/^["']|["']$/g, ""),
    guideType: ((fields["guide-type"] ?? "playbook").replace(/^["']|["']$/g, "")) as GuideType,
    roles: parseYamlArray(fields.roles ?? "") as TeamRole[],
    standards: parseYamlArray(fields.standards ?? ""),
    systems: parseYamlArray(fields.systems ?? ""),
    experimentalGuide: fields.experimentalGuide === "true",
    lastVerified: (fields["last-verified"] ?? "").replace(/^["']|["']$/g, ""),
  };

  const headings: Array<{ level: number; text: string; slug: string }> = [];
  for (const line of body.split(/\r?\n/)) {
    const hm = /^(#{1,6})\s+(.+)$/.exec(line);
    if (hm && hm[1] && hm[2]) {
      const text = hm[2].trim();
      headings.push({
        level: hm[1].length,
        text,
        slug: slugifyHeading(text),
      });
    }
  }

  const h1 = headings.find((h) => h.level === 1);
  const title = h1 ? h1.text : frontmatter.name;

  const guideRefs: string[] = [];
  const refRegex = /\{\{\s*GUIDE_REF\(\s*['"]([a-z0-9-]+)['"]\s*\)\s*\}\}/g;
  let rm: RegExpExecArray | null = refRegex.exec(body);
  while (rm) {
    if (rm[1]) guideRefs.push(rm[1]);
    rm = refRegex.exec(body);
  }

  return {
    id: frontmatter.name || path.basename(filePath, ".md"),
    filePath,
    title,
    frontmatter,
    body,
    headings,
    guideRefs,
  };
}

export function loadAllGuides(guidesRoot: string): GuideDocument[] {
  const docs: GuideDocument[] = [];
  const categories = fs
    .readdirSync(guidesRoot, { withFileTypes: true })
    .filter((e) => e.isDirectory())
    .sort((a, b) => a.name.localeCompare(b.name));

  for (const catDir of categories) {
    const fullCatDir = path.join(guidesRoot, catDir.name);
    const files = fs
      .readdirSync(fullCatDir, { withFileTypes: true })
      .filter((e) => e.isFile() && e.name.endsWith(".md"))
      .sort((a, b) => a.name.localeCompare(b.name));
    for (const file of files) {
      const fullPath = path.join(fullCatDir, file.name);
      const raw = fs.readFileSync(fullPath, "utf8");
      docs.push(parseGuideMarkdown(fullPath, raw));
    }
  }
  return docs;
}
