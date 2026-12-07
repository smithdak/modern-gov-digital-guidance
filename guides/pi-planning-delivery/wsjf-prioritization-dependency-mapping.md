---
name: wsjf-prioritization-dependency-mapping
description: Weighted Shortest Job First (WSJF) backlog scoring calibrated for statutory deadlines, modernization EOL dates, and cross-agency dependency boards.
category: pi-planning-delivery
guide-type: operational
roles: [manager, dev, qa, infra, sec]
standards: [SAFe 6.0, ADA Title II, WLA-SCS:2024]
systems: [modern-gov CLI, Program Board]
experimentalGuide: false
last-verified: 2026-04-01
---

# WSJF Prioritization & Cross-Agency Dependency Mapping

## When to Use

Use this playbook during pre-PI backlog refinement and quarterly steering committee prioritization whenever competing citizen features, Sitecore modernization waves, ADA Title II remediation, cloud upgrades, and security POA&M items exceed available team capacity.

## Recommended Operating Model & Implementation

1. **Score Cost of Delay Using Public-Sector Anchors:** Compute `WSJF = (Business Value + Time Criticality + Risk Reduction/Opportunity Enablement) / Job Size` using modified Fibonacci values (`1, 2, 3, 5, 8, 13, 20`):
   - **Business Value:** Direct citizen service reach, draw/event reliability, or operational labor saved.
   - **Time Criticality:** Anchored to immovable statutory or vendor EOL dates (score `20` for <6 months to Sitecore JSS EOL June 2026, ADA Title II April 26, 2027, or mandatory audit closure).
   - **Risk Reduction:** Score `13–20` for eliminating Critical/High CVEs, WLA-SCS:2024 audit gaps, single-point-of-failure surge risks, or Sitecore XP 10.4 LTS EOL exposure.
   - **Job Size:** Combined relative cross-discipline effort across Dev, QA, Infra, and Sec.
2. **Slice Large Initiatives to Improve Economic Flow:** Any feature sized at `13` or `20` must be decomposed into vertical Strangler-Fig slices (`3–5` job size) so high-priority compliance and surge protections reach production inside a single PI. See {{ GUIDE_REF('strangler-fig-legacy-portal-modernization') }}.
3. **Map Hard Dependencies Visually & Chronologically:** Record every upstream/downstream dependency (agency network firewall tickets, vendor API sandboxes, GovRAMP ATO reviews, content authoring freezes) with an explicit `Needed By Sprint` and fallback stub strategy.
4. **Automate Ranking Parity:** Run `modern-gov pi-plan` to verify backlog ordering matches objective WSJF ratios rather than loudest-voice lobbying.

## Anti-Patterns & Audit Findings

- **Inflating Every Item to "20":** Scoring all stakeholder favorites at maximum Time Criticality collapses WSJF discrimination; enforce relative anchoring where at least one backlog item sits at `1` or `2` per column.
- **Unmapped External Agency Dependencies:** Assuming an external firewall rule, DNS delegation, or vendor sandbox will appear on demand without a Sprint 1 lead-time buffer routinely stalls Sprint 4–5 integration.
- **Omitting Compliance Enablers from WSJF:** Treating accessibility and security work as "overhead" instead of scoring their Risk Reduction and Time Criticality starves statutory obligations until emergency crunch time.

## Cross-Functional Team & Stakeholder Alignment

### Engineering Manager & Stakeholder Responsibilities

The Engineering Manager facilitates joint WSJF scoring workshops with agency product owners, business analysts, and security officers so priorities are transparent and mathematically defensible. When executive requests arrive mid-quarter, the manager scores them on the exact same WSJF rubric and presents concrete trade-offs to the steering committee per {{ GUIDE_REF('executive-status-steering-committee-briefs') }}.

### Dev, QA, Infra & Sec Ownership Split

Dev and Infra provide honest relative Job Size estimates incorporating integration complexity and migration testing; QA highlights hidden accessibility and load-test sizing multipliers; Sec validates Risk Reduction scores against active POA&M SLAs and WLA-SCS:2024/GovRAMP audit exposure so technical debt and security enablers compete fairly alongside business features.

### Stage Handoffs, Gates & Escalation Paths

WSJF scoring locks one week before PI Planning. Any dependency crossing external agency teams or third-party vendors requires written acknowledgment of the target delivery sprint during PI Planning; unacknowledged dependencies automatically trigger a ROAM `Owned` risk item with a 10-business-day executive escalation timer.

### Concrete Deliverables & Audit Artifacts

Deliverables include the scored WSJF backlog CSV (preserving all four component columns for audit traceability), the dependency matrix mapping feature IDs to sprint milestones, and documented scope trade-off notes ratified by the agency product owner and steering committee.

## Verification & Readiness Checklist

- [ ] Every candidate PI feature scored on modified Fibonacci (`1, 2, 3, 5, 8, 13, 20`) across all four WSJF columns.
- [ ] All statutory deadlines (JSS EOL 2026, ADA Title II 2027, XP 10.4 LTS 2027) reflected in Time Criticality.
- [ ] Every feature with `Job Size >= 13` sliced into incremental deliverables or formally justified.
- [ ] All external vendor/agency dependencies assigned a target sprint, named owner, and mock/stub contingency.
