# Changelog

All notable changes to `modern-gov-digital-guidance` follow Semantic Versioning.

## [1.0.0] - 2026-04-01

### Added
- **54 Authoritative Guides across 11 Categories** covering SAFe PI planning, stakeholder/PAL governance, multi-year modernization strategy, architecture/BFF surge design, Sitecore XP 10.4 LTS to SitecoreAI Content SDK 2.x, .NET/Next.js/privacy dev, ADA Title II April 2027 WCAG 2.2 AA & biennial certification, GovCloud/Terraform/WAF/DR SRE, OpenTelemetry/FinOps, WLA-SCS:2024 & NIST/GovRAMP AppSec, and leadership/AI ops.
- **4 Structured Standards Datasets** (`standards-data/`) & **10 Governance/Engineering Templates** (`templates/`) + **100% Synthetic Sample Portal** (`examples/sample-gov-portal/`).
- **Deterministic Offline Hybrid Search (`src/rag/`)**: Okapi BM25 (`k1=1.5`, `b=0.75`) + sublinear TF-IDF cosine + RRF (`k=60`), OS-normalized gzipped index (`compressed[9]=3`), `.mgdrc` policy banner, and `>9.5 KB` spill-to-temp Markdown safety.
- **67-Rule Multi-Suite Compliance Scanner (`src/scanners/`)**: `security-scan` (18), `infra-scan` (12), `sitecore-scan` (15), and `wcag-scan` (22 Mode A pure-TS CSSOM/DOM/AccName + optional Mode B headless Chrome/Edge CDP probe), `0–100` (`A+`–`F`) readiness scoring, and Text/JSON/Markdown/SARIF 2.1.0 outputs.
- **5 Team Automation Engines (`src/engines/`)**: `pi-plan`, `release-gate`, `modernization-score`, `doctor`, and `scaffold` with exact CLI-to-Browser parity.
- **Zero-CDN Offline Browser Workbench (`docs/`)**: Civic Engineering Precision design system (`DESIGN.md`), 4 top-level modes, 5 workbench subtabs, mobile stacked card-tables with 0px horizontal overflow, safe DOM construction (zero `innerHTML`), and SEO/agent discovery files.
- **10-Ecosystem AI Skill Suite**: 6 role-aligned skill packs, 12 synchronized manifests, and built-in `install --all --agent all` installer.
- **16-Task Offline Eval Calibration (`evals/`)** & **66-Test `node:test` Verification Suite (`tests/`)**.
