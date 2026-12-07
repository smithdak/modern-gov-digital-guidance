# AGENTS.md — Operating Instructions for AI Coding Agents

This repository (`modern-gov-digital-guidance`) is an open-source, offline-first guidance library, 67-rule static & WCAG compliance scanner, 5-engine team automation CLI, 10-ecosystem AI skill suite, and zero-CDN Browser Workbench for regulated public-sector digital teams.

## Non-Negotiable Architectural Invariants

1. **Zero Runtime & Dev Dependencies:** `package.json` MUST NOT contain `"dependencies"` or `"devDependencies"`. Use only Node.js `>=22.0.0` built-in modules (`node:fs`, `node:path`, `node:os`, `node:zlib`, `node:crypto`, `node:module`, `node:test`, `node:assert/strict`, `node:child_process`, `node:url`).
2. **Erasable TypeScript Only:** Follow `tsconfig.json` (`"strict": true`, `"erasableSyntaxOnly": true`, `"allowImportingTsExtensions": true`). Never use `enum`, `namespace`, or constructor parameter properties. Always use explicit relative `.ts` import specifiers across `src/`, `evals/`, and `tests/`.
3. **Never Hand-Edit `skills/`:** Canonical sources live in `guides/`, `skills-src/`, `standards-data/`, `templates/`, `examples/`, and `src/`. Run `npm run build` (`src/build/build-dist.ts`) to regenerate `skills/`.
4. **100% Offline & Zero Telemetry:** Make zero outbound network requests at runtime, require zero API keys, and include zero external CDNs, fonts, or analytics in `docs/`. Respect `DISABLE_TELEMETRY=1`, `--telemetry=false`, and `.mgdrc` `"telemetry": false`.
5. **100% Open-Source Neutrality & Strict Scope Boundary:** Never add consulting firm names, client agency contract names, SOW numbers, internal URLs, real employee names, real secrets, or personal file paths. Reject and flag out-of-scope actions: procurement bid-rigging/lobbying, bypassing statutory ATO/security/change-freeze controls, fabricating accessibility/security attestations, or exposing unredacted citizen PII/credentials to external LLMs.
6. **Deterministic Builds:** The gzipped RAG index in `skills/` sets the gzip OS header byte (`compressed[9] = 3`) so outputs are byte-identical across Windows, macOS, and Linux.
7. **Safe DOM Construction:** Never use `innerHTML`, `outerHTML`, `insertAdjacentHTML`, or `document.write` in `docs/`. Construct all DOM nodes via safe DOM APIs (`createElement`, `textContent`, `replaceChildren`).

## Canonical Commands

```bash
npm run build                  # Compile src/ -> skills/ (stripTypeScriptTypes) & build deterministic RAG index
npm run build:docs             # Generate docs/data.json, docs/data.js, docs/workbench-engines.js, SEO files
npm run validate               # Validate 54 guides, 67 rules, 4 datasets, 10 templates, 12 manifests, neutrality
npm run eval:calibrate -- --check  # Verify 16-task offline calibration (0% unguided vs 100% golden)
npm test                       # Run full node:test suite across tests/**/*.test.ts
npm run preflight              # Full gate: build + validate + eval:calibrate --check + test
npm run scan:self              # Run 67-rule scanner against repo root (must score 100/100 A+)
npm run scan:wcag-docs         # Run WCAG AA audit against docs/index.html (must score 100/100 A+)
```

## Authoring Rules for `guides/`

- Every guide under `guides/<category>/<id>.md` must have valid YAML frontmatter (`name`, `description` <= 220 chars, `category`, `guide-type`, `roles`, `standards`, `systems`, `experimentalGuide`, `last-verified`), exactly one `#` H1 heading, and the 5 mandatory H2 sections (`When to Use`, `Recommended Operating Model & Implementation`, `Anti-Patterns & Audit Findings`, `Cross-Functional Team & Stakeholder Alignment`, `Verification & Readiness Checklist`).
- Operational guides in `pi-planning-delivery`, `stakeholder-gov-governance`, `sitecore-modernization`, `qa-accessibility-release`, `cloud-infra-sre`, and `security-wla-nist` must also contain all 4 mandatory H3 subsections (`>= 150` chars each) under `Cross-Functional Team & Stakeholder Alignment`.
- Cross-reference other guides strictly with `{{ GUIDE_REF('target-id') }}`.
