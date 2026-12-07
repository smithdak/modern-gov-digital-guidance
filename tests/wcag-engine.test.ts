import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { WCAG_RULES } from "../src/scanners/rules-wcag.ts";
import {
  auditHtmlWcagModeA,
  compositeAlpha,
  contrastRatio,
  parseCssColor,
  resolveCssVars,
} from "../src/scanners/wcag-engine.ts";

const CLEAN_HTML = `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <title>Clean Civic Portal</title>
  <style>
    :root { --bg: #ffffff; --ink: #0f172a; --accent: #1d4ed8; --border: #64748b; }
    body { background-color: var(--bg); color: var(--ink); }
    button { min-width: 44px; min-height: 44px; border-color: var(--border); transition: opacity 150ms ease; }
    button:focus-visible { outline: 2px solid var(--accent); }
    @media (prefers-reduced-motion: reduce) { button { transition: none; } }
  </style>
</head>
<body>
  <a href="#main-content">Skip to main content</a>
  <main id="main-content">
    <h1>Public Draw Results</h1>
    <h2>Latest Announcement</h2>
    <img src="/seal.svg" alt="State digital portal emblem">
    <form>
      <label for="ticket-id">Ticket Identifier</label>
      <input id="ticket-id" type="text">
      <button type="submit">Check Ticket Status</button>
    </form>
    <p><a href="/results/april">View April winning draw results</a></p>
    <table>
      <thead><tr><th scope="col">Date</th><th scope="col">Numbers</th></tr></thead>
      <tbody><tr><td>2026-04-01</td><td>04-12-23-35-48</td></tr></tbody>
    </table>
    <iframe src="/embed" title="Official Draw Archive"></iframe>
  </main>
</body>
</html>`;

describe("WCAG 2.1 / 2.2 Mode A Pure-TS CSSOM + DOM + AccName Engine (22 Rules)", () => {
  it("defines exactly 22 WCAG rules and scores clean HTML 100/100 POUR", () => {
    assert.equal(WCAG_RULES.length, 22);
    const res = auditHtmlWcagModeA("clean.html", CLEAN_HTML, { level: "aaa" });
    assert.equal(res.findings.length, 0);
    assert.equal(res.pourScore.overall, 100);
  });

  it("computes sRGB contrast, alpha compositing, and var(--...) resolution accurately", () => {
    const black = parseCssColor("#000000")!;
    const white = parseCssColor("#ffffff")!;
    assert.equal(contrastRatio(black, white), 21);

    const semiBlack = parseCssColor("rgba(0, 0, 0, 0.5)")!;
    const comp = compositeAlpha(semiBlack, white);
    assert.equal(comp.r, 128);
    assert.ok(contrastRatio(semiBlack, white) > 3.9 && contrastRatio(semiBlack, white) < 4.1);

    const resolved = resolveCssVars("var(--primary, #000)", {
      "--primary": "var(--brand)",
      "--brand": "#1d4ed8",
    });
    assert.equal(resolved, "#1d4ed8");
  });

  it("triggers every single one of WCAG-001 through WCAG-022 cleanly", () => {
    const cases: Array<{ id: string; html: string; level?: "a" | "aa" | "aaa" }> = [
      { id: "WCAG-001", html: CLEAN_HTML.replace('lang="en"', "") },
      { id: "WCAG-002", html: CLEAN_HTML.replace("<title>Clean Civic Portal</title>", "<title></title>") },
      { id: "WCAG-003", html: CLEAN_HTML.replace('alt="State digital portal emblem"', "") },
      { id: "WCAG-004", html: CLEAN_HTML.replace("<main id=\"main-content\">", "<div id=\"main-content\">").replace("</main>", "</div>") },
      { id: "WCAG-005", html: CLEAN_HTML.replace('<a href="#main-content">Skip to main content</a>', "") },
      { id: "WCAG-006", html: CLEAN_HTML.replace("<h2>Latest Announcement</h2>", "<h4>Skipped Level</h4>") },
      { id: "WCAG-007", html: CLEAN_HTML.replace('<label for="ticket-id">Ticket Identifier</label>', "") },
      { id: "WCAG-008", html: CLEAN_HTML.replace("<button type=\"submit\">Check Ticket Status</button>", "<button type=\"submit\"></button>") },
      { id: "WCAG-009", html: CLEAN_HTML.replace("<h2>Latest Announcement</h2>", '<div onclick="open()">Open</div><h2>Latest Announcement</h2>') },
      { id: "WCAG-010", html: CLEAN_HTML.replace('type="submit"', 'type="submit" tabindex="4"') },
      { id: "WCAG-011", html: CLEAN_HTML.replace("outline: 2px solid var(--accent);", "outline: none;") },
      { id: "WCAG-012", html: CLEAN_HTML.replace("--ink: #0f172a;", "--ink: #cbd5e1;") },
      { id: "WCAG-013", html: CLEAN_HTML.replace("--border: #64748b;", "--border: #e2e8f0;") },
      { id: "WCAG-014", html: CLEAN_HTML.replace("min-width: 44px; min-height: 44px;", "width: 16px; height: 16px;") },
      { id: "WCAG-015", html: CLEAN_HTML.replace('initial-scale=1', 'initial-scale=1, user-scalable=no') },
      { id: "WCAG-016", html: CLEAN_HTML.replace('id="ticket-id"', 'id="ticket-id" role="notarole" aria-describedby="missing-id"') },
      { id: "WCAG-017", html: CLEAN_HTML.replace('<h2>Latest Announcement</h2>', '<h2 id="main-content">Dup</h2>') },
      { id: "WCAG-018", html: CLEAN_HTML.replace('<th scope="col">Date</th><th scope="col">Numbers</th>', "<td>Date</td><td>Numbers</td>") },
      { id: "WCAG-019", html: CLEAN_HTML.replace("View April winning draw results", "Click here") },
      { id: "WCAG-020", html: CLEAN_HTML.replace('title="Official Draw Archive"', "") },
      { id: "WCAG-021", html: CLEAN_HTML.replace("@media (prefers-reduced-motion: reduce) { button { transition: none; } }", ""), level: "aaa" },
      { id: "WCAG-022", html: CLEAN_HTML.replace("<h2>Latest Announcement</h2>", "<video autoplay src=\"/clip.mp4\"></video><h2>Latest Announcement</h2>") },
    ];

    assert.equal(cases.length, 22);
    for (const c of cases) {
      const res = auditHtmlWcagModeA("case.html", c.html, {
        level: c.level ?? "aa",
      });
      assert.ok(
        res.findings.some((f) => f.ruleId === c.id),
        `Expected ${c.id} to trigger on defective fixture`,
      );
    }
  });

  it("handles rgba() backgrounds, shorthand border:, font-weight: bold, nested var() fallbacks, and unclosed <p> tags accurately", () => {
    const rgbaHtml = CLEAN_HTML.replace(
      "<h2>Latest Announcement</h2>",
      '<h2>Latest Announcement</h2><div style="background: rgba(0, 0, 0, 0.9); color: #ffffff;">White on dark rgba</div>',
    );
    const rgbaRes = auditHtmlWcagModeA("rgba.html", rgbaHtml, { level: "aa" });
    assert.equal(rgbaRes.findings.filter((f) => f.ruleId === "WCAG-012").length, 0);

    const shorthandBorderHtml = CLEAN_HTML.replace(
      "border-color: var(--border);",
      "border: 1px solid #f1f5f9;",
    );
    const borderRes = auditHtmlWcagModeA("border.html", shorthandBorderHtml, { level: "aa" });
    assert.ok(borderRes.findings.some((f) => f.ruleId === "WCAG-013"));

    const boldLargeHtml = CLEAN_HTML.replace(
      "<h2>Latest Announcement</h2>",
      '<h2>Latest Announcement</h2><p style="font-size: 19px; font-weight: bold; color: #808080; background: #ffffff;">Large bold text passes 3.95:1 >= 3.0:1</p>',
    );
    const boldRes = auditHtmlWcagModeA("bold.html", boldLargeHtml, { level: "aa" });
    assert.equal(boldRes.findings.filter((f) => f.ruleId === "WCAG-012").length, 0);

    const nestedVar = resolveCssVars("var(--missing, rgba(15, 23, 42, 0.9))", {});
    assert.equal(nestedVar, "rgba(15, 23, 42, 0.9)");

    const unclosedPHtml = CLEAN_HTML.replace(
      "<h2>Latest Announcement</h2>",
      '<h2>Latest Announcement</h2><p style="background:#0f172a;color:#ffffff">Dark paragraph<p>Normal second paragraph on white',
    );
    const unclosedRes = auditHtmlWcagModeA("unclosed.html", unclosedPHtml, { level: "aa" });
    assert.equal(unclosedRes.findings.filter((f) => f.ruleId === "WCAG-012").length, 0);
  });
});
