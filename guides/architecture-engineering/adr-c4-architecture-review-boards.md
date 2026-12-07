---
name: adr-c4-architecture-review-boards
description: Lightweight Architecture Decision Records (ADRs), C4 diagrams, and cross-discipline Architecture Review Boards tailored for 10-person regulated teams.
category: architecture-engineering
guide-type: architecture
roles: [manager, dev, infra, qa, sec]
standards: [NIST SP 800-53 SA-8/CM-3, WLA-SCS:2024, ISO 42010]
systems: [Git, Markdown, Mermaid, modern-gov CLI]
experimentalGuide: false
last-verified: 2026-04-01
---

# ADRs, C4 Diagrams & Lightweight Architecture Review Boards

## When to Use

Use this practice before introducing a new cloud service, changing authentication/session flows, selecting a Sitecore migration wave pattern, altering caching boundaries, or adopting a new third-party library or SaaS component.

## Recommended Operating Model & Implementation

1. **Author ADRs Directly in Git Alongside Code:** Generate a standardized ADR using `modern-gov scaffold adr` or `templates/adr.md` stored under `docs/adr/ADR-NNNN-short-title.md`. Keep each ADR concise (1–2 pages): Context, Decision Drivers (surge, compliance, 10-person TCO), Considered Options, Decision Outcome, Consequences, and Rollback Plan.
2. **Maintain Living C4 Diagrams (Context & Container Levels):** Render C4 Level 1 (System Context: citizens, external agency feeds, SaaS CMS, GovCloud APIs) and Level 2 (Containers: CDN/WAF, Next.js BFF, Experience Edge, .NET APIs, immutable audit store) as versioned Mermaid/text diagrams right in the repo — directly reusable in GovRAMP/ATO System Security Plans (SSPs).
3. **Run a 45-Minute Weekly Architecture Review Board (ARB):** Avoid bureaucratic ivory-tower boards. On a 10-person team, ARB consists of the Engineering Manager, Lead Dev/Architect, Infra Lead, QA Lead, and Sec Lead reviewing 1–2 PR-submitted ADRs per week with a strict 5-business-day SLA.
4. **Never Mutate Accepted ADRs Silently:** When realities change, create a new ADR marking the prior record `Superseded by ADR-XXXX` to preserve an auditable engineering decision history for state oversight and WLA-SCS:2024 auditors.

## Anti-Patterns & Audit Findings

- **Ivory-Tower Diagrams Out of Sync with Production:** Storing static Visio diagrams on an internal share drive that contradict actual Terraform deployments causes immediate findings during ATO and pen-test scoping.
- **Skipping Rollback & Operational Cost Sections:** Approving architectures that look clean on whiteboards but double SRE on-call toil or lack draw-freeze-safe rollback paths.
- **Using ARB to Micro-Manage Minor Code Style:** Reserve ADRs for structurally significant, hard-to-reverse choices; handle local code style via linters and PR reviews.

## Cross-Functional Team & Stakeholder Alignment

Engineering Manager ensures ARB reviews never become a delivery bottleneck (5-day PR SLA) and surfaces high-cost or policy-impacting ADRs to the Agency Enterprise Architect and CIO office early. Sec uses ADRs to trigger lightweight threat modeling upfront; QA validates testability and accessibility constraints before a line of production code ships.

## Verification & Readiness Checklist

- [ ] Repository contains `docs/adr/` with numbered immutable ADRs covering core platform decisions.
- [ ] C4 Level 1 & Level 2 diagrams explicitly mark trust boundaries, PII flows, and authorization perimeters.
- [ ] All four disciplines (Dev, QA, Infra, Sec) plus Manager review sign-offs recorded on accepted ADRs.
- [ ] Superseded ADRs retain full history with clear forward links.
