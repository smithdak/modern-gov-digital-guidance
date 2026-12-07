# PRODUCT.md — Modern Gov Digital Guidance

## Product Purpose

**Modern Gov Digital Guidance** (`modern-gov-digital-guidance`) is an offline-first engineering operating system for cross-functional public-sector digital delivery teams operating high-traffic, high-integrity citizen portals (state lottery and gaming channels, public-benefit applications, and high-surge state digital platforms running Sitecore and modern cloud stacks).

Unlike generic software blogs or ungrounded AI prompts that hallucinate EOL packages, skip statutory compliance deadlines, or omit cross-discipline capacity constraints, this product packages authoritative operational guides, deterministic static and accessibility scanners, reusable team automation engines, AI coding-agent skill packs, and an offline Browser Workbench into one zero-dependency repository.

## Target Users (10-Person Regulated Cross-Functional Team)

| Role | Typical Allocation | Weekly Jobs to Be Done | Primary Product Surface |
|---|---|---|---|
| **Senior Software Development Manager** (Primary Anchor) | 1 Lead | Run quarterly SAFe PI Planning across Dev/QA/Infra/Sec, balance capacity & IP sprint protection, rank backlog via WSJF, track ROAM risks, brief executive steering committees, govern multi-year modernization roadmaps and ADRs. | `pi-plan`, `scaffold`, `release-gate`, PI & Governance guides, Workbench Team tab |
| **Software & Sitecore Engineers (Dev)** | 4–5 Engineers | Operate Sitecore XP 10.4 LTS safely (mainstream support through Dec 2027), execute Strangler-Fig migrations to SitecoreAI / XM Cloud (`@sitecore-content-sdk/nextjs` 2.x, replacing legacy JSS EOL June 2026), harden Next.js App Router & .NET APIs, isolate BFF secrets, cache jackpot/event surges. | `sitecore-scan`, `modernization-score`, `doctor`, Sitecore & Architecture guides |
| **QA & Accessibility Engineers (QA)** | 2 Engineers | Engineer WCAG 2.1/2.2 Level AA compliance ahead of DOJ ADA Title II (April 26, 2027 for entities >= 50,000 population) and state biennial accessibility certifications (e.g., California Gov. Code § 11546.7 / AB 434 / CDT SIMM 25B), run 10x–50x surge load tests, enforce Go/No-Go release gates. | `wcag-scan`, `release-gate`, QA & Accessibility guides, Offline WCAG Auditor |
| **Infrastructure, Cloud & SRE Engineers (Infra)** | 1–2 Engineers | Harden Azure/AWS commercial & GovCloud landing zones, enforce Terraform/Bicep policy-as-code, survive sudden surge traffic via CDN/WAF edge absorption, run zero-downtime blue/green & DR game days, respect draw/event change-freeze windows, govern OpenTelemetry SLOs and FinOps. | `infra-scan`, `doctor`, Cloud/SRE & Observability guides |
| **Application & Cloud Security Engineers (Sec)** | 1 Engineer | Align engineering controls to NIST CSF 2.0, NIST SP 800-53 Rev 5, GovRAMP (rebranded from StateRAMP in Feb 2025), WLA-SCS:2024, and OWASP ASVS; enforce SAST/secrets/SBOM/SLSA pipelines; manage POA&M remediation and ATO evidence; uphold CCPA/CPRA privacy boundaries. | `security-scan` (SARIF 2.1.0), Control Crosswalk, Security guides, POA&M scaffolder |

## Core Product Surfaces

1. **54 Authoritative Guides across 11 Categories (`guides/`):** Role-tagged, standard-mapped operational playbooks with explicit cross-discipline ownership splits, handoff gates, audit artifacts, and verified cross-references.
2. **4 Structured Standards Datasets (`standards-data/`) & 10 Templates (`templates/`):** Machine-readable 2026–2028 regulatory/EOL deadlines, 67-rule control crosswalk, 10-person PI capacity benchmarks, Sitecore modernization matrix, and copy-ready governance/engineering templates.
3. **Deterministic Local Hybrid Search (`retrieve` / `search`):** Okapi BM25 (`k1=1.5`, `b=0.75`) + sublinear TF-IDF cosine similarity fused via Reciprocal Rank Fusion (`k=60`), running offline over a deterministic gzipped index with `.mgdrc` policy banners and `>9.5 KB` spill-to-temp protection for AI agent context windows.
4. **67-Rule Multi-Suite Compliance Scanner (`scan` / `wcag-scan`):** Four suites (`security-scan` 18, `infra-scan` 12, `sitecore-scan` 15, `wcag-scan` 22) with `keepWhen`/`dropWhen` precision guards, Mode A pure-TS CSSOM/DOM/AccName WCAG engine + Mode B optional headless Chrome/Edge CDP probe, `0–100` (`A+`–`F`) readiness scoring, and Text/JSON/Markdown/SARIF 2.1.0 outputs.
5. **5 Team Automation Engines (`pi-plan`, `release-gate`, `modernization-score`, `doctor`, `scaffold`):** Exact computational parity between CLI (`modern-gov.mjs`) and the zero-CDN Browser Workbench (`docs/index.html`).
6. **10-Ecosystem AI Skill Suite (`skills/`, 12 Manifests, 6 Skill Packs):** Ready-to-install agent skills for VS Code/Copilot, Claude Code, Cursor, Gemini CLI, Codex, Kimi, Grok, Pi, `.agents`, and open plugin ecosystems.

## Constraints & Scope Boundaries

- **Strictly Offline & Zero Dependencies:** Must execute in air-gapped or restricted government engineering workstations with Node.js `>=22.0.0` and zero third-party npm packages or browser CDN requests.
- **Strictly Neutral & Ethical:** Open-source reference frameworks only. Prohibits bid-rigging/lobbying guidance, bypassing statutory security/ATO/freeze controls, fabricating accessibility/security attestations, or sending unredacted citizen PII to external LLMs.
