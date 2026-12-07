import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import { describe, it } from "node:test";
import { fileURLToPath } from "node:url";
import { loadAllGuides } from "../src/build/guide-parser.ts";
import {
  formatDeliveryProfileBanner,
  loadMgdConfig,
} from "../src/config/mgdrc.ts";
import { buildHybridIndex, queryHybridIndex } from "../src/rag/hybrid.ts";
import {
  readGzipIndex,
  serializeDeterministicGzipIndex,
  SPILL_BYTE_LIMIT,
  spillOutputIfOversized,
} from "../src/rag/index-io.ts";

const REPO_ROOT = path.resolve(
  path.dirname(fileURLToPath(import.meta.url)),
  "..",
);

describe("Hybrid RAG Search (BM25 + Sublinear TF-IDF + RRF k=60)", () => {
  const guides = loadAllGuides(path.join(REPO_ROOT, "guides"));
  const index = buildHybridIndex(guides);

  it("indexes all 54 guides with exact BM25 and RRF parameters", () => {
    assert.equal(index.totalDocs, 54);
    assert.equal(index.bm25.k1, 1.5);
    assert.equal(index.bm25.b, 0.75);
    assert.equal(index.rrfK, 60);
  });

  it("serializes byte-identical gzip index with OS header byte normalized to 3 (Unix)", () => {
    const buf1 = serializeDeterministicGzipIndex(index);
    const buf2 = serializeDeterministicGzipIndex(index);
    assert.equal(Buffer.compare(buf1, buf2), 0);
    assert.equal(buf1[9], 3);
    assert.equal(buf1[4], 0);
    assert.equal(buf1[5], 0);
    assert.equal(buf1[6], 0);
    assert.equal(buf1[7], 0);

    const diskIndex = readGzipIndex(
      path.join(
        REPO_ROOT,
        "skills",
        "modern-gov-digital-guidance",
        "rag-index.json.gz",
      ),
    );
    assert.equal(diskIndex.totalDocs, 54);
  });

  it("returns deterministic ranked results and respects role/category filters", () => {
    const hitsA = queryHybridIndex(index, "ADA Title II April 2027 WCAG 2.2 AA", {
      top: 5,
    });
    const hitsB = queryHybridIndex(index, "ADA Title II April 2027 WCAG 2.2 AA", {
      top: 5,
    });
    assert.deepEqual(hitsA, hitsB);
    assert.equal(hitsA[0]?.id, "ada-title-ii-2027-wcag-22-engineering");

    const secOnly = queryHybridIndex(index, "WLA-SCS 2024 NIST 800-53 GovRAMP", {
      top: 5,
      role: "sec",
    });
    assert.ok(secOnly.length > 0);
    assert.ok(secOnly.every((h) => h.roles.includes("sec")));
  });

  it("handles empty or stop-word-only queries cleanly", () => {
    assert.deepEqual(queryHybridIndex(index, ""), []);
    assert.deepEqual(queryHybridIndex(index, "the and or of"), []);
  });

  it("loads .mgdrc delivery profile banner with telemetry strictly disabled", () => {
    const cfg = loadMgdConfig(REPO_ROOT, { telemetry: false });
    assert.equal(cfg.telemetry, false);
    assert.equal(cfg.deliveryProfile, "high-surge-regulated-portal");
    const banner = formatDeliveryProfileBanner(cfg);
    assert.ok(banner.includes("telemetry=off"));
    assert.ok(banner.includes("high-surge-regulated-portal"));
  });

  it("spills terminal output larger than 9.5 KB into a temp Markdown file", () => {
    const small = "Short guidance output";
    const smallRes = spillOutputIfOversized(small, "small-test");
    assert.equal(smallRes.spilled, false);
    assert.equal(smallRes.output, small);

    const large = "Guidance section content line.\n".repeat(450);
    assert.ok(Buffer.byteLength(large, "utf8") > SPILL_BYTE_LIMIT);
    const largeRes = spillOutputIfOversized(large, "large-test");
    assert.equal(largeRes.spilled, true);
    assert.ok(largeRes.spillFilePath && fs.existsSync(largeRes.spillFilePath));
    assert.equal(fs.readFileSync(largeRes.spillFilePath, "utf8"), large);
    assert.ok(Buffer.byteLength(largeRes.output, "utf8") <= SPILL_BYTE_LIMIT);
    fs.rmSync(largeRes.spillFilePath, { force: true });

    // Single oversized line (>9.5KB on one line) must also stay bounded <= SPILL_BYTE_LIMIT
    const hugeSingleLine = "x".repeat(14000);
    const singleRes = spillOutputIfOversized(hugeSingleLine, "single-line");
    assert.equal(singleRes.spilled, true);
    assert.ok(Buffer.byteLength(singleRes.output, "utf8") <= SPILL_BYTE_LIMIT);
    if (singleRes.spillFilePath) fs.rmSync(singleRes.spillFilePath, { force: true });
  });
});
