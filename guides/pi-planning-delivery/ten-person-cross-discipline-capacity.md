---
name: ten-person-cross-discipline-capacity
description: Practical capacity modeling for a 10-person Dev/QA/Infra/Sec public-sector team, including KTLO reserves, specialist bottleneck caps, and sprint load balancing.
category: pi-planning-delivery
guide-type: operational
roles: [manager, dev, qa, infra, sec]
standards: [SAFe 6.0, NIST CSF 2.0, WLA-SCS:2024]
systems: [modern-gov CLI, Jira, Azure DevOps]
experimentalGuide: false
last-verified: 2026-04-01
---

# 10-Person Cross-Discipline Capacity Modeling

## When to Use

Use this guide before every PI Planning session and mid-PI replanning checkpoint when allocating work across a 10-person team composed of 5 Software/Sitecore Developers, 2 QA/Accessibility Engineers, 2 Cloud/Infra/SRE Engineers, and 1 AppSec/Compliance Engineer. Proper modeling prevents late-sprint verification pileups and single-point-of-failure burnout.

## Recommended Operating Model & Implementation

1. **Calculate Net Effective Capacity Per Discipline:** Apply `Net Capacity = Headcount × Base Points/Sprint × (1 - PTO%) × (1 - KTLO%)`. Use calibrated baseline reserves from `standards-data/pi-capacity-benchmarks.json`:
   - **Dev (5):** `8 pts/person`, `20%` KTLO (production defects, dependency patching, code review).
   - **QA (2):** `8 pts/person`, `15%` KTLO (test environment upkeep, flaky test triage, accessibility regression).
   - **Infra (2):** `7 pts/person`, `30%` KTLO (OS/AKS patching, WAF tuning, draw-night readiness, FinOps monitoring).
   - **Sec (1):** `6 pts/person`, `35%` KTLO (monthly vulnerability scans, POA&M tracking, audit evidence requests, vendor questionnaires).
2. **Enforce the 85% Bottleneck Ceiling:** Treat planned utilization above `85%` in any discipline — especially QA or Sec in Sprints 4–5 — as an immediate planning defect. Re-sequence work into earlier sprints, cross-train Dev engineers on automated accessibility/SAST triage, or move lower-WSJF features to uncommitted stretch objectives.
3. **Shift QA & Sec Work Left by Sprint:** Require features targeting Sprint 5 release to complete Dev code freeze by mid-Sprint 4 and initial AppSec threat modeling in Sprint 1–2. Combine with {{ GUIDE_REF('shift-left-test-pyramid-contract-testing') }} and {{ GUIDE_REF('appsec-sast-secrets-sbom-slsa-pipelines') }}.
4. **Automate Capacity Audits:** Run `modern-gov pi-plan <pi-backlog-and-capacity.csv>` during planning breakouts so every discipline lead sees exact per-sprint utilization percentages in real time.

## Anti-Patterns & Audit Findings

- **Planning Sec at 100% Feature Capacity:** Ignoring the single AppSec engineer's 35% ongoing ATO/POA&M/WLA-SCS surveillance load causes guaranteed security review backlogs and pressure to skip gates.
- **Back-Loading Accessibility & Load Testing to Sprint 5:** Pushing manual screen-reader verification and 25x surge tests into the final sprint creates unrecoverable release delays or unsafe waivers.
- **Hidden Unplanned Support Work:** Absorbing ad-hoc agency content emergencies without adjusting sprint scope silently erodes velocity and distorts future PI forecasts.

## Cross-Functional Team & Stakeholder Alignment

### Engineering Manager & Stakeholder Responsibilities

The Engineering Manager publishes transparent discipline capacity sheets before PI Planning so product managers and agency executives understand why total feature throughput is governed by specialist QA, Infra, and Sec bandwidth rather than raw developer headcount. When stakeholders push urgent regulatory requests, the manager enforces zero-sum capacity swaps rather than silent overcommitment.

### Dev, QA, Infra & Sec Ownership Split

Dev engineers assume co-ownership of automated unit, contract, and Mode A WCAG checks to relieve QA bottlenecks; QA focuses specialist hours on exploratory testing, assistive-technology validation, and surge load modeling; Infra isolates KTLO patching windows away from release sprints; Sec embeds lightweight pre-commit scanning and early design reviews to prevent late-stage rework.

### Stage Handoffs, Gates & Escalation Paths

Each discipline lead signs off on their sprint-by-sprint utilization table before the team confidence vote. Any sprint showing `>85%` utilization in QA, Infra, or Sec triggers an immediate replanning huddle; unresolved bottlenecks above `100%` escalate directly to the executive sponsor to descope lower-WSJF items before the PI begins.

### Concrete Deliverables & Audit Artifacts

Teams archive the versioned `pi-backlog-and-capacity.csv` input file, the generated utilization matrix from `modern-gov pi-plan`, documented PTO and holiday calendars per discipline, and explicit KTLO allocation assumptions inside the quarterly PI folder alongside {{ GUIDE_REF('pi-planning-delivery') }} artifacts.

## Verification & Readiness Checklist

- [ ] All four disciplines (`Dev`, `QA`, `Infra`, `Sec`) modeled with explicit PTO and KTLO percentages.
- [ ] Zero sprints exceed `85%` planned utilization in QA or Sec, and zero exceed `100%` in any discipline.
- [ ] Late-sprint (Sprints 4–5) QA and Sec verification capacity reserved for release gate sign-off.
- [ ] KTLO reserve tracked against actual unplanned operational work each retrospective.
