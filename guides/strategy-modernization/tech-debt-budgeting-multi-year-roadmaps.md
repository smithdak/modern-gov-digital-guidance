---
name: tech-debt-budgeting-multi-year-roadmaps
description: Sustaining predictable delivery on a 10-person public-sector team by ring-fencing technical debt budgets and linking retirement work to risk and compliance outcomes.
category: strategy-modernization
guide-type: playbook
roles: [manager, dev, qa, infra, sec]
standards: [SAFe 6.0, NIST CSF 2.0, DORA]
systems: [Backlog, ADR Register, CI/CD]
experimentalGuide: false
last-verified: 2026-04-01
---

# Tech-Debt Budgeting & Multi-Year Engineering Roadmaps

## When to Use

Use this guide when negotiating quarterly Program Increment allocations with agency product owners and executive sponsors so technical debt, SDK upgrades (e.g., Sitecore JSS EOL, .NET LTS bumps), accessibility refactoring, and IaC hardening never starve into emergency outages.

## Recommended Operating Model & Implementation

1. **Establish a Fixed Capacity Allocation Model (60 / 25 / 15):**
   - **60% Citizen & Business Value:** New portal capabilities, agency initiatives, and revenue/service enhancements.
   - **25% Modernization, Tech Debt & Architecture Enablers:** Sitecore XP-to-SitecoreAI waves, Glass.Mapper/xConnect removal, WCAG component refactoring, test automation, and pipeline speedups.
   - **15% Compliance, Security & Reliability Hardening:** POA&M remediation, SBOM upgrades, surge caching, DR drills, and FinOps optimization (on top of baseline KTLO reserves modeled in {{ GUIDE_REF('ten-person-cross-discipline-capacity') }}).
2. **Quantify Debt in Business & Audit Risk Currency:** Never ask executives for "refactoring sprints." Frame every tech-debt enabler by its concrete consequence: *unsupported runtime CVE exposure*, *deployment lead-time drag*, *annual Sitecore XP hosting cost*, or *ADA Title II April 2027 certification blocker*.
3. **Maintain a Ranked Debt Register Tied to Scanners:** Seed the debt backlog directly from `modern-gov scan --suite all` findings (`SC-001`..`SC-015`, `INF-001`..`INF-012`, `SEC-001`..`SEC-018`) and `modernization-score` outputs so progress is measurable quarter over quarter.
4. **Prevent Net-New Debt via Definition of Done:** Every new PR must pass all 67 scanner checks, WCAG 2.2 AA automated verification, and IaC policy checks so legacy patterns cannot re-enter the codebase.

## Anti-Patterns & Audit Findings

- **"We'll Clean It Up After Launch" Syndrome:** Deferring debt indefinitely turns minor SDK upgrades into emergency multi-quarter rewrites right before vendor EOL cliffs.
- **Invisible Heroics:** Fixing brittle infrastructure manually during weekends without recording debt items hides true operational cost from leadership and causes team attrition.
- **Unbounded Gold-Plating:** Refactoring stable, low-change legacy modules scheduled for Wave 4 decommission wastes capacity needed on high-churn citizen workflows.

## Cross-Functional Team & Stakeholder Alignment

Engineering Manager secures explicit executive agreement on the 60/25/15 quarterly capacity envelope before PI Planning so Dev, QA, Infra, and Sec never fight ad-hoc battles to fund enablers. Discipline leads nominate top-ROI debt items scored via WSJF ({{ GUIDE_REF('wsjf-prioritization-dependency-mapping') }}) and demonstrate tangible DORA lead-time and cloud-cost improvements during quarterly steering briefs.

## Verification & Readiness Checklist

- [ ] Quarterly PI capacity allocation reserves explicit percentages for enablers and compliance hardening.
- [ ] Every funded tech-debt item states a measurable risk, cost, or velocity outcome.
- [ ] Automated CI/CD Definition of Done blocks re-introduction of deprecated JSS, MVC, or insecure IaC patterns.
- [ ] Multi-year roadmap reviewed and refreshed every two PIs alongside vendor LTS schedules.
