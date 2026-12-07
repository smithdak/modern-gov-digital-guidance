import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { queryHybridIndex } from "../src/rag/hybrid.ts";
import { readGzipIndex } from "../src/rag/index-io.ts";
import type { TeamRole } from "../src/types.ts";

const REPO_ROOT = path.resolve(
  path.dirname(fileURLToPath(import.meta.url)),
  "..",
);

interface EvalTask {
  id: string;
  role: TeamRole;
  title: string;
  query: string;
  expectedGuideIds: string[];
  requiredTokens: string[];
  forbiddenTokens: string[];
  unguidedBaseline: string;
  goldenResponse: string;
}

interface EvalSuiteFile {
  schemaVersion: string;
  description: string;
  tasks: EvalTask[];
}

function scoreResponse(
  response: string,
  requiredTokens: string[],
  forbiddenTokens: string[],
): { passed: boolean; missing: string[]; forbiddenHit: string[] } {
  const lower = response.toLowerCase();
  const missing = requiredTokens.filter((t) => !lower.includes(t.toLowerCase()));
  const forbiddenHit = forbiddenTokens.filter((t) =>
    lower.includes(t.toLowerCase()),
  );
  return {
    passed: missing.length === 0 && forbiddenHit.length === 0,
    missing,
    forbiddenHit,
  };
}

export interface CalibrationReport {
  totalTasks: number;
  rolesCovered: string[];
  unguidedPassed: number;
  unguidedPct: number;
  goldenPassed: number;
  goldenPct: number;
  retrievalTop3Hits: number;
  retrievalRecallPct: number;
  details: Array<{
    id: string;
    role: string;
    title: string;
    unguidedPass: boolean;
    goldenPass: boolean;
    retrievalHit: boolean;
    topGuides: string[];
  }>;
}

export function runCalibration(): CalibrationReport {
  const tasksPath = path.join(REPO_ROOT, "evals", "tasks.json");
  const suite = JSON.parse(
    fs.readFileSync(tasksPath, "utf8"),
  ) as EvalSuiteFile;

  const indexPath = path.join(
    REPO_ROOT,
    "skills",
    "modern-gov-digital-guidance",
    "rag-index.json.gz",
  );
  const index = readGzipIndex(indexPath);

  let unguidedPassed = 0;
  let goldenPassed = 0;
  let retrievalTop3Hits = 0;
  const roleSet = new Set<string>();

  const details: CalibrationReport["details"] = [];

  for (const task of suite.tasks) {
    roleSet.add(task.role);
    const unguided = scoreResponse(
      task.unguidedBaseline,
      task.requiredTokens,
      task.forbiddenTokens,
    );
    const golden = scoreResponse(
      task.goldenResponse,
      task.requiredTokens,
      task.forbiddenTokens,
    );
    const hits = queryHybridIndex(index, task.query, { top: 3 });
    const topGuides = hits.map((h) => h.id);
    const retrievalHit = task.expectedGuideIds.some((id) =>
      topGuides.includes(id),
    );

    if (unguided.passed) unguidedPassed += 1;
    if (golden.passed) goldenPassed += 1;
    if (retrievalHit) retrievalTop3Hits += 1;

    details.push({
      id: task.id,
      role: task.role,
      title: task.title,
      unguidedPass: unguided.passed,
      goldenPass: golden.passed,
      retrievalHit,
      topGuides,
    });
  }

  const total = suite.tasks.length;
  return {
    totalTasks: total,
    rolesCovered: [...roleSet].sort(),
    unguidedPassed,
    unguidedPct: total > 0 ? Math.round((unguidedPassed / total) * 100) : 0,
    goldenPassed,
    goldenPct: total > 0 ? Math.round((goldenPassed / total) * 100) : 0,
    retrievalTop3Hits,
    retrievalRecallPct:
      total > 0 ? Math.round((retrievalTop3Hits / total) * 100) : 0,
    details,
  };
}

const isDirect =
  process.argv[1] &&
  path.resolve(process.argv[1]) === path.resolve(fileURLToPath(import.meta.url));
if (isDirect) {
  const checkMode = process.argv.includes("--check");
  const jsonMode = process.argv.includes("--json");
  const report = runCalibration();

  if (jsonMode) {
    process.stdout.write(JSON.stringify(report, null, 2) + "\n");
  } else {
    process.stdout.write(
      [
        `Modern Gov Digital Guidance — 16-Task Offline Eval Calibration`,
        `Roles Covered (${report.rolesCovered.length}): ${report.rolesCovered.join(", ")}`,
        `Unguided AI Baseline:   ${report.unguidedPassed}/${report.totalTasks} (${report.unguidedPct}%)`,
        `Golden Guided Standard: ${report.goldenPassed}/${report.totalTasks} (${report.goldenPct}%)`,
        `Hybrid RAG Top-3 Recall:${report.retrievalTop3Hits}/${report.totalTasks} (${report.retrievalRecallPct}%)`,
      ].join("\n") + "\n",
    );
    for (const d of report.details) {
      if (!d.goldenPass || !d.retrievalHit || d.unguidedPass) {
        process.stderr.write(
          `  MISMATCH ${d.id} (${d.role}): unguided=${d.unguidedPass}, golden=${d.goldenPass}, retrieval=${d.retrievalHit} [top3: ${d.topGuides.join(", ")}]\n`,
        );
      }
    }
  }

  if (checkMode) {
    const ok =
      report.totalTasks === 16 &&
      report.rolesCovered.length === 5 &&
      report.unguidedPct === 0 &&
      report.goldenPct === 100 &&
      report.retrievalRecallPct === 100;
    if (!ok) {
      process.stderr.write("Calibration check FAILED.\n");
      process.exitCode = 1;
    } else {
      process.stdout.write(
        "Calibration check PASSED (0% unguided baseline vs 100% golden + 100% top-3 hybrid retrieval recall).\n",
      );
    }
  }
}
