import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import { describe, it } from "node:test";
import { fileURLToPath } from "node:url";
import { parseCsvText } from "../src/engines/csv.ts";
import {
  analyzeWorkspaceFiles,
  collectDoctorFileInputs,
  formatDoctorReport,
  runWorkspaceDoctor,
} from "../src/engines/doctor.ts";
import { scoreModernizationCsv } from "../src/engines/modernization-score.ts";
import { analyzePiPlanCsv } from "../src/engines/pi-plan.ts";
import { evaluateReleaseGateCsv } from "../src/engines/release-gate.ts";
import {
  buildScaffoldDeliverable,
  VALID_SCAFFOLD_TYPES,
} from "../src/engines/scaffold.ts";

const REPO_ROOT = path.resolve(
  path.dirname(fileURLToPath(import.meta.url)),
  "..",
);
const SAMPLE_DIR = path.join(REPO_ROOT, "examples", "sample-gov-portal");

describe("5 Team Automation Engines & CSV Edge Cases", () => {
  it("parses RFC-4180 quoted CSVs with embedded commas, escaped quotes, and BOM", () => {
    const csv = '\uFEFFid,title,notes\n1,"Hello, ""Gov"" World",ok\n';
    const parsed = parseCsvText(csv);
    assert.equal(parsed.rows.length, 1);
    assert.equal(parsed.rows[0]?.title, 'Hello, "Gov" World');
    assert.deepEqual(parseCsvText(""), { headers: [], rows: [] });
  });

  it("pi-plan ranks WSJF, flags late-sprint QA/Sec >85% bottlenecks, and detects IP Sprint violations", () => {
    const sampleCsv = fs.readFileSync(
      path.join(SAMPLE_DIR, "pi-backlog-and-capacity.csv"),
      "utf8",
    );
    const res = analyzePiPlanCsv(sampleCsv);
    assert.equal(res.totalHeadcount, 10);
    assert.ok(res.rankedBacklog.length >= 8);
    assert.ok(
      res.rankedBacklog[0]!.wsjfScore >= res.rankedBacklog[1]!.wsjfScore,
    );
    assert.ok(
      res.bottlenecks.some(
        (b) => (b.discipline === "QA" || b.discipline === "Sec") && b.sprint >= 4,
      ),
    );
    assert.equal(res.ipSprintViolations.length, 0);
    assert.ok(res.roamBoard.length > 0);
    assert.ok(res.executiveBriefMarkdown.includes("Executive PI Objectives"));

    // Verify Sprint 6 IP violation detection (numeric "6" AND label "IP")
    const ipViolationCsv =
      sampleCsv +
      "\nfeature,FEAT-IP,Carryover Feature,Dev,0,0,0,IP,10,4,0,0,5,5,5,5,,Violates IP sprint";
    const ipRes = analyzePiPlanCsv(ipViolationCsv);
    assert.equal(ipRes.ipSprintViolations.length, 1);
    assert.equal(ipRes.healthStatus, "RED");
  });

  it("release-gate emits deterministic NO-GO, CONDITIONAL, and GO verdicts", () => {
    const sampleCsv = fs.readFileSync(
      path.join(SAMPLE_DIR, "release-readiness-checklist.csv"),
      "utf8",
    );
    const noGo = evaluateReleaseGateCsv(sampleCsv);
    assert.equal(noGo.verdict, "NO-GO");
    assert.equal(noGo.blockingFailures.length, 2);

    const cond = evaluateReleaseGateCsv(
      "gate_id,discipline,check_name,status,blocking,owner,evidence,notes\n" +
        "RG-1,Dev,Tests,PASS,true,Dev,CI,\n" +
        "RG-2,Mgr,Comms,WAIVED,false,Mgr,Draft,\n",
    );
    assert.equal(cond.verdict, "CONDITIONAL");

    const go = evaluateReleaseGateCsv(
      "gate_id,discipline,check_name,status,blocking,owner,evidence,notes\n" +
        "RG-1,Dev,Tests,PASS,true,Dev,CI,\n" +
        "RG-2,Sec,SARIF,PASS,true,Sec,SARIF,\n",
    );
    assert.equal(go.verdict, "GO");
  });

  it("modernization-score sequences JSS EOL Wave 1 through xConnect Wave 4", () => {
    const sampleCsv = fs.readFileSync(
      path.join(SAMPLE_DIR, "sitecore-inventory.csv"),
      "utf8",
    );
    const res = scoreModernizationCsv(sampleCsv);
    assert.equal(res.components.length, 8);
    assert.equal(res.urgentEolFlags.length, 3);
    assert.ok(res.components.some((c) => c.recommendedWave === 1));
    assert.ok(res.components.some((c) => c.recommendedWave === 4));
    assert.ok(res.executiveSummaryMarkdown.includes("December 31, 2027"));
  });

  it("doctor detects Sitecore JSS/XP, .NET, Terraform, Docker, and HTML in synthetic sample and handles pure edge cases", () => {
    const report = runWorkspaceDoctor(SAMPLE_DIR);
    assert.equal(report.recommendedProfile, "sitecore-modernization");
    assert.ok(report.detectedStacks.some((s) => s.includes("Sitecore JSS")));
    assert.ok(report.detectedStacks.some((s) => s.includes("Terraform")));
    assert.ok(report.riskSignals.length >= 2);
    assert.deepEqual(
      analyzeWorkspaceFiles(SAMPLE_DIR, collectDoctorFileInputs(SAMPLE_DIR)),
      report,
    );
    assert.ok(formatDoctorReport(report).includes("Recommended Delivery Profile: sitecore-modernization"));

    // Empty workspace & blank label fallback
    const empty = analyzeWorkspaceFiles("   ", []);
    assert.equal(empty.workspace, ".");
    assert.equal(empty.recommendedProfile, "state-agency-portal");
    assert.deepEqual(empty.detectedStacks, ["General Public-Sector Repository"]);
    assert.equal(empty.riskSignals.length, 0);

    // GovCloud IaC + standalone uploaded GitHub Actions & Kubernetes YAML content detection
    const govCloud = analyzeWorkspaceFiles("agency-cloud-svc", [
      { path: "infra/main.bicep" },
      {
        path: "ci.yml",
        content: "name: CI\non: push\njobs:\n  build:\n    runs-on: ubuntu-latest\n",
      },
      {
        path: "workloads.yaml",
        content: "apiVersion: apps/v1\nkind: Deployment\nmetadata:\n  name: api\n",
      },
    ]);
    assert.equal(govCloud.recommendedProfile, "govramp-cloud-service");
    assert.ok(govCloud.detectedStacks.includes("Azure Bicep IaC"));
    assert.ok(govCloud.detectedStacks.includes("GitHub Actions CI/CD"));
    assert.ok(govCloud.detectedStacks.includes("Containers / Kubernetes"));

    // Modern SitecoreAI Content SDK 2.x + Next.js profile
    const modernSurge = analyzeWorkspaceFiles("portal-next", [
      {
        path: "package.json",
        content: '{"dependencies":{"next":"15.2.0","@sitecore-content-sdk/nextjs":"2.1.0"}}',
      },
    ]);
    assert.equal(modernSurge.recommendedProfile, "high-surge-regulated-portal");
    assert.ok(modernSurge.detectedStacks.includes("SitecoreAI Content SDK 2.x"));
    assert.equal(modernSurge.riskSignals.length, 0);

    // Regression: Dockerfile.prod, mixed-case .GitHub/workflows/, k8s/ path-only, scjssconfig-only, Content SDK-only, spaces in workspace
    const variants = analyzeWorkspaceFiles("Agency Portal 2026", [
      { path: ".GitHub\\workflows\\deploy.yml" },
      { path: "Dockerfile.prod" },
      { path: "k8s/service.yaml" },
      { path: "infra/main.tf" },
    ]);
    assert.equal(variants.recommendedProfile, "govramp-cloud-service");
    assert.ok(variants.detectedStacks.includes("GitHub Actions CI/CD"));
    assert.ok(variants.detectedStacks.includes("Containers / Kubernetes"));
    assert.ok(variants.detectedStacks.includes("Terraform IaC"));
    assert.ok(
      variants.recommendedCommands[0]?.includes('"Agency Portal 2026"'),
      "Workspace labels containing spaces must be shell-quoted in CLI commands",
    );

    const jssOnly = analyzeWorkspaceFiles("legacy-jss", [{ path: "scjssconfig.json" }]);
    assert.equal(jssOnly.recommendedProfile, "sitecore-modernization");
    assert.ok(jssOnly.riskSignals.some((s) => s.includes("EOL June 2026")));

    const sdkReactOnly = analyzeWorkspaceFiles("sdk-react", [
      {
        path: "package.json",
        content: '{"dependencies":{"@sitecore-content-sdk/react":"2.0.0"}}',
      },
    ]);
    assert.equal(sdkReactOnly.recommendedProfile, "high-surge-regulated-portal");
    assert.ok(
      sdkReactOnly.recommendedGuides.some(
        (g) => g.id === "ada-title-ii-2027-wcag-22-engineering",
      ),
    );
  });

  it("scaffold builds all 8 deliverable types with Markdown, Word .doc XML, and Copy-for-AI prompt", () => {
    assert.equal(VALID_SCAFFOLD_TYPES.length, 8);
    for (const t of VALID_SCAFFOLD_TYPES) {
      const out = buildScaffoldDeliverable({
        type: t,
        title: `Test <Deliverable> & ${t}`,
      });
      assert.ok(out.markdown.length > 100);
      assert.ok(out.wordHtmlDoc.includes("urn:schemas-microsoft-com:office:word"));
      assert.ok(out.wordHtmlDoc.includes("&lt;Deliverable&gt; &amp;"));
      assert.ok(out.copyForAiPrompt.includes("Modern Gov Digital Guidance"));
    }
    const adrOut = buildScaffoldDeliverable({ type: "adr", title: "Edge BFF Decision" });
    assert.ok(adrOut.wordHtmlDoc.includes("<table "), "Word .doc must render Markdown tables as HTML tables");
    assert.ok(adrOut.wordHtmlDoc.includes("<strong>Status:</strong>"), "Word .doc must format bold Markdown");
  });
});
