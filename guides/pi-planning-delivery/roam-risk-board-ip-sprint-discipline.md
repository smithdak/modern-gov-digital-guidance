---
name: roam-risk-board-ip-sprint-discipline
description: Operating discipline for ROAM risk management and protecting the SAFe Innovation & Planning (IP) sprint in regulated public-sector delivery.
category: pi-planning-delivery
guide-type: operational
roles: [manager, dev, qa, infra, sec]
standards: [SAFe 6.0, NIST CSF 2.0, WLA-SCS:2024]
systems: [modern-gov CLI, ROAM Risk Register]
experimentalGuide: false
last-verified: 2026-04-01
---

# ROAM Risk Boards & Innovation and Planning (IP) Sprint Discipline

## When to Use

Use this guide at the close of every PI Planning event and during weekly risk reviews to ensure technical, regulatory, vendor, and capacity risks are actively burned down — and to protect the final 2-week Innovation & Planning (IP) sprint from being hijacked by feature spillover.

## Recommended Operating Model & Implementation

1. **Classify Every Program Risk via ROAM:**
   - **Resolved (R):** Eliminated during planning through architectural simplification or rescoping.
   - **Owned (O):** Assigned to a named role owner with a concrete mitigation action and target verification sprint.
   - **Accepted (A):** Outside team control (e.g., statutory policy date or external carrier outage); contingency plan documented and acknowledged by the executive sponsor.
   - **Mitigated (M):** Reduced in likelihood or impact through active engineering controls (feature flags, canary traffic, WAF surge rules, mock endpoints).
2. **Enforce Zero-Feature Load in the IP Sprint (Sprint 6):** Reserve the 2-week IP Sprint exclusively for:
   - End-to-end ADA Title II / WCAG 2.2 AA certification audits and assistive-technology testing ({{ GUIDE_REF('state-biennial-accessibility-certification') }}).
   - Disaster Recovery failover game days and 25x–50x surge load rehearsals ({{ GUIDE_REF('zero-downtime-blue-green-dr-rto-rpo') }}).
   - Security patching, SBOM hygiene, dependency upgrades, and architectural spikes/ADRs.
   - Inspect & Adapt (I&A) problem-solving workshop and next-PI backlog preparation.
3. **Link Automated Bottleneck Detection to ROAM:** Every capacity alert flagged by `modern-gov pi-plan` (e.g., QA `>85%` in Sprint 5 or Sec `>85%` in Sprint 4) automatically populates an `Owned` risk on `templates/roam-risk-register.md`.

## Anti-Patterns & Audit Findings

- **ROAM Theater ("Write Once, Never Revisit"):** Recording risks on sticky notes during PI Planning and never reviewing them weekly lets silent `Owned` risks explode into Sprint 5 production incidents.
- **Using the IP Sprint as Sprint 5 Overflow:** Routinely sliding unfinished business stories into Sprint 6 removes the only reliable safety buffer for DR testing, accessibility evidence packaging, and team recovery — driving burnout and audit findings.
- **Accepting Security/Compliance Risks Without Authority:** Engineering teams cannot unilaterally mark a WLA-SCS:2024 or NIST 800-53 High finding as "Accepted"; formal risk acceptance requires the Agency Authorizing Official / CISO per {{ GUIDE_REF('public-sector-scope-and-ethics-boundary') }}.

## Cross-Functional Team & Stakeholder Alignment

### Engineering Manager & Stakeholder Responsibilities

The Engineering Manager facilitates weekly 15-minute ROAM risk reviews with discipline leads, tracks mitigation burn-down in bi-weekly executive steering briefs, and rigorously defends IP Sprint protection against stakeholder pressure to squeeze one more business feature into the quarter. Formal risk acceptance on regulatory items is routed exclusively to the executive sponsor and Information Security Officer.

### Dev, QA, Infra & Sec Ownership Split

Dev owns technical spikes, debt retirement, and dependency hygiene during IP Sprint; QA executes holistic accessibility certification passes and regression hardening; Infra runs blue/green DR drills and cloud FinOps right-sizing; Sec conducts POA&M verification, threat-model refreshes, and pen-test re-validation across the integrated PI increment.

### Stage Handoffs, Gates & Escalation Paths

Any `High` impact risk remaining `Owned` with no verifiable progress by Sprint 3 triggers mandatory escalation to the steering committee with concrete scope or timeline options. Any request to schedule feature delivery inside Sprint 6 requires written executive acknowledgment of which IP compliance or DR activity is being explicitly deferred.

### Concrete Deliverables & Audit Artifacts

Maintained artifacts include the versioned ROAM Risk Register (`templates/roam-risk-register.md`), weekly risk burn-down snapshots, IP Sprint schedule showing allocated compliance/DR/spike workstreams, and Inspect & Adapt corrective actions linked directly into the next PI's backlog.

## Verification & Readiness Checklist

- [ ] Every risk identified in PI Planning has a valid ROAM status, owner role, and concrete mitigation/contingency.
- [ ] Zero statutory/security compliance violations are marked `Accepted` without Authorizing Official sign-off.
- [ ] Sprint 6 (IP Sprint) contains `0%` committed new feature delivery points.
- [ ] Weekly ROAM review cadence is scheduled on the team calendar with steering escalation rules active.
