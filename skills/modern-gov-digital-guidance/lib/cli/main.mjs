import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
             
               
               
               
           
            
                     
import {
  formatDeliveryProfileBanner,
  loadMgdConfig,
} from "../config/mgdrc.mjs";
import { formatDoctorReport, runWorkspaceDoctor } from "../engines/doctor.mjs";
import { scoreModernizationCsv } from "../engines/modernization-score.mjs";
import { analyzePiPlanCsv } from "../engines/pi-plan.mjs";
import { evaluateReleaseGateCsv } from "../engines/release-gate.mjs";
import {
  buildScaffoldDeliverable,
  VALID_SCAFFOLD_TYPES,
} from "../engines/scaffold.mjs";
import { queryHybridIndex } from "../rag/hybrid.mjs";
import { readGzipIndex, spillOutputIfOversized } from "../rag/index-io.mjs";
import {
  formatScanReport,
  serializeRuleCatalog,
} from "../scanners/core.mjs";
import { runWcagScanCommand, scanPath } from "../scanners/runner.mjs";
import { installAgentSkills } from "./install.mjs";

const CLI_VERSION = "1.0.0";

function resolveAssetPath(relativeFromSkillsRoot        )         {
  const thisDir = path.dirname(fileURLToPath(import.meta.url));
  const candidates = [
    path.resolve(thisDir, "..", "..", relativeFromSkillsRoot),
    path.resolve(thisDir, "..", "..", "skills", relativeFromSkillsRoot),
    path.resolve(thisDir, "..", "..", "..", relativeFromSkillsRoot),
    path.resolve(process.cwd(), "skills", relativeFromSkillsRoot),
  ];
  for (const c of candidates) {
    if (fs.existsSync(c)) return c;
  }
  return candidates[0] ?? relativeFromSkillsRoot;
}

const BOOLEAN_FLAGS                      = new Set([
  "help",
  "version",
  "fail-on-findings",
  "fail-on-nogo",
  "cdp",
  "dry-run",
  "all",
  "no-spill",
]);

function parseCliArgs(argv          )   
                  
                        
                                          
  {
  const command = argv[0] ?? "--help";
  const positionals           = [];
  const flags                                   = {};

  for (let i = 1; i < argv.length; i += 1) {
    const arg = argv[i] ?? "";
    if (arg.startsWith("--")) {
      const eq = arg.indexOf("=");
      if (eq !== -1) {
        const k = arg.slice(2, eq);
        const v = arg.slice(eq + 1);
        flags[k] = v === "true" ? true : v === "false" ? false : v;
      } else {
        const k = arg.slice(2);
        if (BOOLEAN_FLAGS.has(k)) {
          flags[k] = true;
        } else {
          const next = argv[i + 1];
          if (next && !next.startsWith("--")) {
            flags[k] = next;
            i += 1;
          } else {
            flags[k] = true;
          }
        }
      }
    } else {
      positionals.push(arg);
    }
  }
  return { command, positionals, flags };
}

function parseSuites(raw                              )                 {
  if (!raw || raw === true || raw === "all") {
    return ["security", "infra", "sitecore", "wcag"];
  }
  const valid = new Set              (["security", "infra", "sitecore", "wcag"]);
  const parts = String(raw)
    .split(",")
    .map((s) => s.trim().toLowerCase()                )
    .filter((s) => valid.has(s));
  return parts.length > 0 ? parts : ["security", "infra", "sitecore", "wcag"];
}

function parseFormat(raw                              )               {
  const val = String(raw ?? "text").toLowerCase();
  if (val === "json" || val === "markdown" || val === "sarif") return val;
  return "text";
}

function parseWcagLevel(raw                              )            {
  const val = String(raw ?? "aa").toLowerCase();
  if (val === "a" || val === "aa" || val === "aaa") return val;
  return "aa";
}

function printHelp()         {
  return [
    `Modern Gov Digital Guidance CLI v${CLI_VERSION} (100% Offline · Zero Dependencies · Zero Telemetry)`,
    "",
    "Usage: modern-gov <command> [options]",
    "",
    "Guidance Retrieval (Hybrid BM25 + Sublinear TF-IDF + RRF k=60):",
    "  retrieve <query> [--top 5] [--role manager|dev|qa|infra|sec] [--category <cat>] [--format text|json]",
    "  search <query>   Alias for retrieve",
    "  list-guides      [--role <role>] [--category <cat>] [--format text|json]",
    "",
    "67-Rule Static & WCAG Compliance Scanners:",
    "  scan <target>      [--suite all|security|infra|sitecore|wcag] [--format text|json|markdown|sarif] [--level aa] [--fail-on-findings]",
    "  wcag-scan <target> [--level a|aa|aaa] [--cdp] [--viewport 1280] [--format text|json|markdown|sarif] [--fail-on-findings]",
    "  list-rules         [--suite security|infra|sitecore|wcag] [--format text|json]",
    "",
    "5 Team Automation Engines:",
    "  pi-plan <csv>              10-person SAFe PI capacity balancer, WSJF ranker, ROAM board & exec brief",
    "  release-gate <csv>         Cross-discipline Go/No-Go evaluator (--fail-on-nogo)",
    "  modernization-score <csv>  Sitecore XP -> SitecoreAI Strangler-Fig wave planner",
    "  doctor [workspaceDir]      Stack detector & public-sector delivery-profile advisor",
    `  scaffold <type>            Build deliverable (${VALID_SCAFFOLD_TYPES.join("|")}) [--title "..."] [--format markdown|word|prompt|json]`,
    "",
    "Multi-Ecosystem Skill Installer (10 Ecosystems · 6 Skill Packs):",
    "  install [--all] [--agent all|claude|cursor|copilot|gemini|codex|kimi|grok|pi|agents] [--dest <dir>] [--dry-run]",
    "  version",
  ].join("\n");
}

export async function runCli(argv          )                  {
  const { command, positionals, flags } = parseCliArgs(argv);

  if (
    command === "--help" ||
    command === "-h" ||
    command === "help" ||
    flags.help === true
  ) {
    process.stdout.write(printHelp() + "\n");
    return 0;
  }

  if (command === "version" || command === "--version" || command === "-v") {
    process.stdout.write(`modern-gov-digital-guidance v${CLI_VERSION}\n`);
    return 0;
  }

  const config = loadMgdConfig(process.cwd(), {
    telemetry: flags.telemetry === false ? false : false,
    ...(typeof flags.profile === "string" ? { profile: flags.profile } : {}),
  });

  if (command === "retrieve" || command === "search") {
    const query = positionals.join(" ").trim();
    if (!query) {
      process.stderr.write("Error: provide a search query.\n");
      return 2;
    }
    const indexPath = resolveAssetPath(
      path.join("modern-gov-digital-guidance", "rag-index.json.gz"),
    );
    if (!fs.existsSync(indexPath)) {
      process.stderr.write(
        `Error: RAG index not found at ${indexPath}. Run "npm run build" first.\n`,
      );
      return 1;
    }
    const index = readGzipIndex(indexPath);
    const top = Math.max(1, Number(flags.top ?? 5) || 5);
    const role =
      typeof flags.role === "string" ? (flags.role            ) : undefined;
    const category =
      typeof flags.category === "string" ? flags.category : undefined;
    const hits = queryHybridIndex(index, query, {
      top,
      ...(role ? { role } : {}),
      ...(category ? { category } : {}),
    });

    if (flags.format === "json") {
      process.stdout.write(
        JSON.stringify({ policy: config, query, hits }, null, 2) + "\n",
      );
      return 0;
    }

    const banner = formatDeliveryProfileBanner(config);
    const blocks           = [
      banner,
      "",
      `# Hybrid Guidance Retrieval (${hits.length} matches for "${query}")`,
      "",
    ];
    for (let i = 0; i < hits.length; i += 1) {
      const h = hits[i] ;
      const fullDoc = index.docs.find((d) => d.id === h.id);
      blocks.push(
        `## ${i + 1}. ${h.title} (\`${h.id}\` | ${h.category})`,
        `- **Roles:** ${h.roles.join(", ")} · **Standards:** ${h.standards.join(", ")}`,
        `- **Scores:** RRF=${h.rrfScore} (BM25=${h.bm25Score} #${h.bm25Rank}, TF-IDF=${h.tfidfScore} #${h.tfidfRank})`,
        `- **Summary:** ${h.description}`,
        "",
      );
      if (fullDoc) {
        for (const sec of fullDoc.sections.slice(0, 3)) {
          blocks.push(`### ${sec.heading}`, sec.content, "");
        }
      }
    }

    const rawOutput = blocks.join("\n");
    const finalOut =
      flags["no-spill"] === true
        ? rawOutput
        : spillOutputIfOversized(rawOutput, `retrieve-${query}`).output;
    process.stdout.write(finalOut + "\n");
    return 0;
  }

  if (command === "list-guides") {
    const indexPath = resolveAssetPath(
      path.join("modern-gov-digital-guidance", "rag-index.json.gz"),
    );
    const index = readGzipIndex(indexPath);
    const role = typeof flags.role === "string" ? (flags.role            ) : undefined;
    const category = typeof flags.category === "string" ? flags.category : undefined;
    const docs = index.docs.filter(
      (d) =>
        (!role || d.roles.includes(role)) &&
        (!category || d.category === category),
    );
    if (flags.format === "json") {
      process.stdout.write(JSON.stringify(docs.map((d) => ({ id: d.id, title: d.title, category: d.category, roles: d.roles, description: d.description })), null, 2) + "\n");
      return 0;
    }
    for (const d of docs) {
      process.stdout.write(`${d.id} [${d.category}] (${d.roles.join(",")}) — ${d.title}\n`);
    }
    return 0;
  }

  if (command === "list-rules") {
    const rules = serializeRuleCatalog();
    const suiteFilter = typeof flags.suite === "string" && flags.suite !== "all" ? flags.suite : null;
    const filtered = suiteFilter ? rules.filter((r) => r.suite === suiteFilter) : rules;
    if (flags.format === "json") {
      process.stdout.write(JSON.stringify(filtered, null, 2) + "\n");
      return 0;
    }
    for (const r of filtered) {
      process.stdout.write(`${r.id} [${r.suite}/${r.severity.toUpperCase()}] ${r.title}\n`);
    }
    return 0;
  }

  if (command === "scan") {
    const target = positionals[0] ?? ".";
    if (!fs.existsSync(target)) {
      process.stderr.write(`Error: target not found: ${target}\n`);
      return 2;
    }
    const suites = parseSuites(flags.suite);
    const format = parseFormat(flags.format);
    const wcagLevel = parseWcagLevel(flags.level);
    const report = scanPath(target, { suites, wcagLevel });
    process.stdout.write(formatScanReport(report, format) + "\n");
    if (flags["fail-on-findings"] === true && report.findings.length > 0) {
      return 1;
    }
    return 0;
  }

  if (command === "wcag-scan") {
    const target = positionals[0];
    if (!target || !fs.existsSync(target)) {
      process.stderr.write(`Error: HTML target not found: ${target ?? "(missing)"}\n`);
      return 2;
    }
    const level = parseWcagLevel(flags.level);
    const format = parseFormat(flags.format);
    const viewport =
      typeof flags.viewport === "string" ? Number(flags.viewport) : undefined;
    const report = await runWcagScanCommand(target, {
      level,
      cdp: flags.cdp === true,
      ...(viewport && Number.isFinite(viewport) ? { viewportWidth: viewport } : {}),
    });
    process.stdout.write(formatScanReport(report, format) + "\n");
    if (flags["fail-on-findings"] === true && report.findings.length > 0) {
      return 1;
    }
    return 0;
  }

  if (command === "pi-plan") {
    const csvPath = positionals[0];
    if (!csvPath || !fs.existsSync(csvPath)) {
      process.stderr.write(`Error: PI backlog CSV not found: ${csvPath ?? "(missing)"}\n`);
      return 2;
    }
    const res = analyzePiPlanCsv(fs.readFileSync(csvPath, "utf8"));
    if (flags.format === "json") {
      process.stdout.write(JSON.stringify(res, null, 2) + "\n");
    } else {
      process.stdout.write(res.executiveBriefMarkdown + "\n");
    }
    return 0;
  }

  if (command === "release-gate") {
    const csvPath = positionals[0];
    if (!csvPath || !fs.existsSync(csvPath)) {
      process.stderr.write(`Error: release checklist CSV not found: ${csvPath ?? "(missing)"}\n`);
      return 2;
    }
    const res = evaluateReleaseGateCsv(fs.readFileSync(csvPath, "utf8"));
    if (flags.format === "json") {
      process.stdout.write(JSON.stringify(res, null, 2) + "\n");
    } else {
      process.stdout.write(res.markdownSummary + "\n");
    }
    if (flags["fail-on-nogo"] === true && res.verdict === "NO-GO") {
      return 1;
    }
    return 0;
  }

  if (command === "modernization-score") {
    const csvPath = positionals[0];
    if (!csvPath || !fs.existsSync(csvPath)) {
      process.stderr.write(`Error: Sitecore inventory CSV not found: ${csvPath ?? "(missing)"}\n`);
      return 2;
    }
    const res = scoreModernizationCsv(fs.readFileSync(csvPath, "utf8"));
    if (flags.format === "json") {
      process.stdout.write(JSON.stringify(res, null, 2) + "\n");
    } else {
      process.stdout.write(res.executiveSummaryMarkdown + "\n");
    }
    return 0;
  }

  if (command === "doctor") {
    const target = positionals[0] ?? ".";
    if (!fs.existsSync(target)) {
      process.stderr.write(`Error: workspace path not found: ${target}\n`);
      return 2;
    }
    const report = runWorkspaceDoctor(target);
    if (flags.format === "json") {
      process.stdout.write(JSON.stringify(report, null, 2) + "\n");
    } else {
      process.stdout.write(formatDoctorReport(report) + "\n");
    }
    return 0;
  }

  if (command === "scaffold") {
    const typeArg = (positionals[0] ?? "adr")                ;
    if (!VALID_SCAFFOLD_TYPES.includes(typeArg)) {
      process.stderr.write(
        `Error: unknown scaffold type "${typeArg}". Valid types: ${VALID_SCAFFOLD_TYPES.join(", ")}\n`,
      );
      return 2;
    }
    const out = buildScaffoldDeliverable({
      type: typeArg,
      title: typeof flags.title === "string" ? flags.title : `${typeArg.toUpperCase()} Deliverable`,
      ...(typeof flags.owner === "string" ? { owner: flags.owner } : {}),
      ...(typeof flags.system === "string" ? { system: flags.system } : {}),
      ...(typeof flags.pi === "string" ? { piNumber: flags.pi } : {}),
      ...(typeof flags.context === "string" ? { context: flags.context } : {}),
    });

    const fmt = String(flags.format ?? "markdown").toLowerCase();
    const body =
      fmt === "json"
        ? JSON.stringify(out, null, 2)
        : fmt === "word"
          ? out.wordHtmlDoc
          : fmt === "prompt"
            ? out.copyForAiPrompt
            : out.markdown;

    if (typeof flags.out === "string") {
      fs.writeFileSync(flags.out, body, "utf8");
      process.stdout.write(`Wrote ${flags.out}\n`);
    } else {
      process.stdout.write(body + "\n");
    }
    return 0;
  }

  if (command === "install") {
    const skillsRoot = path.dirname(
      path.dirname(
        resolveAssetPath(path.join("modern-gov-digital-guidance", "SKILL.md")),
      ),
    );
    const agent = typeof flags.agent === "string" ? flags.agent : "all";
    const all = flags.all === true || flags.all === undefined;
    const dest = typeof flags.dest === "string" ? flags.dest : undefined;
    const res = installAgentSkills({
      skillsRoot,
      agent,
      all,
      ...(dest ? { baseDir: dest } : {}),
      dryRun: flags["dry-run"] === true,
    });
    if (res.agents.length === 0) {
      process.stderr.write(
        `Error: unknown agent target "${agent}". Valid targets: all, claude, cursor, copilot, vscode, gemini, codex, kimi, grok, pi, agents.\n`,
      );
      return 2;
    }
    if (flags.format === "json") {
      process.stdout.write(JSON.stringify(res, null, 2) + "\n");
    } else {
      process.stdout.write(
        [
          `Modern Gov Skill Installer (${res.dryRun ? "DRY RUN" : "INSTALLED"})`,
          `Agents (${res.agents.length}): ${res.agents.join(", ")}`,
          `Skill Packs (${res.skillsInstalled.length}): ${res.skillsInstalled.join(", ")}`,
          `Destinations: ${res.destinations.length} | Files Copied: ${res.filesCopied}`,
        ].join("\n") + "\n",
      );
    }
    return 0;
  }

  process.stderr.write(`Unknown command "${command}". Run --help for usage.\n`);
  return 2;
}

const isDirectEntry =
  process.argv[1] &&
  path.resolve(process.argv[1]) === path.resolve(fileURLToPath(import.meta.url));
if (isDirectEntry) {
  runCli(process.argv.slice(2))
    .then((code) => {
      process.exitCode = code;
    })
    .catch((err         ) => {
      process.stderr.write(
        `Fatal CLI error: ${err instanceof Error ? err.message : String(err)}\n`,
      );
      process.exitCode = 1;
    });
}
