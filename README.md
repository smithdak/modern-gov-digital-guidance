<p align="center">
  <img src="assets/logo.svg" alt="Modern Gov Digital Guidance Emblem" width="84" height="84">
</p>

<h1 align="center">Modern Gov Digital Guidance</h1>

<p align="center">
  <strong>Offline-first engineering playbooks, 67-rule static &amp; WCAG 2.2 AA compliance scanner, 5-engine team automation CLI, 10-ecosystem AI skill suite, and zero-CDN Browser Workbench for regulated public-sector digital teams.</strong>
</p>

<p align="center">
  <a href="LICENSE"><img src="https://img.shields.io/badge/License-Apache_2.0-1d4ed8.svg" alt="Apache-2.0 License"></a>
  <a href="https://smithdak.github.io/modern-gov-digital-guidance/"><img src="https://img.shields.io/badge/Live_Workbench-GitHub_Pages-065f46.svg" alt="Live Browser Workbench"></a>
  <img src="https://img.shields.io/badge/Node-%3E%3D22.0.0-065f46.svg" alt="Node >= 22.0.0">
  <img src="https://img.shields.io/badge/Dependencies-0-065f46.svg" alt="Zero Dependencies">
  <img src="https://img.shields.io/badge/Guides-54_Playbooks-1d4ed8.svg" alt="54 Playbooks">
  <img src="https://img.shields.io/badge/Scanner-67_Rules_(SARIF_2.1.0)-1d4ed8.svg" alt="67 Scanner Rules">
  <img src="https://img.shields.io/badge/AI_Ecosystems-10_(12_Manifests)-334155.svg" alt="10 AI Ecosystems">
</p>

<p align="center">
  <a href="https://smithdak.github.io/modern-gov-digital-guidance/"><strong>Open the Live Zero-CDN Browser Workbench (GitHub Pages)</strong></a>
</p>

---

Built for **all 5 roles on a 10-person regulated public-sector digital team** — **Senior Software Development Manager**, **Software &amp; Sitecore Engineers (Dev)**, **QA &amp; Accessibility Engineers (QA)**, **Cloud Infra &amp; SRE Engineers (Infra)**, and **AppSec &amp; Compliance Engineers (Sec)** — operating high-traffic, high-integrity state digital portals (lottery/gaming channels, public-benefit platforms, and high-surge citizen web platforms).

- **100% Open-Source Neutral &amp; Offline-First:** Zero npm runtime/dev dependencies, zero outbound network calls, zero telemetry, zero external browser CDNs/fonts, and zero proprietary employer/client leakage.
- **CLI-to-Browser Exact Parity:** Open `docs/index.html` locally (`file://`) or on GitHub Pages (`https://`) to run the exact same pure-TypeScript engines that execute in `modern-gov.mjs`.

## System Workflow

```mermaid
flowchart LR
  A[54 Guides + 4 Standards Datasets + 10 Templates] --> B[src/build/build-dist.ts]
  A --> C[src/build/build-docs.ts]
  B --> D[skills/ 6 AI Skill Packs + Deterministic Gzip RAG Index]
  B --> E[modern-gov.mjs Offline CLI + 67-Rule Scanner + 5 Engines]
  C --> F[docs/index.html Zero-CDN Offline Browser Workbench]
  E --> G[SARIF 2.1.0 CI Gate & Action]
  D --> H[10 Coding-Agent Ecosystems / 12 Synced Manifests]
```

## Why Unguided AI Fails Public-Sector Teams

| Domain | Typical Unguided AI Output (0% Baseline) | Grounded Modern Gov Guidance (100% Calibration) |
|---|---|---|
| **10-Person PI Planning** | Blends all 10 engineers into one velocity pool and pushes unfinished stories into the IP sprint. | Models Dev (20% KTLO), QA (15%), Infra (30%), Sec (35%) separately, flags `>85%` late-sprint crunches, protects IP Sprint at `0%`, emits ROAM board &amp; executive brief (`pi-plan`). |
| **Sitecore Modernization** | Suggests legacy `@sitecore-jss/*` (EOL **June 2026**), commits `scjssconfig.json`, or mixes `@sitecore/engage`. | Migrates cleanly to `@sitecore-content-sdk/nextjs` 2.x, isolates Experience Edge keys server-side (`SC-001`–`SC-015`), and sequences Strangler-Fig waves before XP 10.4 LTS ends (**Dec 2027**). |
| **DOJ ADA Title II (2027)** | Recommends third-party accessibility overlay widgets, strips `:focus` outlines, or skips target sizing. | Engineers WCAG 2.2 Level AA ahead of **April 26, 2027** (`>=50k` pop) &amp; biennial state certifications (e.g., CA AB 434 / Gov. Code § 11546.7 / SIMM 25B) via Mode A CSSOM/AccName + Mode B CDP `wcag-scan`. |
| **Peak Surge Survival** | Leaves draw/results endpoints uncached (`no-store`) and exposes keys via `NEXT_PUBLIC_*`. | Enforces `s-maxage` + `stale-while-revalidate` + `stale-if-error` (`>=95%` CDN hit), Origin Shield, Prevention WAF, and 10x–50x thundering-herd soak testing. |
| **Security &amp; Regulated Compliance** | Cites outdated "StateRAMP" / SP 800-53 Rev 4, skips draw-window freezes, or outputs `:latest` root containers. | Aligns to **GovRAMP** (rebranded Feb 2025), **NIST CSF 2.0 / SP 800-53 Rev 5**, **WLA-SCS:2024** digital isolation &amp; SoD, SHA-pinned CI actions, SBOM/SLSA, and 15d/30d/90d POA&amp;M SLAs. |

## Quickstart (Zero Install Required)

Requires only **Node.js `>=22.0.0`** (or double-click `docs/index.html` directly in any browser with zero Node required):

```bash
# 1. Hybrid BM25 + Sublinear TF-IDF + RRF (k=60) offline guidance retrieval
node skills/modern-gov-digital-guidance/modern-gov.mjs retrieve "ADA Title II April 2027 WCAG 2.2 AA" --top 5

# 2. Run all 67 scanner rules against the included synthetic demo portal
node skills/modern-gov-digital-guidance/modern-gov.mjs scan examples/sample-gov-portal --suite all

# 3. Emit SARIF 2.1.0 for GitHub Code Scanning / ATO evidence
node skills/modern-gov-digital-guidance/modern-gov.mjs scan examples/sample-gov-portal --suite security,infra --format sarif > findings.sarif

# 4. Run Mode A (or Mode B --cdp) WCAG 2.2 AA accessibility audit
node skills/modern-gov-digital-guidance/modern-gov.mjs wcag-scan docs/index.html --level aa --fail-on-findings

# 5. Run the 5 Team Automation Engines
node skills/modern-gov-digital-guidance/modern-gov.mjs pi-plan examples/sample-gov-portal/pi-backlog-and-capacity.csv
node skills/modern-gov-digital-guidance/modern-gov.mjs release-gate examples/sample-gov-portal/release-readiness-checklist.csv
node skills/modern-gov-digital-guidance/modern-gov.mjs modernization-score examples/sample-gov-portal/sitecore-inventory.csv
node skills/modern-gov-digital-guidance/modern-gov.mjs doctor examples/sample-gov-portal
node skills/modern-gov-digital-guidance/modern-gov.mjs scaffold adr --title "Edge-Cached Draw Results BFF"

# 6. Install all 6 role-aligned AI skill packs locally across coding agents
node skills/modern-gov-digital-guidance/modern-gov.mjs install --all --agent all
```

## 10-Ecosystem AI Skill Suite (12 Synchronized Manifests · 6 Skill Packs)

| Ecosystem | Manifest File(s) | Included Skill Packs |
|---|---|---|
| **VS Code / GitHub Copilot** | `package.json` (`contributes.chatSkills`), `.github/plugin/plugin.json` | All 6 role packs |
| **Claude Code** | `.claude-plugin/plugin.json`, `.claude-plugin/marketplace.json` | All 6 role packs |
| **Cursor** | `.cursor-plugin/plugin.json`, `.cursor-plugin/marketplace.json` | All 6 role packs |
| **Gemini CLI** | `gemini-extension.json` | All 6 role packs |
| **OpenAI Codex CLI** | `.codex-plugin/plugin.json` | All 6 role packs |
| **Kimi Code** | `kimi.plugin.json` | All 6 role packs |
| **Grok CLI** | `.grok-plugin/plugin.json` | All 6 role packs |
| **Pi Coding Agent** | `package.json` (`pi.skills`) | All 6 role packs |
| **Open `.agents/` Standard** | `.agents/skills.json` | All 6 role packs |
| **Generic Plugin Registry** | `plugin.json` | All 6 role packs |

<details>
<summary><strong>Browse All 54 Authoritative Guides Across 11 Categories</strong></summary>

| Category | Guide ID | Type | Roles | Description |
|---|---|---|---|---|
| `pi-planning-delivery` | [`pi-planning-delivery`](guides/pi-planning-delivery/pi-planning-delivery.md) | hub | manager, dev, qa, infra, sec | Operating hub for quarterly SAFe/Agile Program Increment planning across a 10-person cross-discipline regulated public-sector digital team. |
| `pi-planning-delivery` | [`dora-space-metrics-flow-health`](guides/pi-planning-delivery/dora-space-metrics-flow-health.md) | operational | manager, dev, qa, infra, sec | Balanced DORA delivery metrics and SPACE team health indicators tailored for regulated public-sector digital teams with change-freeze windows. |
| `pi-planning-delivery` | [`roam-risk-board-ip-sprint-discipline`](guides/pi-planning-delivery/roam-risk-board-ip-sprint-discipline.md) | operational | manager, dev, qa, infra, sec | Operating discipline for ROAM risk management and protecting the SAFe Innovation & Planning (IP) sprint in regulated public-sector delivery. |
| `pi-planning-delivery` | [`ten-person-cross-discipline-capacity`](guides/pi-planning-delivery/ten-person-cross-discipline-capacity.md) | operational | manager, dev, qa, infra, sec | Practical capacity modeling for a 10-person Dev/QA/Infra/Sec public-sector team, including KTLO reserves, specialist bottleneck caps, and sprint load balancing. |
| `pi-planning-delivery` | [`wsjf-prioritization-dependency-mapping`](guides/pi-planning-delivery/wsjf-prioritization-dependency-mapping.md) | operational | manager, dev, qa, infra, sec | Weighted Shortest Job First (WSJF) backlog scoring calibrated for statutory deadlines, modernization EOL dates, and cross-agency dependency boards. |
| `stakeholder-gov-governance` | [`stakeholder-gov-governance`](guides/stakeholder-gov-governance/stakeholder-gov-governance.md) | hub | manager, dev, qa, infra, sec | Governance hub for executive steering alignment, state project approval lifecycles (PAL), vendor SOW change control, and public-sector ethics boundaries. |
| `stakeholder-gov-governance` | [`executive-status-steering-committee-briefs`](guides/stakeholder-gov-governance/executive-status-steering-committee-briefs.md) | operational | manager, sec, infra, qa | High-signal executive status reporting and steering committee decision framing for agency CIOs, deputy directors, and program sponsors. |
| `stakeholder-gov-governance` | [`public-sector-project-lifecycle-pal-gates`](guides/stakeholder-gov-governance/public-sector-project-lifecycle-pal-gates.md) | operational | manager, dev, infra, sec | Aligning iterative SAFe/Agile engineering delivery with state Project Approval Lifecycle (PAL Stages 1-4) and formal oversight gates. |
| `stakeholder-gov-governance` | [`public-sector-scope-and-ethics-boundary`](guides/stakeholder-gov-governance/public-sector-scope-and-ethics-boundary.md) | operational | manager, dev, qa, infra, sec | Non-negotiable legal, ethical, privacy, and compliance boundaries governing engineering teams and AI coding assistants in regulated public-sector work. |
| `stakeholder-gov-governance` | [`vendor-matrix-sow-change-control`](guides/stakeholder-gov-governance/vendor-matrix-sow-change-control.md) | operational | manager, dev, qa, sec | Technical management of multi-vendor Statements of Work (SOW), deliverable acceptance gates, knowledge transfer, and formal change control in public-sector teams. |
| `strategy-modernization` | [`strategy-modernization`](guides/strategy-modernization/strategy-modernization.md) | hub | manager, dev, infra, sec | Multi-year modernization strategy hub for regulated citizen portals covering Strangler-Fig decomposition, GovRAMP SaaS trade-offs, tech-debt budgeting, and legacy sunsetting. |
| `strategy-modernization` | [`build-vs-buy-saas-govramp-tradeoffs`](guides/strategy-modernization/build-vs-buy-saas-govramp-tradeoffs.md) | playbook | manager, dev, infra, sec | Decision framework comparing commercial SaaS, GovRAMP-authorized platforms, and custom builds for regulated public-sector digital services. |
| `strategy-modernization` | [`legacy-sunsetting-data-migration-cutover`](guides/strategy-modernization/legacy-sunsetting-data-migration-cutover.md) | playbook | manager, dev, qa, infra, sec | Safe decommissioning of Sitecore XP 10.4, legacy Solr/xConnect clusters, and retiring databases with statutory retention, redirect parity, and rollback discipline. |
| `strategy-modernization` | [`strangler-fig-legacy-portal-modernization`](guides/strategy-modernization/strangler-fig-legacy-portal-modernization.md) | architecture | manager, dev, infra, qa, sec | Zero-downtime Strangler-Fig pattern for migrating monolithic Sitecore XP and legacy .NET portals to modern composable architectures behind a CDN/WAF router. |
| `strategy-modernization` | [`tech-debt-budgeting-multi-year-roadmaps`](guides/strategy-modernization/tech-debt-budgeting-multi-year-roadmaps.md) | playbook | manager, dev, qa, infra, sec | Sustaining predictable delivery on a 10-person public-sector team by ring-fencing technical debt budgets and linking retirement work to risk and compliance outcomes. |
| `architecture-engineering` | [`architecture-engineering`](guides/architecture-engineering/architecture-engineering.md) | hub | manager, dev, infra, sec | Architecture hub for high-integrity public-sector portals covering ADRs, C4 modeling, edge-cached BFF design, resilient API contracts, and event-driven state workflows. |
| `architecture-engineering` | [`adr-c4-architecture-review-boards`](guides/architecture-engineering/adr-c4-architecture-review-boards.md) | architecture | manager, dev, infra, qa, sec | Lightweight Architecture Decision Records (ADRs), C4 diagrams, and cross-discipline Architecture Review Boards tailored for 10-person regulated teams. |
| `architecture-engineering` | [`api-contracts-versioning-resilience`](guides/architecture-engineering/api-contracts-versioning-resilience.md) | architecture | dev, qa, infra, sec | Designing resilient, schema-governed REST and GraphQL API contracts with explicit timeouts, circuit breakers, idempotency, and graceful degradation. |
| `architecture-engineering` | [`event-driven-draw-and-state-workflows`](guides/architecture-engineering/event-driven-draw-and-state-workflows.md) | architecture | dev, infra, sec, qa | Tamper-evident, idempotent event-driven architectures for high-integrity draw result publication, claim status notifications, and asynchronous citizen workflows. |
| `architecture-engineering` | [`high-surge-edge-caching-bff-architecture`](guides/architecture-engineering/high-surge-edge-caching-bff-architecture.md) | architecture | dev, infra, sec, qa | Surviving 10x-50x jackpot and public-event traffic spikes using multi-tier CDN edge caching, stale-while-revalidate, ISR, and secret-isolating BFF APIs. |
| `sitecore-modernization` | [`sitecore-modernization`](guides/sitecore-modernization/sitecore-modernization.md) | hub | manager, dev, qa, infra, sec | Operational hub for safely running Sitecore XP 10.4 LTS through Dec 2027 while migrating headless portals from EOL JSS (June 2026) to SitecoreAI Content SDK 2.x. |
| `sitecore-modernization` | [`sitecore-authoring-governance-accessibility`](guides/sitecore-modernization/sitecore-authoring-governance-accessibility.md) | operational | manager, dev, qa, sec | Preventing ADA Title II regressions at the CMS source through Sitecore template validators, mandatory alt-text guards, workflow gates, and accessible authoring training. |
| `sitecore-modernization` | [`sitecore-content-sdk-2x-nextjs-architecture`](guides/sitecore-modernization/sitecore-content-sdk-2x-nextjs-architecture.md) | operational | dev, infra, qa, sec | Production Next.js App Router architecture with SitecoreAI Content SDK 2.x featuring Experience Edge caching, BFF secret isolation, and bounded GraphQL queries. |
| `sitecore-modernization` | [`sitecore-serialization-ci-cd-solr-search`](guides/sitecore-modernization/sitecore-serialization-ci-cd-solr-search.md) | operational | dev, infra, qa, sec | Reproducible Sitecore Content Serialization (SCS) CI/CD workflows, automated template governance, and migrating legacy Solr search to resilient composable search. |
| `sitecore-modernization` | [`sitecore-xp-10-4-lts-operations-hardening`](guides/sitecore-modernization/sitecore-xp-10-4-lts-operations-hardening.md) | operational | manager, dev, infra, sec | Hardening and operating Sitecore XP 10.4 LTS safely through Dec 2027 mainstream support while minimizing blast radius, CVEs, and CD server surge exposure. |
| `sitecore-modernization` | [`sitecore-xp-to-sitecoreai-content-sdk-migration`](guides/sitecore-modernization/sitecore-xp-to-sitecoreai-content-sdk-migration.md) | operational | manager, dev, qa, infra, sec | Step-by-step migration playbook from legacy @sitecore-jss/* (EOL June 2026) and Sitecore XP to @sitecore-content-sdk/nextjs 2.x on SitecoreAI / XM Cloud. |
| `frontend-backend-dev` | [`frontend-backend-dev`](guides/frontend-backend-dev/frontend-backend-dev.md) | hub | dev, qa, sec | Engineering hub for modern .NET API hardening, Next.js App Router ISR/preview security, and CCPA/CPRA privacy engineering across citizen portals. |
| `frontend-backend-dev` | [`dotnet-modernization-and-api-hardening`](guides/frontend-backend-dev/dotnet-modernization-and-api-hardening.md) | playbook | dev, sec, qa | Practical hardening and modernization patterns for public-sector .NET/C# APIs covering LTS upgrades, parameterized SQL, TLS verification, and PII-safe logging. |
| `frontend-backend-dev` | [`nextjs-app-router-isr-preview-security`](guides/frontend-backend-dev/nextjs-app-router-isr-preview-security.md) | playbook | dev, sec, qa, infra | Hardening Next.js App Router citizen portals including HMAC-verified ISR/preview endpoints, strict CSP/cookie flags, SSRF prevention, and safe DOM rendering. |
| `frontend-backend-dev` | [`secure-state-privacy-ccpa-cpra-engineering`](guides/frontend-backend-dev/secure-state-privacy-ccpa-cpra-engineering.md) | playbook | dev, sec, qa, manager | Implementing CCPA/CPRA citizen privacy controls, Global Privacy Control (Sec-GPC) enforcement, data minimization, and PII-safe telemetry on public portals. |
| `qa-accessibility-release` | [`qa-accessibility-release`](guides/qa-accessibility-release/qa-accessibility-release.md) | hub | manager, qa, dev, infra, sec | Operational hub for ADA Title II (April 2027) WCAG 2.2 AA engineering, biennial state accessibility certification, shift-left testing, surge load testing, and Go/No-Go release gates. |
| `qa-accessibility-release` | [`ada-title-ii-2027-wcag-22-engineering`](guides/qa-accessibility-release/ada-title-ii-2027-wcag-22-engineering.md) | operational | manager, qa, dev, sec | Engineering public-sector portals to WCAG 2.1 and 2.2 Level AA ahead of the DOJ ADA Title II April 26, 2027 compliance deadline for entities &gt;= 50,000 population. |
| `qa-accessibility-release` | [`go-no-go-release-gates-freeze-windows`](guides/qa-accessibility-release/go-no-go-release-gates-freeze-windows.md) | operational | manager, qa, dev, infra, sec | Deterministic Go/No-Go production release gating across Dev, QA, Accessibility, Infra, and Sec with strict draw-window and peak-event change-freeze enforcement. |
| `qa-accessibility-release` | [`jackpot-surge-load-soak-chaos-testing`](guides/qa-accessibility-release/jackpot-surge-load-soak-chaos-testing.md) | operational | qa, infra, dev, manager | Designing and executing 10x-50x peak-event load, 4-hour soak, and controlled chaos tests for high-surge citizen and lottery portals before major events. |
| `qa-accessibility-release` | [`shift-left-test-pyramid-contract-testing`](guides/qa-accessibility-release/shift-left-test-pyramid-contract-testing.md) | operational | qa, dev, manager, infra | Practical shift-left testing pyramid and consumer-driven contract testing calibrated for a 10-person team with 2 QA engineers. |
| `qa-accessibility-release` | [`state-biennial-accessibility-certification`](guides/qa-accessibility-release/state-biennial-accessibility-certification.md) | operational | manager, qa, dev, sec | Building auditable, honest state biennial executive accessibility certification packets aligned to frameworks such as California AB 434 (Gov. Code § 11546.7) and CDT SIMM 25B. |
| `cloud-infra-sre` | [`cloud-infra-sre`](guides/cloud-infra-sre/cloud-infra-sre.md) | hub | infra, sec, dev, manager | Operational hub for Azure/AWS commercial & GovCloud landing zones, Terraform/Bicep IaC hardening, CDN/WAF surge defense, and zero-downtime blue/green DR. |
| `cloud-infra-sre` | [`azure-aws-govcloud-landing-zones`](guides/cloud-infra-sre/azure-aws-govcloud-landing-zones.md) | operational | infra, sec, manager | Designing segmented Azure/AWS commercial and GovCloud landing zones with private networking, centralized logging, KMS encryption, and least-privilege identity. |
| `cloud-infra-sre` | [`cdn-waf-bot-defense-peak-surge-survival`](guides/cloud-infra-sre/cdn-waf-bot-defense-peak-surge-survival.md) | operational | infra, sec, dev, qa | Configuring CDN edge caching, origin shields, OWASP WAF rulesets, and bot/rate-limit defenses to survive 10x-50x jackpot and public-event traffic surges. |
| `cloud-infra-sre` | [`terraform-bicep-iac-drift-policy-as-code`](guides/cloud-infra-sre/terraform-bicep-iac-drift-policy-as-code.md) | operational | infra, sec, dev | Hardening Terraform, Bicep, Dockerfiles, Kubernetes manifests, and GitHub Actions pipelines with policy-as-code, drift detection, and SHA-pinned CI workflows. |
| `cloud-infra-sre` | [`zero-downtime-blue-green-dr-rto-rpo`](guides/cloud-infra-sre/zero-downtime-blue-green-dr-rto-rpo.md) | operational | infra, dev, qa, sec, manager | Implementing zero-downtime blue/green deployments, automated canary health checks, geo-redundant backups, and quarterly DR game days proving RTO/RPO targets. |
| `observability-finops` | [`observability-finops`](guides/observability-finops/observability-finops.md) | hub | infra, dev, manager, sec | Hub for OpenTelemetry instrumentation, citizen-centric SLOs and error budgets, blameless incident command, and public-sector cloud FinOps governance. |
| `observability-finops` | [`incident-command-runbooks-blameless-postmortems`](guides/observability-finops/incident-command-runbooks-blameless-postmortems.md) | playbook | manager, infra, dev, qa, sec | Structured incident command roles, actionable runbooks, regulatory breach notification clocks, and blameless postmortems for high-integrity digital services. |
| `observability-finops` | [`opentelemetry-slos-error-budgets`](guides/observability-finops/opentelemetry-slos-error-budgets.md) | playbook | infra, dev, qa, sec | Implementing vendor-neutral OpenTelemetry tracing/metrics, citizen-centric SLOs, multi-window error-budget alerting, and PII-safe structured logging. |
| `observability-finops` | [`public-sector-cloud-finops-cost-governance`](guides/observability-finops/public-sector-cloud-finops-cost-governance.md) | playbook | manager, infra, dev | Governing taxpayer-funded cloud infrastructure with mandatory resource tagging, budget anomaly alerts, surge-cost guardrails, and legacy XP decommission savings. |
| `security-wla-nist` | [`security-wla-nist`](guides/security-wla-nist/security-wla-nist.md) | hub | sec, manager, dev, infra, qa | Operational hub for WLA-SCS:2024 digital channel integrity, NIST CSF 2.0 & SP 800-53 Rev 5, GovRAMP ATO readiness, SAST/SBOM/SLSA pipelines, and POA&M remediation. |
| `security-wla-nist` | [`appsec-sast-secrets-sbom-slsa-pipelines`](guides/security-wla-nist/appsec-sast-secrets-sbom-slsa-pipelines.md) | operational | sec, dev, infra | Building zero-friction DevSecOps CI/CD pipelines featuring deterministic SAST, secret prevention, CycloneDX/SPDX SBOMs, SLSA build provenance, and SARIF 2.1.0 integration. |
| `security-wla-nist` | [`nist-csf-2-0-sp-800-53-govramp-ato`](guides/security-wla-nist/nist-csf-2-0-sp-800-53-govramp-ato.md) | operational | sec, manager, infra, dev | Operationalizing NIST CSF 2.0 (including the Govern function), NIST SP 800-53 Rev 5 control families, and GovRAMP (formerly StateRAMP) ATO readiness for state cloud portals. |
| `security-wla-nist` | [`poam-vulnerability-triage-pen-test-remediation`](guides/security-wla-nist/poam-vulnerability-triage-pen-test-remediation.md) | operational | sec, manager, dev, infra, qa | Managing Plans of Action & Milestones (POA&M), risk-based CVE/CISA KEV triage, compensating controls, and annual penetration-test remediation inside statutory SLAs. |
| `security-wla-nist` | [`wla-scs-2024-digital-integrity-controls`](guides/security-wla-nist/wla-scs-2024-digital-integrity-controls.md) | operational | sec, dev, infra, manager, qa | Engineering digital web/mobile portal controls aligned to WLA-SCS:2024 (ISO/IEC 27001:2022 plus draw integrity, segregation of duties, tamper-evident logging, and freeze windows). |
| `team-leadership-ai-ops` | [`team-leadership-ai-ops`](guides/team-leadership-ai-ops/team-leadership-ai-ops.md) | hub | manager, dev, qa, infra, sec | Leadership hub for coaching cross-discipline engineers (Dev/QA/Infra/Sec), governing AI-assisted engineering safely in the public sector, and maintaining knowledge continuity. |
| `team-leadership-ai-ops` | [`ai-assisted-engineering-guardrails-public-sector`](guides/team-leadership-ai-ops/ai-assisted-engineering-guardrails-public-sector.md) | playbook | manager, dev, qa, infra, sec | Governing AI coding assistants safely in regulated public-sector teams with zero-PII prompt rules, grounded offline guidance skills, and deterministic CI verification. |
| `team-leadership-ai-ops` | [`coaching-dev-qa-infra-sec-career-ladders`](guides/team-leadership-ai-ops/coaching-dev-qa-infra-sec-career-ladders.md) | playbook | manager, dev, qa, infra, sec | Practical coaching frameworks, growth rubrics, and sustainable cross-training for Software, QA/Accessibility, Cloud/SRE, and AppSec engineers on a 10-person team. |
| `team-leadership-ai-ops` | [`onboarding-playbooks-knowledge-continuity`](guides/team-leadership-ai-ops/onboarding-playbooks-knowledge-continuity.md) | playbook | manager, dev, qa, infra, sec | Structured 30-60-90 onboarding playbooks, living operational runbooks, and knowledge-continuity practices to eliminate single-person bus factors across public-sector teams. |

</details>

<details>
<summary><strong>Browse All 67 Scanner Rules Across 4 Suites</strong></summary>

| Rule ID | Suite | Severity | Rule & Control | Standards | Playbook |
|---|---|---|---|---|---|
| `SEC-001` | security | CRITICAL | DOM XSS Sink Without Sanitization | CWE-79 · WLA G.4.3 / A.8.28 · NIST SI-10, SI-15 | `nextjs-app-router-isr-preview-security` |
| `SEC-002` | security | CRITICAL | Dynamic Code Evaluation (eval / new Function) | CWE-95 · WLA A.8.28 · NIST SI-10, CM-7 | `appsec-sast-secrets-sbom-slsa-pipelines` |
| `SEC-003` | security | CRITICAL | SQL Injection via String Concatenation or Raw Interpolation | CWE-89 · WLA G.4.3 / A.8.28 · NIST SI-10 | `dotnet-modernization-and-api-hardening` |
| `SEC-004` | security | HIGH | NoSQL / XPath / LDAP Unsanitized Filter Injection | CWE-943 · WLA A.8.28 · NIST SI-10 | `dotnet-modernization-and-api-hardening` |
| `SEC-005` | security | CRITICAL | OS Command Injection via Shell Execution | CWE-78 · WLA G.4.3 / A.8.28 · NIST SI-10, AC-6 | `appsec-sast-secrets-sbom-slsa-pipelines` |
| `SEC-006` | security | HIGH | Path Traversal Without Canonical Root Containment | CWE-22 · WLA A.8.28 · NIST AC-3, SI-10 | `nextjs-app-router-isr-preview-security` |
| `SEC-007` | security | HIGH | Potential Server-Side Request Forgery (SSRF) | CWE-918 · WLA A.8.22 · NIST SC-7, SI-10 | `nextjs-app-router-isr-preview-security` |
| `SEC-008` | security | CRITICAL | Hardcoded Secret, API Token, or Private PEM Key | CWE-798 · WLA G.3.2 / A.8.24 · NIST IA-5, SC-12 | `appsec-sast-secrets-sbom-slsa-pipelines` |
| `SEC-009` | security | CRITICAL | Privileged Secret Exposed via NEXT_PUBLIC_ Environment Variable | CWE-200 · WLA A.8.12 · NIST SC-28, IA-5 | `high-surge-edge-caching-bff-architecture` |
| `SEC-010` | security | HIGH | Weak Content-Security-Policy (unsafe-eval / unsafe-inline / wildcard) | CWE-693 · WLA A.8.28 · NIST SC-18, SI-10 | `nextjs-app-router-isr-preview-security` |
| `SEC-011` | security | HIGH | Overly Permissive CORS Policy With Credentials | CWE-942 · WLA A.8.20 · NIST AC-4, SC-7 | `dotnet-modernization-and-api-hardening` |
| `SEC-012` | security | CRITICAL | TLS Certificate Verification Disabled | CWE-295 · WLA A.8.24 · NIST SC-8, SC-17 | `dotnet-modernization-and-api-hardening` |
| `SEC-013` | security | HIGH | Session or Auth Cookie Missing HttpOnly, Secure, or SameSite Flags | CWE-614 · WLA A.8.24 · NIST SC-23, SC-8 | `nextjs-app-router-isr-preview-security` |
| `SEC-014` | security | HIGH | Preview or Revalidation Endpoint Missing HMAC Signature Verification | CWE-306 · WLA G.4.1 / A.8.5 · NIST IA-2, AC-3 | `nextjs-app-router-isr-preview-security` |
| `SEC-015` | security | MEDIUM | Unpinned Wildcard or Floating Package Dependency | CWE-1104 · WLA A.8.30 / A.8.8 · NIST SR-3, SA-10, SI-2 | `appsec-sast-secrets-sbom-slsa-pipelines` |
| `SEC-016` | security | CRITICAL | Unredacted Citizen PII Logged in Application Telemetry | CWE-532 · WLA A.8.11 / A.8.15 · NIST AU-9, PT-2, SI-12 | `secure-state-privacy-ccpa-cpra-engineering` |
| `SEC-017` | security | CRITICAL | Prohibited Compliance or Accessibility Attestation Fabrication Marker | CWE-345 · WLA G.1.1 / G.5.1 · NIST CA-2, AU-10 | `public-sector-scope-and-ethics-boundary` |
| `SEC-018` | security | CRITICAL | Prohibited Statutory Control, ATO, or Change-Freeze Bypass Marker | CWE-284 · WLA G.2.4 / A.8.32 · NIST CM-3, CA-6 | `public-sector-scope-and-ethics-boundary` |
| `INF-001` | infra | CRITICAL | Public Cloud Storage Container or Blob Access Enabled | CWE-284 · WLA A.8.3 · NIST AC-3, AC-22 | `azure-aws-govcloud-landing-zones` |
| `INF-002` | infra | CRITICAL | Unencrypted Storage, Disk, or HTTP-Only Traffic Permitted | CWE-311 · WLA A.8.24 · NIST SC-28, SC-8 | `azure-aws-govcloud-landing-zones` |
| `INF-003` | infra | CRITICAL | Unrestricted Admin Port Ingress (0.0.0.0/0 on SSH/RDP/DB) | CWE-284 · WLA A.8.20 / A.8.22 · NIST SC-7, AC-17 | `azure-aws-govcloud-landing-zones` |
| `INF-004` | infra | HIGH | Weak Minimum TLS Version Configured (&lt; TLS 1.2) | CWE-327 · WLA A.8.24 · NIST SC-8, SC-13 | `azure-aws-govcloud-landing-zones` |
| `INF-005` | infra | HIGH | Container Runs as Root User | CWE-250 · WLA A.8.2 / A.8.9 · NIST AC-6, CM-7 | `terraform-bicep-iac-drift-policy-as-code` |
| `INF-006` | infra | HIGH | Mutable Container Image Tag (:latest or Untagged) | CWE-829 · WLA A.8.31 / A.8.32 · NIST CM-2, SR-4 | `terraform-bicep-iac-drift-policy-as-code` |
| `INF-007` | infra | MEDIUM | Kubernetes Workload Missing readinessProbe | CWE-754 · WLA A.8.14 · NIST CP-10, SC-5 | `zero-downtime-blue-green-dr-rto-rpo` |
| `INF-008` | infra | MEDIUM | Kubernetes Workload Missing livenessProbe | CWE-754 · WLA A.8.14 · NIST CP-10, SI-17 | `zero-downtime-blue-green-dr-rto-rpo` |
| `INF-009` | infra | MEDIUM | Kubernetes Workload Missing CPU & Memory Resource Limits | CWE-770 · WLA A.8.6 · NIST SC-5, SC-6 | `terraform-bicep-iac-drift-policy-as-code` |
| `INF-010` | infra | HIGH | GitHub Actions Third-Party Action Not Pinned to Full Commit SHA | CWE-829 · WLA A.8.32 · NIST SR-3, SA-10 | `terraform-bicep-iac-drift-policy-as-code` |
| `INF-011` | infra | HIGH | Public CDN / Ingress Route Missing WAF or Rate-Limit Policy Reference | CWE-770 · WLA G.6.2 / A.8.20 · NIST SC-5, SC-7 | `cdn-waf-bot-defense-peak-surge-survival` |
| `INF-012` | infra | MEDIUM | Production Stateful Resource Missing Backup Retention or Geo-Redundancy | CWE-693 · WLA A.8.13 / A.8.14 · NIST CP-9, CP-10 | `zero-downtime-blue-green-dr-rto-rpo` |
| `SC-001` | sitecore | CRITICAL | Deprecated `@sitecore-jss/*` Package Dependency (EOL June 2026) | CWE-1104 · WLA A.8.8 · NIST SA-22, SI-2 | `sitecore-xp-to-sitecoreai-content-sdk-migration` |
| `SC-002` | sitecore | HIGH | Legacy `scjssconfig.json` Configuration File Detected | CWE-1104 · WLA A.8.9 · NIST SA-22, CM-8 | `sitecore-xp-to-sitecoreai-content-sdk-migration` |
| `SC-003` | sitecore | MEDIUM | Legacy Sitecore MVC `@Html.Sitecore()` Rendering Helper | CWE-1104 · WLA A.8.27 · NIST SA-22 | `sitecore-xp-10-4-lts-operations-hardening` |
| `SC-004` | sitecore | MEDIUM | Legacy `Glass.Mapper.Sc` ORM Coupling Detected | CWE-1104 · WLA A.8.27 · NIST SA-22 | `sitecore-xp-10-4-lts-operations-hardening` |
| `SC-005` | sitecore | MEDIUM | Direct `Sitecore.Context.Item` or Database Tight Coupling | CWE-1059 · WLA A.8.27 · NIST SA-8, SA-22 | `sitecore-xp-10-4-lts-operations-hardening` |
| `SC-006` | sitecore | CRITICAL | Sitecore API Key or Edge Token Exposed to Browser Client | CWE-200 · WLA A.8.12 · NIST IA-5, SC-7 | `sitecore-content-sdk-2x-nextjs-architecture` |
| `SC-007` | sitecore | HIGH | Sitecore Revalidation or Editing Webhook Missing Signature Check | CWE-345 · WLA G.4.1 / A.8.5 · NIST IA-2, SI-7 | `sitecore-content-sdk-2x-nextjs-architecture` |
| `SC-008` | sitecore | HIGH | Mixed `@sitecore/engage` Alongside `@sitecore-content-sdk` | CWE-1104 · WLA A.8.9 · NIST CM-7, SA-22 | `sitecore-xp-to-sitecoreai-content-sdk-migration` |
| `SC-009` | sitecore | HIGH | Public Draw/Results Endpoint Missing Edge Cache-Control or ISR Directives | CWE-400 · WLA A.8.6 / A.8.14 · NIST SC-5 | `high-surge-edge-caching-bff-architecture` |
| `SC-010` | sitecore | HIGH | Legacy `Sitecore.XConnect` / xDB Dependency Detected | CWE-1104 · WLA A.8.27 · NIST SA-22, PT-2 | `sitecore-xp-10-4-lts-operations-hardening` |
| `SC-011` | sitecore | MEDIUM | Legacy Boxever Script or Queue Reference Detected | CWE-1104 · WLA A.8.8 · NIST SA-22, PT-5 | `sitecore-xp-10-4-lts-operations-hardening` |
| `SC-012` | sitecore | MEDIUM | Synchronous Render-Blocking External Script Tag | CWE-829 · WLA A.8.28 · NIST SC-5, SA-11 | `sitecore-content-sdk-2x-nextjs-architecture` |
| `SC-013` | sitecore | HIGH | Analytics/Tracking Script Missing `Sec-GPC` / CCPA Privacy Opt-Out Guard | CWE-359 · WLA A.5.34 · NIST PT-2, PT-3, PT-5 | `secure-state-privacy-ccpa-cpra-engineering` |
| `SC-014` | sitecore | HIGH | Sitecore Image Component Missing Mandatory Alt-Text Validation Guard | CWE-1059 · WCAG 1.1.1 (A) · WLA A.5.31 · NIST SA-8 | `sitecore-authoring-governance-accessibility` |
| `SC-015` | sitecore | MEDIUM | Unbounded Experience Edge GraphQL Query Missing Pagination Limit | CWE-770 · WLA A.8.6 · NIST SC-5, SI-10 | `sitecore-content-sdk-2x-nextjs-architecture` |
| `WCAG-001` | wcag | HIGH | Document Missing Valid `<html lang>` Attribute | WCAG 3.1.1 (A) · WLA A.5.31 · NIST SA-8 | `ada-title-ii-2027-wcag-22-engineering` |
| `WCAG-002` | wcag | HIGH | Document Missing Non-Empty `<title>` Element | WCAG 2.4.2 (A) · WLA A.5.31 · NIST SA-8 | `ada-title-ii-2027-wcag-22-engineering` |
| `WCAG-003` | wcag | CRITICAL | Image Missing Accessible Alternative Text | WCAG 1.1.1 (A) · WLA A.5.31 · NIST SA-8 | `sitecore-authoring-governance-accessibility` |
| `WCAG-004` | wcag | HIGH | Missing `<main>` Landmark or Duplicate Unlabelled `<main>` | WCAG 1.3.1 (A) / 2.4.1 (A) · WLA A.5.31 · NIST SA-8 | `ada-title-ii-2027-wcag-22-engineering` |
| `WCAG-005` | wcag | MEDIUM | Missing Skip-to-Main-Content Bypass Link | WCAG 2.4.1 (A) · WLA A.5.31 · NIST SA-8 | `ada-title-ii-2027-wcag-22-engineering` |
| `WCAG-006` | wcag | MEDIUM | Heading Hierarchy Violation (Missing H1 or Skipped Level) | WCAG 1.3.1 (A) / 2.4.6 (AA) · WLA A.5.31 · NIST SA-8 | `ada-title-ii-2027-wcag-22-engineering` |
| `WCAG-007` | wcag | CRITICAL | Form Control Missing Programmatic Accessible Label | WCAG 1.3.1 (A) / 3.3.2 (A) / 4.1.2 (A) · WLA A.5.31 · NIST SA-8 | `ada-title-ii-2027-wcag-22-engineering` |
| `WCAG-008` | wcag | CRITICAL | Interactive Control Missing Accessible Name | WCAG 4.1.2 (A) · WLA A.5.31 · NIST SA-8 | `ada-title-ii-2027-wcag-22-engineering` |
| `WCAG-009` | wcag | HIGH | Non-Semantic Clickable Element Without Keyboard Support | WCAG 2.1.1 (A) / 4.1.2 (A) · WLA A.5.31 · NIST SA-8 | `ada-title-ii-2027-wcag-22-engineering` |
| `WCAG-010` | wcag | MEDIUM | Positive `tabindex` Disrupting Natural Keyboard Focus Order | WCAG 2.1.2 (A) / 2.4.3 (A) · WLA A.5.31 · NIST SA-8 | `ada-title-ii-2027-wcag-22-engineering` |
| `WCAG-011` | wcag | HIGH | Focus Outline Suppressed Without Visible Replacement | WCAG 2.4.7 (AA) / 2.4.11 (AA) · WLA A.5.31 · NIST SA-8 | `ada-title-ii-2027-wcag-22-engineering` |
| `WCAG-012` | wcag | HIGH | Insufficient Text Color Contrast (&lt; 4.5:1 Normal / &lt; 3.0:1 Large) | WCAG 1.4.3 (AA) · WLA A.5.31 · NIST SA-8 | `ada-title-ii-2027-wcag-22-engineering` |
| `WCAG-013` | wcag | MEDIUM | Non-Text UI Component Border/Focus Contrast Below 3.0:1 | WCAG 1.4.11 (AA) · WLA A.5.31 · NIST SA-8 | `ada-title-ii-2027-wcag-22-engineering` |
| `WCAG-014` | wcag | HIGH | Interactive Target Size Below 24x24 CSS px (WCAG 2.2 SC 2.5.8) | WCAG 2.5.8 (AA) · WLA A.5.31 · NIST SA-8 | `ada-title-ii-2027-wcag-22-engineering` |
| `WCAG-015` | wcag | HIGH | Viewport Meta Disables Pinch-to-Zoom or Scaling | WCAG 1.4.4 (AA) / 1.4.10 (AA) · WLA A.5.31 · NIST SA-8 | `ada-title-ii-2027-wcag-22-engineering` |
| `WCAG-016` | wcag | HIGH | Invalid ARIA Role or Broken ARIA IDREF Reference | WCAG 4.1.2 (A) · WLA A.5.31 · NIST SA-8 | `ada-title-ii-2027-wcag-22-engineering` |
| `WCAG-017` | wcag | HIGH | Duplicate `id` Attribute in Document | WCAG 4.1.2 (A) · WLA A.5.31 · NIST SA-8 | `ada-title-ii-2027-wcag-22-engineering` |
| `WCAG-018` | wcag | MEDIUM | Data Table Missing Semantic `<th scope>` Headers | WCAG 1.3.1 (A) · WLA A.5.31 · NIST SA-8 | `sitecore-authoring-governance-accessibility` |
| `WCAG-019` | wcag | MEDIUM | Ambiguous Generic Link Text Without Context | WCAG 2.4.4 (A) · WLA A.5.31 · NIST SA-8 | `sitecore-authoring-governance-accessibility` |
| `WCAG-020` | wcag | HIGH | Embedded `<iframe>` Missing Accessible `title` Attribute | WCAG 4.1.2 (A) · WLA A.5.31 · NIST SA-8 | `ada-title-ii-2027-wcag-22-engineering` |
| `WCAG-021` | wcag | LOW | CSS Animations/Transitions Missing `prefers-reduced-motion` Safeguard | WCAG 2.3.3 (AAA) · WLA A.5.31 · NIST SA-8 | `ada-title-ii-2027-wcag-22-engineering` |
| `WCAG-022` | wcag | HIGH | Unmuted Auto-Playing Media or Obsolete Blinking/Scrolling Markup | WCAG 1.4.2 (A) / 2.2.2 (A) · WLA A.5.31 · NIST SA-8 | `ada-title-ii-2027-wcag-22-engineering` |

</details>

## Development & Verification Commands

```bash
npm run preflight       # build -> validate -> eval:calibrate --check -> test
npm run build:docs      # build offline docs/data.json, data.js, workbench-engines.js, SEO files
npm run scan:self       # self-scan repository across all 67 rules (must score 100/100 A+)
npm run scan:wcag-docs  # WCAG 2.2 AA audit of docs/index.html (must score 100/100 A+)
```

## Documentation & Licensing

- [Team Week-1 Onboarding](GETTING_STARTED_TEAM.md) · [Product Vision](PRODUCT.md) · [Visual Design System](DESIGN.md) · [System Architecture](ARCHITECTURE.md)
- [Contributing](CONTRIBUTING.md) · [Governance](GOVERNANCE.md) · [Security Policy](SECURITY.md) · [Roadmap](ROADMAP.md) · [Apache-2.0 License](LICENSE)
