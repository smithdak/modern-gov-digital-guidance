---
name: dora-space-metrics-flow-health
description: Balanced DORA delivery metrics and SPACE team health indicators tailored for regulated public-sector digital teams with change-freeze windows.
category: pi-planning-delivery
guide-type: operational
roles: [manager, dev, qa, infra, sec]
standards: [SAFe 6.0, DORA, SPACE, NIST CSF 2.0]
systems: [GitHub Actions, OpenTelemetry, CI/CD]
experimentalGuide: false
last-verified: 2026-04-01
---

# DORA & SPACE Delivery Health Metrics for Public-Sector Teams

## When to Use

Use this guide to measure engineering flow, deployment stability, and team sustainability across quarterly Program Increments without falling into vanity metrics (lines of code, raw story point velocity comparisons, or punitive individual tracking). Essential for reporting objective modernization progress to agency leadership.

## Recommended Operating Model & Implementation

1. **Instrument the Four DORA Metrics with Public-Sector Context:**
   - **Deployment Frequency:** Track safe production releases per week *excluding* statutory or draw-night freeze windows; aim for weekly or on-demand non-freeze deployments via blue/green pipelines ({{ GUIDE_REF('zero-downtime-blue-green-dr-rto-rpo') }}).
   - **Lead Time for Changes:** Measure median elapsed time from PR merge to verified production availability; diagnose whether bottlenecks sit in manual CAB approvals, flaky QA suites, or slow security reviews.
   - **Change Failure Rate (CFR):** Percentage of deployments requiring rollback, hotfix, or SEV-1/SEV-2 incident remediation; target `< 5%` for high-integrity citizen portals.
   - **Failed Deployment Recovery Time (MTTR):** Median time to restore citizen service via automated slot swap or feature-flag kill switch; target `< 30 minutes`.
2. **Pair DORA with SPACE Team Sustainability Signals:** Capture quarterly anonymous pulse indicators across **Satisfaction**, **Performance** (SLO & accessibility outcomes), **Activity** (PR review turnaround, KTLO ratio), **Communication** (handoff wait time across Dev/QA/Infra/Sec), and **Efficiency** (uninterrupted focus blocks).
3. **Add Public-Sector Integrity Guardrails:** Always display DORA metrics alongside **WCAG 2.2 AA Readiness Score**, **Open Critical/High POA&M Age**, and **Peak Surge SLO Compliance** so speed never undermines public trust.

## Anti-Patterns & Audit Findings

- **Weaponizing Story Points or Individual Commit Counts:** Comparing developer story points or commit counts destroys psychological safety, incentivizes artificial ticket inflation, and penalizes senior engineers who mentor peers or fix complex Sitecore/security issues.
- **Optimizing Deployment Speed by Bypassing Gates:** Pushing unverified code to improve Deployment Frequency raises Change Failure Rate and violates WLA-SCS:2024 and NIST CM-3 change-control mandates.
- **Ignoring Handoff Queue Time:** Measuring only active coding duration hides multi-week queues waiting for staging environments, CAB approvals, or manual accessibility reviews.

## Cross-Functional Team & Stakeholder Alignment

### Engineering Manager & Stakeholder Responsibilities

The Engineering Manager curates a clean quarterly DORA + SPACE + Compliance scorecard for the executive steering committee, framing metrics as systemic process diagnostics rather than individual employee ratings. When Lead Time spikes due to external CAB lag or vendor dependencies, the manager uses objective wait-time data to advocate for automated pre-approved standard change pathways.

### Dev, QA, Infra & Sec Ownership Split

Dev tracks PR review latency and build stability; QA tracks escaped defect rate, automated test flakiness, and WCAG regression trends; Infra instruments CI/CD deployment markers, MTTR telemetry, and error budget consumption via {{ GUIDE_REF('opentelemetry-slos-error-budgets') }}; Sec tracks Mean Time to Remediate (MTTR-Sec) against POA&M Critical/High SLAs.

### Stage Handoffs, Gates & Escalation Paths

Metrics are reviewed at the team level every sprint retrospective and aggregated at the PI Inspect & Adapt workshop. If Change Failure Rate exceeds `10%` or KTLO consumes `>35%` of total team bandwidth for two consecutive sprints, the manager triggers a formal delivery-stability pause to invest in test automation and root-cause remediation.

### Concrete Deliverables & Audit Artifacts

Deliverables include the quarterly Delivery Health Dashboard snapshot embedded in `templates/stakeholder-exec-brief.md`, automated CI/CD deployment & rollback logs (supporting WLA-SCS:2024 change audit trails), and anonymized SPACE pulse summaries with concrete manager follow-up actions.

## Verification & Readiness Checklist

- [ ] All four DORA metrics calculated from automated CI/CD and incident timestamps (not manual guesses).
- [ ] Change-freeze windows excluded cleanly from Deployment Frequency anomaly flags.
- [ ] DORA metrics always paired with WCAG readiness, POA&M SLA health, and SLO error budgets.
- [ ] Zero individual-developer leaderboards or punitive story-point rankings exist in reporting.
