# ARCHITECTURE.md — System Architecture & Build Pipeline

## Architectural Overview

`modern-gov-digital-guidance` follows a strict **single-source-of-truth, zero-dependency, erasable-TypeScript** architecture. All canonical content and logic live under `guides/`, `skills-src/`, `standards-data/`, `templates/`, `examples/`, and `src/`. Deterministic build scripts compile the distributable CLI, gzipped RAG search index, 6 AI skill packs (`skills/`), and zero-CDN offline Browser Workbench (`docs/`).

```
Canonical Sources                      Build Pipeline (Node >=22 built-ins)     Distributable Artifacts
─────────────────────────              ────────────────────────────────────     ────────────────────────────────
guides/<cat>/<id>.md (54)  ──┐         src/build/build-dist.ts                  skills/modern-gov-digital-guidance/
skills-src/*/SKILL.md (5)  ──┼───────▶  • stripTypeScriptTypes(mode:"strip") ─▶   modern-gov.mjs + lib/**/*.mjs
standards-data/*.json (4)  ──┤          • BM25 + TF-IDF hybrid index + gzip       rag-index.json.gz (OS byte = 3)
templates/*.md (10)        ──┤            (compressed[9] = 3 deterministic)       SKILL.md + references
src/**/*.ts (Pure + Node)  ──┘          • Copies 6 skill packs                  skills/gov-*/SKILL.md (5 role packs)
                                       
                                       src/build/build-docs.ts                  docs/
                                        • Compiles pure TS engines -> IIFE   ─▶   workbench-engines.js (CLI parity)
                                        • Bundles 54 guides + 4 datasets +        data.json & data.js (file:// safe)
                                          67 rules + 10 templates + demos         index.html, styles.css, app.js
                                        • Generates SEO/Agent metadata            robots.txt, sitemap.xml, llms.txt
```

## Module Boundaries (`src/`)

1. **Pure Browser- & Node-Safe Core (Zero `node:*` imports):**
   - `src/types.ts`: Domain contracts for guides, search documents, scanner rules/findings/reports, WCAG DOM/CSSOM models, and the 5 automation engines.
   - `src/rag/hybrid.ts`: Deterministic tokenizer, Okapi BM25 (`k1 = 1.5`, `b = 0.75`), sublinear TF-IDF cosine similarity (`1 + log(tf)`), and Reciprocal Rank Fusion (`k = 60`).
   - `src/scanners/rules-security.ts` (18), `rules-infra.ts` (12), `rules-sitecore.ts` (15), `rules-wcag.ts` (22): All 67 rules with `keepWhen` positive detectors, `dropWhen` false-positive guards, and CWE/OWASP/NIST/WLA-SCS/GovRAMP/WCAG metadata.
   - `src/scanners/wcag-engine.ts`: Zero-dependency **Mode A** HTML/DOM parser, CSSOM rule & specificity engine, CSS custom property (`var(--...)`) resolver, alpha-composited sRGB WCAG contrast calculator (`1.4.3` / `1.4.11`), AccName 1.2 computation, `24x24px` target size (`2.5.8`), landmark/ARIA/IDREF/keyboard/heading/skip-link/reduced-motion checks, and POUR `0–100` scoring.
   - `src/scanners/core.ts`: Unified rule evaluator, `0–100` readiness score + `A+`–`F` grading, and Text, JSON, Markdown, and SARIF 2.1.0 formatters.
   - `src/engines/`: RFC-4180 CSV parser (`csv.ts`), 10-person PI Planner (`pi-plan.ts`), Go/No-Go Release Gate (`release-gate.ts`), Sitecore Modernization Wave Scorer (`modernization-score.ts`), pure Workspace Stack Doctor analyzer (`doctor-core.ts`), and Deliverable Scaffolder (`scaffold.ts`).
2. **Node-Only Runtime Layer (`node:*` built-ins only):**
   - `src/config/mgdrc.ts`: `.mgdrc` workspace discovery, delivery-profile banner generation, telemetry disable resolution.
   - `src/rag/index-io.ts`: Deterministic gzip serialization (`compressed[9] = 3`) and `>9.5 KB` spill-to-temp Markdown file protection for agent shells.
   - `src/scanners/wcag-cdp.ts`: Optional **Mode B** headless Chrome/Edge DevTools Protocol probe (`getComputedStyle`, `getBoundingClientRect`, horizontal overflow, `:focus-visible`) with seamless fallback to Mode A.
   - `src/scanners/runner.ts`: Recursive file walker, `.mgdrc` `ignorePaths` scoping (automatically bypassed when the user explicitly targets an ignored folder such as `examples/sample-gov-portal`), and neutrality leak verification.
   - `src/engines/doctor.ts`: Local `node:fs` workspace file collector delegating to `doctor-core.ts` for stack detection and delivery-profile advice.
   - `src/cli/install.ts` & `src/cli/main.ts`: Full CLI router and 10-ecosystem skill installer.

## CLI-to-Browser Parity Guarantee

`src/build/build-docs.ts` compiles the exact same pure TypeScript files from `src/rag/hybrid.ts`, `src/scanners/`, and `src/engines/` using `node:module`'s `stripTypeScriptTypes(source, { mode: "strip" })` into a classic IIFE (`docs/workbench-engines.js` exposing `window.__MGD_ENGINES__`). Combined with `docs/data.js` (`window.__MGD_DOCS_DATA__`), `docs/index.html` runs with zero CORS errors over `file://` and zero external network calls, while executing the identical logic as `modern-gov.mjs`.

## Validation & Quality Gates

- `src/build/validate-repo.ts`: Verifies zero npm dependencies, erasable TS syntax, all 54 guides (frontmatter schema, 1 H1, 5 H2s, operational 4 H3s >= 150 chars, zero broken `GUIDE_REF`s), 67 scanner rules + crosswalk coverage, 4 datasets, 10 templates, exact parity across all 12 ecosystem manifests, and zero proprietary/PII neutrality leaks.
- `evals/calibrate.ts`: 16-task offline calibration benchmark verifying `0%` unguided baseline against `100%` golden retrieval & engineering guidance accuracy.
- `tests/`: Comprehensive `node:test` + `node:assert/strict` suite covering hybrid search determinism, every single scanner rule (both true positive and `dropWhen` suppression), WCAG CSSOM/AccName/contrast accuracy, all 5 engines, CLI SARIF output, manifest parity, and `docs/` offline asset integrity.
