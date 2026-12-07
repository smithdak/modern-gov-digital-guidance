import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { ALL_SCANNER_RULES } from "../scanners/core.ts";
import {
  loadAllGuides,
  OPERATIONAL_CATEGORIES,
  REQUIRED_H2_SECTIONS,
  REQUIRED_OPERATIONAL_H3_SECTIONS,
} from "./guide-parser.ts";
import {
  CANONICAL_SKILL_PACKS,
  ECOSYSTEM_MANIFEST_PATHS,
  REPO_NAME,
  REPO_VERSION,
} from "./manifests.ts";

const REPO_ROOT = path.resolve(
  path.dirname(fileURLToPath(import.meta.url)),
  "..",
  "..",
);

const VALID_ROLES = new Set(["manager", "dev", "qa", "infra", "sec"]);
const VALID_GUIDE_TYPES = new Set(["hub", "operational", "playbook", "architecture"]);

const EXPECTED_CATEGORY_COUNTS: Record<string, number> = {
  "pi-planning-delivery": 5,
  "stakeholder-gov-governance": 5,
  "strategy-modernization": 5,
  "architecture-engineering": 5,
  "sitecore-modernization": 6,
  "frontend-backend-dev": 4,
  "qa-accessibility-release": 6,
  "cloud-infra-sre": 5,
  "observability-finops": 4,
  "security-wla-nist": 5,
  "team-leadership-ai-ops": 4,
};

// Personal OS file path & real secret neutrality patterns (100% open-source neutral)
const NEUTRALITY_DENY_PATTERNS: Array<{ label: string; regex: RegExp }> = [
  { label: "Windows personal user path", regex: /[A-Za-z]:\\Users\\[A-Za-z0-9._-]+\\/ },
  { label: "macOS personal user path", regex: /\/Users\/[a-zA-Z0-9._-]+\/(Documents|Desktop|Projects|github)\// },
  { label: "Linux personal home path", regex: /\/home\/[a-zA-Z0-9._-]+\/(Documents|Desktop|Projects|github)\// },
  { label: "Live cloud access key", regex: /\bAKIA[0-9A-Z]{16}\b/ },
  { label: "GitHub PAT token", regex: /\bghp_[A-Za-z0-9]{20,}\b/ },
  { label: "Private key block", regex: /-----BEGIN (RSA|EC|OPENSSH) PRIVATE KEY-----/ },
];

function extractSubsectionText(body: string, headingText: string): string | null {
  const lines = body.split(/\r?\n/);
  let capture = false;
  const buf: string[] = [];
  for (const line of lines) {
    const h3 = /^###\s+(.+)$/.exec(line);
    const h2 = /^##\s+(.+)$/.exec(line);
    if (h3) {
      if (capture) break;
      if ((h3[1] ?? "").trim() === headingText) {
        capture = true;
      }
      continue;
    }
    if (h2 && capture) break;
    if (capture) buf.push(line);
  }
  return capture ? buf.join("\n").trim() : null;
}

export interface ValidationResult {
  passed: boolean;
  errors: string[];
  checksRun: number;
}

export function validateRepository(): ValidationResult {
  const errors: string[] = [];
  let checksRun = 0;

  // 1. package.json zero-dependency invariant
  checksRun += 1;
  const pkg = JSON.parse(
    fs.readFileSync(path.join(REPO_ROOT, "package.json"), "utf8"),
  ) as Record<string, unknown>;
  if ("dependencies" in pkg || "devDependencies" in pkg) {
    errors.push(
      'package.json MUST NOT contain "dependencies" or "devDependencies" (zero-dependency invariant).',
    );
  }

  // 2. tsconfig.json erasableSyntaxOnly invariant
  checksRun += 1;
  const tsconfig = JSON.parse(
    fs.readFileSync(path.join(REPO_ROOT, "tsconfig.json"), "utf8"),
  ) as { compilerOptions?: Record<string, unknown> };
  const co = tsconfig.compilerOptions ?? {};
  if (
    co.strict !== true ||
    co.erasableSyntaxOnly !== true ||
    co.allowImportingTsExtensions !== true
  ) {
    errors.push(
      "tsconfig.json must enable strict, erasableSyntaxOnly, and allowImportingTsExtensions.",
    );
  }

  // 3. Validate all 54 guides across 11 categories
  const guides = loadAllGuides(path.join(REPO_ROOT, "guides"));
  checksRun += 1;
  if (guides.length !== 54) {
    errors.push(`Expected exactly 54 guides, found ${guides.length}.`);
  }

  const guideIdSet = new Set(guides.map((g) => g.id));
  const countsByCat: Record<string, number> = {};

  for (const g of guides) {
    checksRun += 1;
    const cat = g.frontmatter.category;
    countsByCat[cat] = (countsByCat[cat] ?? 0) + 1;
    const expectedSlug = path.basename(g.filePath, ".md");
    const expectedCat = path.basename(path.dirname(g.filePath));

    if (g.frontmatter.name !== expectedSlug) {
      errors.push(`${g.id}: frontmatter name "${g.frontmatter.name}" != filename "${expectedSlug}".`);
    }
    if (cat !== expectedCat) {
      errors.push(`${g.id}: frontmatter category "${cat}" != folder "${expectedCat}".`);
    }
    if (!g.frontmatter.description || g.frontmatter.description.length > 220) {
      errors.push(
        `${g.id}: description must be non-empty and <= 220 chars (got ${g.frontmatter.description.length}).`,
      );
    }
    if (!VALID_GUIDE_TYPES.has(g.frontmatter.guideType)) {
      errors.push(`${g.id}: invalid guide-type "${g.frontmatter.guideType}".`);
    }
    if (
      g.frontmatter.roles.length === 0 ||
      g.frontmatter.roles.some((r) => !VALID_ROLES.has(r))
    ) {
      errors.push(`${g.id}: invalid roles [${g.frontmatter.roles.join(", ")}].`);
    }
    if (!/^\d{4}-\d{2}-\d{2}$/.test(g.frontmatter.lastVerified)) {
      errors.push(`${g.id}: invalid last-verified ISO date "${g.frontmatter.lastVerified}".`);
    }

    const h1s = g.headings.filter((h) => h.level === 1);
    if (h1s.length !== 1) {
      errors.push(`${g.id}: must have exactly 1 H1 heading (found ${h1s.length}).`);
    }

    const h2Texts = new Set(
      g.headings.filter((h) => h.level === 2).map((h) => h.text),
    );
    for (const reqH2 of REQUIRED_H2_SECTIONS) {
      if (!h2Texts.has(reqH2)) {
        errors.push(`${g.id}: missing mandatory H2 section "## ${reqH2}".`);
      }
    }

    if (OPERATIONAL_CATEGORIES.has(cat)) {
      for (const reqH3 of REQUIRED_OPERATIONAL_H3_SECTIONS) {
        const subText = extractSubsectionText(g.body, reqH3);
        if (subText === null) {
          errors.push(`${g.id}: operational guide missing mandatory H3 "### ${reqH3}".`);
        } else if (subText.length < 150) {
          errors.push(
            `${g.id}: operational H3 "### ${reqH3}" is too short (${subText.length} chars; must be >= 150).`,
          );
        }
      }
    }

    for (const ref of g.guideRefs) {
      if (!guideIdSet.has(ref)) {
        errors.push(`${g.id}: broken GUIDE_REF('${ref}') — target guide does not exist.`);
      }
    }
  }

  for (const [cat, expectedCount] of Object.entries(EXPECTED_CATEGORY_COUNTS)) {
    const actual = countsByCat[cat] ?? 0;
    if (actual !== expectedCount) {
      errors.push(`Category "${cat}": expected ${expectedCount} guides, found ${actual}.`);
    }
  }

  // 4. Validate 67 scanner rules & control-crosswalk.json parity
  checksRun += 1;
  if (ALL_SCANNER_RULES.length !== 67) {
    errors.push(`Expected 67 scanner rules, found ${ALL_SCANNER_RULES.length}.`);
  }
  const crosswalk = JSON.parse(
    fs.readFileSync(
      path.join(REPO_ROOT, "standards-data", "control-crosswalk.json"),
      "utf8",
    ),
  ) as { rules: Array<{ ruleId: string }> };
  const crosswalkIds = new Set(crosswalk.rules.map((r) => r.ruleId));
  for (const rule of ALL_SCANNER_RULES) {
    if (!crosswalkIds.has(rule.id)) {
      errors.push(`Scanner rule ${rule.id} missing from standards-data/control-crosswalk.json.`);
    }
    if (!guideIdSet.has(rule.guideId)) {
      errors.push(`Scanner rule ${rule.id} references unknown guideId "${rule.guideId}".`);
    }
  }

  // 5. Validate 4 standards datasets and 10 templates
  checksRun += 1;
  const requiredDatasets = [
    "compliance-timelines-2026-2028.json",
    "control-crosswalk.json",
    "pi-capacity-benchmarks.json",
    "sitecore-modernization-matrix.json",
  ];
  for (const ds of requiredDatasets) {
    const p = path.join(REPO_ROOT, "standards-data", ds);
    if (!fs.existsSync(p)) errors.push(`Missing standards dataset: standards-data/${ds}`);
    else JSON.parse(fs.readFileSync(p, "utf8"));
  }

  const requiredTemplates = [
    "adr.md",
    "pi-plan-objectives.md",
    "stakeholder-exec-brief.md",
    "roam-risk-register.md",
    "go-no-go-release-gate.md",
    "sitecore-migration-wave-plan.md",
    "accessibility-certification-evidence.md",
    "poam-remediation-item.md",
    "surge-load-test-report.md",
    "incident-postmortem.md",
  ];
  for (const tpl of requiredTemplates) {
    if (!fs.existsSync(path.join(REPO_ROOT, "templates", tpl))) {
      errors.push(`Missing template: templates/${tpl}`);
    }
  }

  // 6. Validate 12 ecosystem manifests & 6 compiled skill packs parity
  checksRun += 1;
  const expectedSkillNames = CANONICAL_SKILL_PACKS.map((p) => p.name);
  for (const pack of CANONICAL_SKILL_PACKS) {
    if (!fs.existsSync(path.join(REPO_ROOT, pack.skillMdPath))) {
      errors.push(`Compiled skill missing: ${pack.skillMdPath} (run npm run build).`);
    }
  }
  if (!fs.existsSync(path.join(REPO_ROOT, "skills/modern-gov-digital-guidance/rag-index.json.gz"))) {
    errors.push("Compiled gzip RAG index missing in skills/modern-gov-digital-guidance/.");
  }

  for (const manifestRel of ECOSYSTEM_MANIFEST_PATHS) {
    checksRun += 1;
    const abs = path.join(REPO_ROOT, manifestRel);
    if (!fs.existsSync(abs)) {
      errors.push(`Missing ecosystem manifest: ${manifestRel}`);
      continue;
    }
    const raw = fs.readFileSync(abs, "utf8");
    const parsed = JSON.parse(raw) as Record<string, unknown>;
    if (parsed.version !== undefined && parsed.version !== REPO_VERSION) {
      errors.push(`${manifestRel}: version "${String(parsed.version)}" != "${REPO_VERSION}".`);
    }
    if (
      manifestRel !== ".claude-plugin/marketplace.json" &&
      manifestRel !== ".cursor-plugin/marketplace.json" &&
      parsed.name !== undefined &&
      parsed.name !== REPO_NAME
    ) {
      errors.push(`${manifestRel}: name "${String(parsed.name)}" != "${REPO_NAME}".`);
    }
    for (const skillName of expectedSkillNames) {
      if (!raw.includes(skillName)) {
        errors.push(`${manifestRel}: missing skill pack reference "${skillName}".`);
      }
    }
  }

  // 7. Neutrality & erasable TS hygiene scan across canonical sources, examples, and root docs
  const checkDirs = ["guides", "skills-src", "standards-data", "templates", "src", "evals", "examples"];
  function scanFiles(dir: string): void {
    if (!fs.existsSync(dir)) return;
    for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
      const full = path.join(dir, entry.name);
      if (entry.isDirectory()) scanFiles(full);
      else if (entry.isFile()) {
        const rel = path.relative(REPO_ROOT, full).replace(/\\/g, "/");
        if (rel === "src/build/validate-repo.ts" || rel === "src/scanners/rules-security.ts") {
          continue;
        }
        const content = fs.readFileSync(full, "utf8");
        for (const deny of NEUTRALITY_DENY_PATTERNS) {
          if (deny.regex.test(content)) {
            errors.push(`Neutrality leak (${deny.label}) detected in ${rel}.`);
          }
        }
        if (full.endsWith(".ts")) {
          if (/^\s*(export\s+)?enum\s+\w+/m.test(content)) {
            errors.push(`Non-erasable TS enum found in ${rel}.`);
          }
          if (/^\s*(export\s+)?namespace\s+\w+/m.test(content)) {
            errors.push(`Non-erasable TS namespace found in ${rel}.`);
          }
        }
      }
    }
  }
  for (const d of checkDirs) {
    checksRun += 1;
    scanFiles(path.join(REPO_ROOT, d));
  }
  // Also verify root documentation files for neutrality
  checksRun += 1;
  for (const entry of fs.readdirSync(REPO_ROOT, { withFileTypes: true })) {
    if (entry.isFile() && entry.name.endsWith(".md")) {
      const content = fs.readFileSync(path.join(REPO_ROOT, entry.name), "utf8");
      for (const deny of NEUTRALITY_DENY_PATTERNS) {
        if (deny.regex.test(content)) {
          errors.push(`Neutrality leak (${deny.label}) detected in ${entry.name}.`);
        }
      }
    }
  }

  return {
    passed: errors.length === 0,
    errors,
    checksRun,
  };
}

const isDirect =
  process.argv[1] &&
  path.resolve(process.argv[1]) === path.resolve(fileURLToPath(import.meta.url));
if (isDirect) {
  const result = validateRepository();
  if (!result.passed) {
    process.stderr.write(
      `Repository validation FAILED (${result.errors.length} error(s)):\n` +
        result.errors.map((e) => `  - ${e}`).join("\n") +
        "\n",
    );
    process.exitCode = 1;
  } else {
    process.stdout.write(
      `Repository validation PASSED (${result.checksRun} checks · 54 guides · 67 rules · 12 manifests · 0 neutrality leaks).\n`,
    );
  }
}
