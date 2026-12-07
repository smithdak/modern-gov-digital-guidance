---
name: onboarding-playbooks-knowledge-continuity
description: Structured 30-60-90 onboarding playbooks, living operational runbooks, and knowledge-continuity practices to eliminate single-person bus factors across public-sector teams.
category: team-leadership-ai-ops
guide-type: playbook
roles: [manager, dev, qa, infra, sec]
standards: [NIST SP 800-53 PS-6/AT-2, WLA-SCS:2024 A.6.3, Operational Continuity]
systems: [Git Docs, ADRs, Runbooks, GETTING_STARTED_TEAM.md]
experimentalGuide: false
last-verified: 2026-04-01
---

# Onboarding Playbooks & Institutional Knowledge Continuity

## When to Use

Use this guide whenever onboarding a new agency engineer or vendor specialist, preparing for planned staff transitions/contract handovers, or auditing your 10-person team for single-point-of-failure ("bus factor = 1") operational risks.

## Recommended Operating Model & Implementation

1. **Run a Repeatable 30-60-90 Day Role-Tailored Onboarding Plan:**
   - **Days 1–30 (Safe Productivity):** Complete ethics/privacy/WLA-SCS training, clone repos, run `modern-gov doctor` and `modern-gov preflight` locally, shadow one Go/No-Go release gate and one PI ceremony, and ship a low-risk paired PR (e.g., accessibility fix, unit test, or doc improvement) in Week 1.
   - **Days 31–60 (Independent Contribution):** Own full vertical feature slices or compliance verifications independently, pair on one draw/surge monitoring review, and update any stale onboarding/runbook steps discovered during ramp-up.
   - **Days 61–90 (Cross-Discipline Ownership):** Author or review an ADR, serve as backup owner on one critical capability (Sitecore serialization, WCAG audit, WAF/Terraform module, or POA&M triage), and present at a PI System Demo.
2. **Audit Bus Factor Every Six Months:** Maintain a lightweight **Skill & System Coverage Matrix** mapping every critical capability (Sitecore XP 10.4 patching, Content SDK 2.x, CDN/WAF surge rules, AKS/Terraform DR, ADA Title II certification, WLA-SCS/ATO compliance) to a **Primary** and **Verified Backup** owner. Any capability with only 1 owner triggers a planned pairing sprint in the next PI.
3. **Keep Documentation Next to Code (Zero Stale Wikis):** Store ADRs, C4 diagrams, `GETTING_STARTED_TEAM.md`, incident runbooks, and release checklists in Git where PR reviews keep them accurate as systems evolve.

## Anti-Patterns & Audit Findings

- **4-Week Access Delays With Zero Starter Plan:** Leaving new engineers idle waiting for VPN/cloud credentials without offline repos, synthetic fixtures, or structured reading paths wastes a month of ramp-up.
- **"Ask Pat, Only Pat Knows That Server":** Relying on undocumented tribal knowledge for legacy Sitecore XP or draw-feed recovery guarantees catastrophic downtime during vacations or staff turnover.
- **Last-Week Contract Offboarding Knowledge Dumps:** Scheduling two 1-hour recorded calls during a contractor's final week fails to transfer real operational muscle memory; require continuous co-ownership from Sprint 1 ({{ GUIDE_REF('vendor-matrix-sow-change-control') }}).

## Cross-Functional Team & Stakeholder Alignment

Engineering Manager triggers account provisioning 14 days before start dates, assigns an onboarding buddy, and reviews the Bus Factor Coverage Matrix every two PIs. Every discipline lead ensures their runbooks are actually executable by a backup engineer during quarterly IP Sprint drills; Sec audits timely access revocation immediately upon offboarding (`NIST AC-2 / PS-4`).

## Verification & Readiness Checklist

- [ ] Role-specific 30-60-90 onboarding checklist exists in Git and is updated by every new joiner.
- [ ] Every critical platform/compliance capability has both a Primary and Verified Backup owner (`bus factor >= 2`).
- [ ] New hires can run local builds, tests, and `modern-gov` scanners cleanly on Day 2 using synthetic fixtures.
- [ ] Offboarding checklist revokes all Git, cloud, CMS, and VPN credentials on the final business day.
