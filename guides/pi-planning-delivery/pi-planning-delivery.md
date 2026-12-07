---
name: pi-planning-delivery
description: Operating hub for quarterly SAFe/Agile Program Increment planning across a 10-person cross-discipline regulated public-sector digital team.
category: pi-planning-delivery
guide-type: hub
roles: [manager, dev, qa, infra, sec]
standards: [SAFe 6.0, NIST CSF 2.0, WLA-SCS:2024, ADA Title II]
systems: [Sitecore XP 10.4, SitecoreAI Content SDK 2.x, Azure, AWS, GitHub Actions]
experimentalGuide: false
last-verified: 2026-04-01
---

# Quarterly SAFe & Agile PI Planning for Regulated Digital Teams

## When to Use

Use this operating hub at the start of every 12-week Program Increment (five 2-week delivery sprints plus one protected 2-week Innovation & Planning sprint) for a 10-person cross-functional team (typically 5 Dev, 2 QA, 2 Infra/SRE, 1 AppSec) running high-surge citizen portals, state lottery/gaming web platforms, or public-benefit portals. This guide anchors quarterly commitments to fixed statutory deadlines, draw/event change freezes, and realistic cross-discipline capacity.

## Recommended Operating Model & Implementation

1. **Anchor PI Cadence to External Freeze & Regulatory Windows:** Map every statutory deadline (DOJ ADA Title II April 26, 2027, Sitecore JSS EOL June 2026, XP 10.4 LTS December 2027, state biennial accessibility certification, WLA-SCS:2024 surveillance audits) and scheduled high-surge draw or public-enrollment blackout dates onto the PI calendar before estimating features.
2. **Enforce Four-Discipline Capacity Guardrails:** Never plan against a single blended velocity pool. Compute separate capacity pools for Dev, QA, Infra, and Sec after deducting PTO and Keep-the-Lights-On (KTLO) reserves (`20%` Dev, `15%` QA, `30%` Infra, `35%` Sec). Use {{ GUIDE_REF('ten-person-cross-discipline-capacity') }} and run `modern-gov pi-plan <csv>` to detect late-sprint bottlenecks exceeding `85%` utilization.
3. **Prioritize with Regulatory-Weighted WSJF:** Rank modernization, compliance, and feature requests using modified Fibonacci WSJF (`(Business Value + Time Criticality + Risk Reduction) / Job Size`) as defined in {{ GUIDE_REF('wsjf-prioritization-dependency-mapping') }}.
4. **Protect the IP Sprint & Govern ROAM Risks:** Keep Sprint 6 (`IP Sprint`) at `0%` committed feature load so the team runs accessibility certification checks, DR game days, dependency upgrades, and PI readiness prep. Track cross-agency risks on a living ROAM board per {{ GUIDE_REF('roam-risk-board-ip-sprint-discipline') }}.
5. **Measure Delivery Flow Without Gaming:** Track DORA metrics alongside SPACE developer satisfaction and error budgets via {{ GUIDE_REF('dora-space-metrics-flow-health') }}.

## Anti-Patterns & Audit Findings

- **Blended Velocity Masking Specialist Bottlenecks:** Treating 10 engineers as interchangeable points hides an overloaded single AppSec engineer or two QA engineers slammed in Sprint 5 before release sign-off.
- **Stuffing Carryover into the IP Sprint:** Consuming Sprint 6 with unfinished feature code destroys inspection, accessibility verification, load testing, and next-PI refinement, compounding technical debt across quarters.
- **Silent Scope Creep During Freeze Windows:** Accepting informal executive requests mid-PI without formal change control violates WLA-SCS:2024 change management controls and threatens draw-night stability.

## Cross-Functional Team & Stakeholder Alignment

### Engineering Manager & Stakeholder Responsibilities

The Senior Software Development Manager chairs PI preparation two weeks ahead of the planning event, facilitates WSJF alignment with agency product owners and executive sponsors, defends KTLO and IP sprint reserves, and publishes the signed PI Objectives Brief alongside executive trade-off decisions so agency leadership understands exact scope boundaries and compliance dates before execution begins.

### Dev, QA, Infra & Sec Ownership Split

Dev leads break down Sitecore modernization, API, and frontend features into independently deployable vertical slices; QA estimates automated regression, manual WCAG 2.2 AA assistive-technology checks, and surge load testing per feature; Infra sizes IaC changes, WAF/CDN caching, and DR exercises; Sec sizes threat models, SAST/SBOM reviews, and POA&M remediation upfront during Sprint 1–4 rather than deferring review to Sprint 5.

### Stage Handoffs, Gates & Escalation Paths

Backlog readiness closes five business days prior to PI Planning; any feature lacking clear acceptance criteria, security boundary notes, or accessibility scope is rejected back to refinement. Mid-PI scope additions require a documented trade-off removing equal capacity from the constrained discipline, escalating to the steering committee whenever a statutory deadline or draw-freeze window is threatened.

### Concrete Deliverables & Audit Artifacts

Every completed PI Planning cycle produces four version-controlled artifacts: the committed PI Objectives & Capacity Plan (`templates/pi-plan-objectives.md`), the discipline-level utilization report generated by `modern-gov pi-plan`, the ROAM Risk Register (`templates/roam-risk-register.md`) with named owners and sprint targets, and the Fist-of-Five confidence vote summary archived for steering committee governance.

## Verification & Readiness Checklist

- [ ] Calendar includes all draw/event change-freeze windows and 2026–2028 regulatory deadlines.
- [ ] `modern-gov pi-plan` confirms zero disciplines exceed `85%` planned utilization in Sprints 1–5.
- [ ] IP Sprint (Sprint 6) has `0%` committed feature delivery points.
- [ ] Every external dependency has an owner, agreed delivery sprint, and ROAM classification.
- [ ] Executive sponsor signed off on committed vs. uncommitted PI objectives and trade-offs.
