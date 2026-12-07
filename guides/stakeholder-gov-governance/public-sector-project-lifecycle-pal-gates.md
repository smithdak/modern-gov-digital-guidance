---
name: public-sector-project-lifecycle-pal-gates
description: Aligning iterative SAFe/Agile engineering delivery with state Project Approval Lifecycle (PAL Stages 1-4) and formal oversight gates.
category: stakeholder-gov-governance
guide-type: operational
roles: [manager, dev, infra, sec]
standards: [CDT PAL, SIMM, SAFe 6.0, NIST SP 800-53]
systems: [Oversight Governance, Architecture Review Board]
experimentalGuide: false
last-verified: 2026-04-01
---

# Public-Sector Project Approval Lifecycle (PAL) & Agile Gate Alignment

## When to Use

Use this guide when leading multi-year public-sector modernization programs (such as Sitecore XP-to-SitecoreAI transitions or cloud platform replacements) governed by formal state oversight stage gates like California's Project Approval Lifecycle (PAL Stages 1–4) or equivalent state CIO/IT oversight frameworks.

## Recommended Operating Model & Implementation

1. **Map Agile Artifacts to Oversight Stages Continuously:** Avoid treating oversight documentation as a separate waterfall exercise by generating living engineering artifacts across every stage:
   - **Stage 1 (Business Analysis):** Tie citizen outcomes, statutory mandates (ADA Title II, WLA-SCS:2024, Sitecore EOL), and baseline pain points to measurable KPIs.
   - **Stage 2 (Alternatives Analysis):** Ground Build-vs-Buy and cloud-hosting comparisons in real Architecture Decision Records ({{ GUIDE_REF('adr-c4-architecture-review-boards') }}) and GovRAMP feasibility assessments ({{ GUIDE_REF('build-vs-buy-saas-govramp-tradeoffs') }}).
   - **Stage 3 (Solution Development):** Express technical requirements as testable acceptance criteria (WCAG 2.2 AA CI gates, 25x surge SLOs, NIST 800-53 Rev 5 control inheritance, SBOM/SLSA pipelines) rather than rigid multi-hundred-page specs that lock in obsolete tools.
   - **Stage 4 (Project Readiness & Approval):** Anchor implementation readiness in a validated 10-person capacity model ({{ GUIDE_REF('ten-person-cross-discipline-capacity') }}), Strangler-Fig wave plan, and verified vendor SOW governance.
2. **Embed Oversight Reviewers in Sprint & PI Demos:** Invite agency oversight analysts and Independent Verification & Validation (IV&V) partners to PI System Demos so compliance evidence accumulates transparently every quarter.
3. **Track Modular Funding & Baseline Variance Early:** Report schedule and cost variance against approved baselines proactively whenever architecture spikes reveal legacy data or xConnect complexity.

## Anti-Patterns & Audit Findings

- **Big-Bang Multi-Year Cutover Plans:** Proposing a single 24-month "flip the switch" launch violates modern modular IT guidance and multiplies citizen outage and budget-overrun risk; always structure incremental Strangler-Fig waves.
- **Treating IV&V as Adversaries:** Hiding technical debt or capacity constraints from oversight reviewers guarantees formal red-flag findings; proactive transparency turns IV&V into an ally for removing organizational blockers.
- **Over-Specifying Low-Level Implementation in Stage 3:** Hard-coding minor framework versions into multi-year procurement documents prevents timely security patching and SDK upgrades (such as JSS -> Content SDK 2.x).

## Cross-Functional Team & Stakeholder Alignment

### Engineering Manager & Stakeholder Responsibilities

The Senior Software Development Manager co-authors technical feasibility, staffing models, and wave schedules alongside agency project directors and procurement leads, ensuring oversight submissions reflect grounded engineering capacity rather than optimistic sales timelines. They coordinate IV&V walkthroughs and maintain traceability between PI Objectives and approved project baselines.

### Dev, QA, Infra & Sec Ownership Split

Dev validates technical alternatives, legacy component inventories, and proof-of-concept spikes; QA defines testable acceptance criteria for functional, accessibility, and surge performance baselines; Infra provides realistic cloud TCO and GovCloud landing-zone estimates; Sec defines authorization boundaries, GovRAMP requirements, and NIST 800-53 control matrices for Stage 2–4 packages.

### Stage Handoffs, Gates & Escalation Paths

Every stage-gate submission passes an internal Architecture & Compliance Review Board check at least 15 business days prior to external agency submission. Any scope or cost variance exceeding statutory baseline thresholds (commonly `>= 10%`) escalates immediately to the executive sponsor and project governance board for formal baseline revision rather than informal workarounds.

### Concrete Deliverables & Audit Artifacts

Traceable deliverables include Stage 1–4 technical appendices, approved ADRs, modular Strangler-Fig wave roadmaps, validated cloud FinOps TCO models, and quarterly IV&V / PI System Demo evidence summaries.

## Verification & Readiness Checklist

- [ ] Modernization roadmap structured into incremental, independently verifiable delivery waves (no big-bang cutover).
- [ ] Technical requirements specify verifiable standards (WCAG 2.2 AA, NIST 800-53 Rev 5, WLA-SCS:2024, surge SLOs) rather than brittle vendor lock-in.
- [ ] Oversight / IV&V stakeholders invited to quarterly PI System Demos.
- [ ] Baseline schedule, scope, and budget variances tracked transparently in executive briefs.
