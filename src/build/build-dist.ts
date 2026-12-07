import fs from "node:fs";
import { stripTypeScriptTypes } from "node:module";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { buildHybridIndex } from "../rag/hybrid.ts";
import { writeDeterministicGzipIndex } from "../rag/index-io.ts";
import { loadAllGuides } from "./guide-parser.ts";
import { CANONICAL_SKILL_PACKS } from "./manifests.ts";

const REPO_ROOT = path.resolve(
  path.dirname(fileURLToPath(import.meta.url)),
  "..",
  "..",
);

const SRC_RUNTIME_SUBDIRS = [
  "config",
  "rag",
  "scanners",
  "engines",
  "cli",
];

function collectTsFiles(dir: string): string[] {
  const out: string[] = [];
  if (!fs.existsSync(dir)) return out;
  const entries = fs
    .readdirSync(dir, { withFileTypes: true })
    .sort((a, b) => a.name.localeCompare(b.name));
  for (const entry of entries) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) out.push(...collectTsFiles(full));
    else if (entry.isFile() && entry.name.endsWith(".ts")) out.push(full);
  }
  return out;
}

function compileTsToMjs(source: string): string {
  const stripped = stripTypeScriptTypes(source, { mode: "strip" });
  // Rewrite relative .ts import specifiers to .mjs
  return stripped.replace(
    /(\bfrom\s+["'])(\.{1,2}\/[^"']+)\.ts(["'])/g,
    "$1$2.mjs$3",
  );
}

export function buildDist(): {
  compiledModules: number;
  guidesIndexed: number;
  indexBytes: number;
  skillPacksWritten: number;
} {
  const skillsDir = path.join(REPO_ROOT, "skills");
  fs.rmSync(skillsDir, { recursive: true, force: true });
  fs.mkdirSync(skillsDir, { recursive: true });

  const coreSkillDir = path.join(skillsDir, "modern-gov-digital-guidance");
  const libDir = path.join(coreSkillDir, "lib");
  fs.mkdirSync(libDir, { recursive: true });

  // 1. Compile runtime src/ modules using Node's native stripTypeScriptTypes
  const srcRoot = path.join(REPO_ROOT, "src");
  const filesToCompile: string[] = [path.join(srcRoot, "types.ts")];
  for (const sub of SRC_RUNTIME_SUBDIRS) {
    filesToCompile.push(...collectTsFiles(path.join(srcRoot, sub)));
  }

  let compiledModules = 0;
  for (const absFile of filesToCompile) {
    const rel = path.relative(srcRoot, absFile);
    const outRel = rel.replace(/\.ts$/, ".mjs");
    const outPath = path.join(libDir, outRel);
    fs.mkdirSync(path.dirname(outPath), { recursive: true });
    const raw = fs.readFileSync(absFile, "utf8");
    const compiled = compileTsToMjs(raw);
    fs.writeFileSync(outPath, compiled, "utf8");
    compiledModules += 1;
  }

  // 2. Write distributable CLI entrypoint modern-gov.mjs
  const entryScript = [
    "#!/usr/bin/env node",
    'import { runCli } from "./lib/cli/main.mjs";',
    "",
    "runCli(process.argv.slice(2))",
    "  .then((code) => {",
    "    process.exitCode = code;",
    "  })",
    "  .catch((err) => {",
    '    process.stderr.write(`Fatal CLI error: ${err instanceof Error ? err.message : String(err)}\\n`);',
    "    process.exitCode = 1;",
    "  });",
    "",
  ].join("\n");
  const binPath = path.join(coreSkillDir, "modern-gov.mjs");
  fs.writeFileSync(binPath, entryScript, { encoding: "utf8", mode: 0o755 });

  // 3. Build deterministic gzipped hybrid search index (OS byte = 3)
  const guides = loadAllGuides(path.join(REPO_ROOT, "guides"));
  const index = buildHybridIndex(guides);
  const indexPath = path.join(coreSkillDir, "rag-index.json.gz");
  const gzipBuf = writeDeterministicGzipIndex(index, indexPath);

  // 4. Write all 6 skill packs from canonical sources
  let skillPacksWritten = 0;
  for (const pack of CANONICAL_SKILL_PACKS) {
    const destDir = path.join(REPO_ROOT, pack.path);
    fs.mkdirSync(destDir, { recursive: true });
    const srcSkillPath = path.join(REPO_ROOT, pack.sourceSkillMd);
    const destSkillPath = path.join(REPO_ROOT, pack.skillMdPath);
    fs.copyFileSync(srcSkillPath, destSkillPath);
    skillPacksWritten += 1;
  }

  return {
    compiledModules,
    guidesIndexed: guides.length,
    indexBytes: gzipBuf.length,
    skillPacksWritten,
  };
}

const isDirect =
  process.argv[1] &&
  path.resolve(process.argv[1]) === path.resolve(fileURLToPath(import.meta.url));
if (isDirect) {
  const res = buildDist();
  process.stdout.write(
    `Built skills/ successfully: ${res.compiledModules} compiled modules, ${res.guidesIndexed} guides indexed (${res.indexBytes}B gzip), ${res.skillPacksWritten} skill packs.\n`,
  );
}
