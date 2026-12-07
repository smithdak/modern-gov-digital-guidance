import fs from "node:fs";
import path from "node:path";
             
                
              
               
             
            
                     
import { loadMgdConfig } from "../config/mgdrc.mjs";
import { buildScanReport, scanSingleFileContent } from "./core.mjs";
import { runWcagAuditWithOptionalCdp } from "./wcag-cdp.mjs";
import { computePourScore } from "./wcag-engine.mjs";

const ALWAYS_SKIP_DIRS                      = new Set([
  "node_modules",
  ".git",
  ".tmp",
  "coverage",
]);

const SCANNABLE_EXTENSIONS                      = new Set([
  ".ts",
  ".tsx",
  ".js",
  ".jsx",
  ".mjs",
  ".cjs",
  ".cs",
  ".cshtml",
  ".razor",
  ".csproj",
  ".json",
  ".tf",
  ".tfvars",
  ".bicep",
  ".yaml",
  ".yml",
  ".dockerfile",
  ".html",
  ".htm",
  ".graphql",
  ".gql",
  ".env",
  ".config",
  ".sh",
]);

function matchesIgnorePattern(relPosix        , pattern        )          {
  const normPat = pattern.replace(/\\/g, "/").replace(/\/+$/, "");
  if (normPat.endsWith("/**")) {
    const prefix = normPat.slice(0, -3);
    return relPosix === prefix || relPosix.startsWith(prefix + "/");
  }
  if (normPat.includes("*")) {
    const escaped = normPat
      .replace(/[.+?^${}()|[\]\\]/g, "\\$&")
      .replace(/\*/g, "[^/]*");
    return new RegExp(`^${escaped}$`).test(relPosix);
  }
  return relPosix === normPat || relPosix.startsWith(normPat + "/");
}

function isScannableFile(filePath        )          {
  const base = path.basename(filePath);
  const lower = base.toLowerCase();
  if (lower === "dockerfile" || lower.startsWith("dockerfile.")) return true;
  const ext = path.extname(base).toLowerCase();
  return SCANNABLE_EXTENSIONS.has(ext);
}

function collectFiles(
  targetPath        ,
  rootBase        ,
  ignorePaths          ,
)           {
  const resolved = path.resolve(targetPath);
  const stat = fs.statSync(resolved);
  if (stat.isFile()) {
    return [resolved];
  }

  // If the user explicitly targeted a folder that matches a root ignorePattern
  // (e.g., `modern-gov scan examples/sample-gov-portal`), disable that ignore prefix
  // so scanning demo/fixture directories directly works transparently.
  const targetRel = path.relative(rootBase, resolved).replace(/\\/g, "/");
  const activeIgnores = ignorePaths.filter(
    (pat) => !targetRel || !matchesIgnorePattern(targetRel, pat),
  );

  const results           = [];
  function walk(dir        )       {
    const entries = fs.readdirSync(dir, { withFileTypes: true });
    entries.sort((a, b) => a.name.localeCompare(b.name));
    for (const entry of entries) {
      if (entry.isDirectory() && ALWAYS_SKIP_DIRS.has(entry.name)) continue;
      const full = path.join(dir, entry.name);
      const rel = path.relative(rootBase, full).replace(/\\/g, "/");
      if (activeIgnores.some((pat) => matchesIgnorePattern(rel, pat))) {
        continue;
      }
      if (entry.isDirectory()) {
        walk(full);
      } else if (entry.isFile() && isScannableFile(full)) {
        results.push(full);
      }
    }
  }
  walk(resolved);
  return results;
}

function readExternalCssForHtml(htmlFile        , html        )         {
  const baseDir = path.dirname(htmlFile);
  const links = [
    ...html.matchAll(
      /<link\b[^>]*rel\s*=\s*["']stylesheet["'][^>]*href\s*=\s*["']([^"']+)["'][^>]*>/gi,
    ),
    ...html.matchAll(
      /<link\b[^>]*href\s*=\s*["']([^"']+)["'][^>]*rel\s*=\s*["']stylesheet["'][^>]*>/gi,
    ),
  ];
  const seen = new Set        ();
  const parts           = [];
  for (const m of links) {
    const href = m[1] ?? "";
    if (!href || /^https?:\/\//i.test(href)) continue;
    const cssPath = path.resolve(baseDir, href);
    if (seen.has(cssPath) || !fs.existsSync(cssPath)) continue;
    seen.add(cssPath);
    parts.push(fs.readFileSync(cssPath, "utf8"));
  }
  return parts.join("\n");
}

export function scanPath(
  targetPath        ,
  options   
                            
                          
                           
    = {},
)             {
  const suites                 =
    options.suites && options.suites.length > 0
      ? options.suites
      : ["security", "infra", "sitecore", "wcag"];

  const config = loadMgdConfig(process.cwd());
  const rootBase = config.configPath
    ? path.dirname(config.configPath)
    : process.cwd();
  const ignores = options.ignorePaths ?? config.ignorePaths;

  const files = collectFiles(targetPath, rootBase, ignores);
  const allFindings                = [];
  let aggregatedPour                           ;
  let htmlCount = 0;
  let pourSum = { p: 0, o: 0, u: 0, r: 0, overall: 0 };

  for (const fullPath of files) {
    const content = fs.readFileSync(fullPath, "utf8");
    const displayPath = path
      .relative(process.cwd(), fullPath)
      .replace(/\\/g, "/");
    const externalCss =
      fullPath.toLowerCase().endsWith(".html") ||
      fullPath.toLowerCase().endsWith(".htm")
        ? readExternalCssForHtml(fullPath, content)
        : undefined;

    const res = scanSingleFileContent(
      displayPath || path.basename(fullPath),
      content,
      suites,
      {
        wcagLevel: options.wcagLevel ?? "aa",
        ...(externalCss ? { externalCss } : {}),
      },
    );
    allFindings.push(...res.findings);
    if (res.pourScore) {
      htmlCount += 1;
      pourSum.p += res.pourScore.perceivable;
      pourSum.o += res.pourScore.operable;
      pourSum.u += res.pourScore.understandable;
      pourSum.r += res.pourScore.robust;
      pourSum.overall += res.pourScore.overall;
    }
  }

  if (htmlCount > 0) {
    aggregatedPour = {
      perceivable: Math.round(pourSum.p / htmlCount),
      operable: Math.round(pourSum.o / htmlCount),
      understandable: Math.round(pourSum.u / htmlCount),
      robust: Math.round(pourSum.r / htmlCount),
      overall: Math.round(pourSum.overall / htmlCount),
    };
  }

  return buildScanReport({
    target: targetPath,
    suites,
    filesScanned: files.length,
    findings: allFindings,
    ...(aggregatedPour ? { pourScore: aggregatedPour } : {}),
    ...(suites.includes("wcag")
      ? { wcagMode: "mode-a-static", wcagLevel: options.wcagLevel ?? "aa" }
      : {}),
  });
}

export async function runWcagScanCommand(
  targetPath        ,
  options                                                               = {},
)                      {
  const resolved = path.resolve(targetPath);
  const stat = fs.statSync(resolved);
  const htmlFiles           = stat.isFile()
    ? [resolved]
    : collectFiles(resolved, process.cwd(), ["node_modules/**", ".git/**"]).filter(
        (f) => f.toLowerCase().endsWith(".html") || f.toLowerCase().endsWith(".htm"),
      );

  const findings                = [];
  let usedCdp = false;
  let pourSum = { p: 0, o: 0, u: 0, r: 0, overall: 0 };

  for (const file of htmlFiles) {
    const probe = await runWcagAuditWithOptionalCdp(file, {
      level: options.level ?? "aa",
      useCdp: Boolean(options.cdp),
      ...(options.viewportWidth ? { viewportWidth: options.viewportWidth } : {}),
    });
    if (probe.usedCdp) usedCdp = true;
    const rel = path.relative(process.cwd(), file).replace(/\\/g, "/");
    const combined = [...probe.modeAResult.findings, ...probe.computedFindings];
    for (const f of combined) {
      findings.push({ ...f, filePath: rel || path.basename(file) });
    }
    const filePour = computePourScore(combined);
    pourSum.p += filePour.perceivable;
    pourSum.o += filePour.operable;
    pourSum.u += filePour.understandable;
    pourSum.r += filePour.robust;
    pourSum.overall += filePour.overall;
  }

  const count = Math.max(1, htmlFiles.length);
  const pourScore                = {
    perceivable: Math.round(pourSum.p / count),
    operable: Math.round(pourSum.o / count),
    understandable: Math.round(pourSum.u / count),
    robust: Math.round(pourSum.r / count),
    overall: Math.round(pourSum.overall / count),
  };

  return buildScanReport({
    target: targetPath,
    suites: ["wcag"],
    filesScanned: htmlFiles.length,
    findings,
    pourScore,
    wcagMode: usedCdp ? "mode-b-cdp" : "mode-a-static",
    wcagLevel: options.level ?? "aa",
  });
}
