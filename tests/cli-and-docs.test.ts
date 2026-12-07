import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { describe, it } from "node:test";
import { fileURLToPath } from "node:url";
import vm from "node:vm";
import { validateRepository } from "../src/build/validate-repo.ts";
import {
  analyzeWorkspaceFiles,
  collectDoctorFileInputs,
  formatDoctorReport,
} from "../src/engines/doctor.ts";
import { analyzePiPlanCsv } from "../src/engines/pi-plan.ts";
import { evaluateReleaseGateCsv } from "../src/engines/release-gate.ts";
import { scoreModernizationCsv } from "../src/engines/modernization-score.ts";
import {
  buildScaffoldDeliverable,
  VALID_SCAFFOLD_TYPES,
} from "../src/engines/scaffold.ts";
import type { DoctorFileInput, DoctorReport, ScaffoldInput } from "../src/types.ts";

const REPO_ROOT = path.resolve(
  path.dirname(fileURLToPath(import.meta.url)),
  "..",
);
const CLI_PATH = path.join(
  REPO_ROOT,
  "skills",
  "modern-gov-digital-guidance",
  "modern-gov.mjs",
);
const SAMPLE_DIR = path.join(REPO_ROOT, "examples", "sample-gov-portal");

function runCompiledCli(args: string[]): {
  status: number;
  stdout: string;
  stderr: string;
} {
  const res = spawnSync(process.execPath, [CLI_PATH, ...args], {
    cwd: REPO_ROOT,
    encoding: "utf8",
  });
  return {
    status: res.status ?? 1,
    stdout: res.stdout ?? "",
    stderr: res.stderr ?? "",
  };
}

describe("Compiled CLI, Manifest Parity & Offline Docs Integrity", () => {
  it("validateRepository passes all 54 guides, 67 rules, 12 manifests, and neutrality checks", () => {
    const res = validateRepository();
    assert.equal(res.passed, true, res.errors.join("\n"));
  });

  it("CLI retrieve returns policy banner and grounded top matches offline", () => {
    const res = runCompiledCli([
      "retrieve",
      "ADA Title II April 2027 WCAG 2.2",
      "--top",
      "3",
      "--telemetry=false",
      "--no-spill",
    ]);
    assert.equal(res.status, 0);
    assert.ok(res.stdout.includes("MGD Policy Banner"));
    assert.ok(res.stdout.includes("ada-title-ii-2027-wcag-22-engineering"));
  });

  it("CLI scan emits valid SARIF 2.1.0 and enforces --fail-on-findings exit code", () => {
    const bad = runCompiledCli([
      "scan",
      "examples/sample-gov-portal",
      "--suite",
      "all",
      "--format",
      "sarif",
      "--fail-on-findings",
    ]);
    assert.equal(bad.status, 1);
    const sarif = JSON.parse(bad.stdout) as {
      version: string;
      runs: Array<{ results: unknown[]; tool: { driver: { rules: unknown[] } } }>;
    };
    assert.equal(sarif.version, "2.1.0");
    assert.equal(sarif.runs[0]?.tool.driver.rules.length, 67);
    assert.ok((sarif.runs[0]?.results.length ?? 0) > 20);

    const selfClean = runCompiledCli([
      "scan",
      ".",
      "--suite",
      "all",
      "--fail-on-findings",
    ]);
    assert.equal(selfClean.status, 0, selfClean.stdout);
    assert.ok(selfClean.stdout.includes("100/100 (A+)"));

    // Regression: boolean flags placed BEFORE positional targets must NOT swallow the target
    const flagBeforeTarget = runCompiledCli([
      "scan",
      "--fail-on-findings",
      "examples/sample-gov-portal",
    ]);
    assert.equal(flagBeforeTarget.status, 1);
    assert.ok(flagBeforeTarget.stdout.includes("Target: examples/sample-gov-portal"));

    const rgFlagBefore = runCompiledCli([
      "release-gate",
      "--fail-on-nogo",
      "examples/sample-gov-portal/release-readiness-checklist.csv",
    ]);
    assert.equal(rgFlagBefore.status, 1);
    assert.ok(rgFlagBefore.stdout.includes("NO-GO"));

    const retNoSpillBefore = runCompiledCli([
      "retrieve",
      "--no-spill",
      "ADA",
      "Title",
      "II",
    ]);
    assert.equal(retNoSpillBefore.status, 0);
    assert.ok(retNoSpillBefore.stdout.includes("ada-title-ii-2027-wcag-22-engineering"));
  });

  it("CLI install copies executable skills to temp dest, supports vscode alias, and rejects unknown agents", () => {
    const res = runCompiledCli([
      "install",
      "--all",
      "--agent",
      "all",
      "--dry-run",
      "--format",
      "json",
    ]);
    assert.equal(res.status, 0);
    const parsed = JSON.parse(res.stdout) as {
      agents: string[];
      skillsInstalled: string[];
      destinations: string[];
    };
    assert.equal(parsed.skillsInstalled.length, 6);
    assert.ok(parsed.agents.length >= 9);
    assert.equal(
      parsed.destinations.length,
      parsed.agents.length * parsed.skillsInstalled.length,
    );

    const invalid = runCompiledCli(["install", "--agent", "nonexistent", "--dry-run"]);
    assert.equal(invalid.status, 2);

    const tmpDest = fs.mkdtempSync(path.join(os.tmpdir(), "mgd-inst-test-"));
    try {
      const realInstall = runCompiledCli([
        "install",
        "--all",
        "--agent",
        "vscode,claude",
        "--dest",
        tmpDest,
        "--format",
        "json",
      ]);
      assert.equal(realInstall.status, 0, realInstall.stderr);
      const instJson = JSON.parse(realInstall.stdout) as {
        agents: string[];
        filesCopied: number;
      };
      assert.deepEqual(instJson.agents, ["copilot", "claude"]);
      assert.ok(instJson.filesCopied > 20);
      const copiedCli = path.join(
        tmpDest,
        ".claude",
        "skills",
        "modern-gov-digital-guidance",
        "modern-gov.mjs",
      );
      assert.ok(fs.existsSync(copiedCli));
      const runCopied = spawnSync(
        process.execPath,
        [copiedCli, "retrieve", "WLA-SCS 2024", "--top", "2", "--no-spill"],
        { cwd: tmpDest, encoding: "utf8" },
      );
      assert.equal(runCopied.status, 0, runCopied.stderr);
      assert.ok(runCopied.stdout.includes("wla-scs-2024-digital-integrity-controls"));
    } finally {
      fs.rmSync(tmpDest, { recursive: true, force: true });
    }
  });

  it("docs/ is 100% offline zero-CDN, zero innerHTML, and has exact CLI-to-Browser engine parity", () => {
    const docsDir = path.join(REPO_ROOT, "docs");
    const html = fs.readFileSync(path.join(docsDir, "index.html"), "utf8");
    const css = fs.readFileSync(path.join(docsDir, "styles.css"), "utf8");
    const appJs = fs.readFileSync(path.join(docsDir, "app.js"), "utf8");
    const enginesJs = fs.readFileSync(
      path.join(docsDir, "workbench-engines.js"),
      "utf8",
    );
    const dataJs = fs.readFileSync(path.join(docsDir, "data.js"), "utf8");

    // Zero external CDNs or Google Fonts
    assert.ok(!/https?:\/\/(cdn\.|unpkg\.|fonts\.googleapis|cdnjs\.)/i.test(html));
    assert.ok(!/https?:\/\/(cdn\.|unpkg\.|fonts\.googleapis|cdnjs\.)/i.test(css));
    // Zero innerHTML or transition: all
    assert.ok(!/\.(innerHTML|outerHTML)\s*=|insertAdjacentHTML|document\.write/.test(appJs));
    assert.ok(!/transition\s*:\s*all\b/i.test(css));
    // @media print resets dark-theme custom properties for high-contrast printing
    const printBlockIdx = css.indexOf("@media print");
    assert.ok(printBlockIdx >= 0);
    const printCss = css.slice(printBlockIdx);
    assert.ok(printCss.includes(':root[data-theme="dark"]'));
    assert.ok(printCss.includes(':root:not([data-theme="light"])'));
    assert.ok(printCss.includes("--ink-primary:"));
    assert.ok(printCss.includes("--bg-surface:"));
    // SEO & agent files exist
    for (const f of ["data.json", "data.js", "robots.txt", "sitemap.xml", "llms.txt"]) {
      assert.ok(fs.existsSync(path.join(docsDir, f)), `Missing docs/${f}`);
    }
    // Workspace Doctor subtab & upload controls present in Browser Workbench
    assert.ok(html.includes('id="tab-doctor"'));
    assert.ok(html.includes('id="tool-doctor"'));
    assert.ok(html.includes('id="doc-dropzone"'));
    assert.ok(html.includes('id="doc-file-input"'));
    // Modern Web Platform & Accessibility Primitives
    assert.ok(html.includes('<meta name="color-scheme" content="light dark">'));
    assert.ok(html.includes('<meta name="theme-color"'));
    assert.ok(html.includes('aria-controls="panel-guides"'));
    assert.ok(html.includes('enterkeyhint="search"'));
    assert.ok(html.includes('autocomplete="off"'));
    assert.ok(html.includes('id="status-toast"'));
    const toastMatch = html.match(/<div[^>]*id="status-toast"[^>]*>/);
    assert.ok(toastMatch && toastMatch[0].includes('aria-hidden="true"'));
    assert.ok(!/role="status"|aria-live/.test(toastMatch[0]));
    assert.ok(css.includes("scroll-padding-top:"));
    assert.ok(css.includes("scrollbar-gutter: stable"));
    assert.ok(css.includes("forced-colors: active"));
    assert.ok(css.includes("[hidden]"));
    assert.ok(css.includes("field-sizing: content"));
    assert.ok(printCss.includes("content-visibility: visible"));
    assert.ok(appJs.includes('className: "checklist-text"'));
    assert.ok(appJs.includes("appendInlineMarkdown(textSpan"));
    const checklistCssMatch = css.match(/\.checklist-text\s*\{[^}]*\}/);
    assert.ok(checklistCssMatch);
    assert.ok(checklistCssMatch[0].includes("min-width: 0"));
    assert.ok(checklistCssMatch[0].includes("overflow-wrap: anywhere"));

    // Execute browser bundle in vm and verify exact computational parity with Node TS engines & compiled CLI across ALL 5 engines
    const sandbox: Record<string, unknown> = { window: {} };
    sandbox.globalThis = sandbox;
    vm.runInNewContext(dataJs + "\n" + enginesJs, sandbox);
    const browserData = (sandbox.window as Record<string, unknown>).__MGD_DOCS_DATA__ as {
      guides: unknown[];
      rules: unknown[];
      demos: {
        doctorWorkspace: string;
        doctorFiles: DoctorFileInput[];
      };
    };
    const browserEngines = sandbox.__MGD_ENGINES__ as {
      analyzePiPlanCsv: (csv: string) => unknown;
      evaluateReleaseGateCsv: (csv: string) => unknown;
      scoreModernizationCsv: (csv: string) => unknown;
      analyzeWorkspaceFiles: (workspace: string, files: DoctorFileInput[]) => DoctorReport;
      formatDoctorReport: (report: DoctorReport) => string;
      shouldReadDoctorContent: (filePath: string) => boolean;
      DOCTOR_MAX_CONTENT_READ_BYTES: number;
      buildScaffoldDeliverable: (input: ScaffoldInput) => unknown;
    };

    assert.equal(browserData.guides.length, 54);
    assert.equal(browserData.rules.length, 67);
    assert.ok(browserData.demos.doctorFiles.length >= 10);
    assert.equal(browserEngines.shouldReadDoctorContent("package.json"), true);
    assert.equal(browserEngines.shouldReadDoctorContent("assets/photo.png"), false);
    assert.equal(browserEngines.DOCTOR_MAX_CONTENT_READ_BYTES, 131_072);

    const piCsv = fs.readFileSync(
      path.join(SAMPLE_DIR, "pi-backlog-and-capacity.csv"),
      "utf8",
    );
    const rgCsv = fs.readFileSync(
      path.join(SAMPLE_DIR, "release-readiness-checklist.csv"),
      "utf8",
    );
    const scCsv = fs.readFileSync(
      path.join(SAMPLE_DIR, "sitecore-inventory.csv"),
      "utf8",
    );

    // Engine 1: pi-plan parity (Browser === Node TS === Compiled CLI)
    const piBrowser = JSON.parse(JSON.stringify(browserEngines.analyzePiPlanCsv(piCsv)));
    const piCli = runCompiledCli([
      "pi-plan",
      "examples/sample-gov-portal/pi-backlog-and-capacity.csv",
      "--format",
      "json",
    ]);
    assert.equal(piCli.status, 0, piCli.stderr);
    assert.deepEqual(piBrowser, analyzePiPlanCsv(piCsv));
    assert.deepEqual(piBrowser, JSON.parse(piCli.stdout));

    // Engine 2: release-gate parity (Browser === Node TS === Compiled CLI)
    const rgBrowser = JSON.parse(JSON.stringify(browserEngines.evaluateReleaseGateCsv(rgCsv)));
    const rgCli = runCompiledCli([
      "release-gate",
      "examples/sample-gov-portal/release-readiness-checklist.csv",
      "--format",
      "json",
    ]);
    assert.equal(rgCli.status, 0, rgCli.stderr);
    assert.deepEqual(rgBrowser, evaluateReleaseGateCsv(rgCsv));
    assert.deepEqual(rgBrowser, JSON.parse(rgCli.stdout));

    // Engine 3: modernization-score parity (Browser === Node TS === Compiled CLI)
    const scBrowser = JSON.parse(JSON.stringify(browserEngines.scoreModernizationCsv(scCsv)));
    const scCli = runCompiledCli([
      "modernization-score",
      "examples/sample-gov-portal/sitecore-inventory.csv",
      "--format",
      "json",
    ]);
    assert.equal(scCli.status, 0, scCli.stderr);
    assert.deepEqual(scBrowser, scoreModernizationCsv(scCsv));
    assert.deepEqual(scBrowser, JSON.parse(scCli.stdout));

    // Engine 4: doctor parity (Browser === Node TS === Compiled CLI JSON & Text)
    const docWorkspace = browserData.demos.doctorWorkspace;
    const docBrowser = JSON.parse(
      JSON.stringify(
        browserEngines.analyzeWorkspaceFiles(docWorkspace, browserData.demos.doctorFiles),
      ),
    ) as DoctorReport;
    const docNode = analyzeWorkspaceFiles(docWorkspace, collectDoctorFileInputs(SAMPLE_DIR));
    const docCliJson = runCompiledCli(["doctor", docWorkspace, "--format", "json"]);
    assert.equal(docCliJson.status, 0, docCliJson.stderr);
    assert.deepEqual(docBrowser, docNode);
    assert.deepEqual(docBrowser, JSON.parse(docCliJson.stdout));

    const docCliText = runCompiledCli(["doctor", docWorkspace]);
    assert.equal(docCliText.status, 0, docCliText.stderr);
    assert.equal(browserEngines.formatDoctorReport(docBrowser), formatDoctorReport(docNode));
    assert.equal(browserEngines.formatDoctorReport(docBrowser), docCliText.stdout.trimEnd());

    // Engine 5: scaffold parity across all 8 types (Browser === Node TS === Compiled CLI)
    for (const scafType of VALID_SCAFFOLD_TYPES) {
      const scafInput: ScaffoldInput = {
        type: scafType,
        title: `Parity Check ${scafType}`,
        owner: "Engineering Manager",
        system: "Citizen Portal",
        context: "WCAG 2.2 AA & 25x Surge",
      };
      const scafBrowser = JSON.parse(
        JSON.stringify(browserEngines.buildScaffoldDeliverable(scafInput)),
      );
      assert.deepEqual(scafBrowser, buildScaffoldDeliverable(scafInput));
    }
    const scafCli = runCompiledCli([
      "scaffold",
      "adr",
      "--title",
      "Parity Check adr",
      "--owner",
      "Engineering Manager",
      "--system",
      "Citizen Portal",
      "--context",
      "WCAG 2.2 AA & 25x Surge",
      "--format",
      "json",
    ]);
    assert.equal(scafCli.status, 0, scafCli.stderr);
    assert.deepEqual(
      JSON.parse(
        JSON.stringify(
          browserEngines.buildScaffoldDeliverable({
            type: "adr",
            title: "Parity Check adr",
            owner: "Engineering Manager",
            system: "Citizen Portal",
            context: "WCAG 2.2 AA & 25x Surge",
          }),
        ),
      ),
      JSON.parse(scafCli.stdout),
    );
  });
});
