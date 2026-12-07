---
name: executive-status-steering-committee-briefs
description: High-signal executive status reporting and steering committee decision framing for agency CIOs, deputy directors, and program sponsors.
category: stakeholder-gov-governance
guide-type: operational
roles: [manager, sec, infra, qa]
standards: [NIST CSF 2.0 Govern, SAFe 6.0, CDT SIMM]
systems: [modern-gov CLI, Steering Briefs]
experimentalGuide: false
last-verified: 2026-04-01
---

# Executive Status & Steering Committee Briefs

## When to Use

Use this operational playbook for bi-weekly leadership updates, monthly executive steering committees, and quarterly PI reviews where senior public-sector officials need rapid clarity on delivery progress, statutory deadline posture, cloud spend, and specific executive decisions required.

## Recommended Operating Model & Implementation

1. **Structure Every Brief in Five Crisp Blocks (Max 2 Pages):** Use `templates/stakeholder-exec-brief.md` or generate a clean draft via `modern-gov scaffold exec-brief`:
   - **3-Bullet Executive Signal:** Value delivered since last cycle, compliance/risk posture, and decisions needed today.
   - **Regulatory & Modernization Milestone Tracker:** Explicit RAG status against Sitecore JSS EOL (June 2026), DOJ ADA Title II (April 26, 2027), State Biennial Accessibility Certification, XP 10.4 LTS (December 2027), and WLA-SCS:2024 surveillance.
   - **Delivery & Reliability Snapshot:** DORA metrics, citizen availability SLOs, WCAG 2.2 AA readiness score, open Critical/High POA&M count, and FinOps variance.
   - **Decisions Requested (Options + Recommendation):** Never present a raw problem without 2–3 concrete options, quantified trade-offs, and a clear engineering recommendation.
   - **Next 30-Day Commitments:** Verifiable demos and release milestones.
2. **Define Objective RAG Thresholds:**
   - **GREEN:** On schedule within +/-5%, zero overdue Critical/High POA&Ms, WCAG AA blocking defects = 0, utilization <=85%.
   - **AMBER:** Schedule slip 1–2 sprints recoverable within PI, specialist bottleneck >85%, or external dependency late with active mitigation.
   - **RED:** Regulatory deadline at risk, Critical CVE/WLA-SCS blocker unresolved past SLA, or unresolved executive decision stalling critical path.
3. **Eliminate Jargon Without Dumbing Down Truth:** Translate technical risks into citizen impact, audit findings, and dollar/schedule exposure. Link technical details to archived ADRs ({{ GUIDE_REF('adr-c4-architecture-review-boards') }}).

## Anti-Patterns & Audit Findings

- **20-Slide Activity Dumps:** Listing closed Jira tickets without tying progress to citizen outcomes or statutory deadlines wastes executive time and obscures genuine risk.
- **Hidden Amber/Red Status:** Downgrading an `AMBER` dependency to `GREEN` to avoid uncomfortable questions leads to surprise deadline misses that erode sponsor confidence permanently.
- **Unrecorded Verbal Approvals:** Relying on hallway conversations for major scope or compliance trade-offs creates audit failures during state oversight reviews.

## Cross-Functional Team & Stakeholder Alignment

### Engineering Manager & Stakeholder Responsibilities

The Senior Software Development Manager authors and owns the executive brief, gathering validated metrics from discipline leads two days before publication. Executive sponsors commit to reviewing pre-reads before steering meetings and recording explicit Go/No-Go decisions on escalated trade-offs inside the formal decision log.

### Dev, QA, Infra & Sec Ownership Split

Dev validates modernization wave burn-down and technical blockers; QA certifies WCAG readiness scores and surge load-test progress; Infra reports availability SLOs, error budgets, and cloud FinOps forecast accuracy; Sec provides independent POA&M SLA compliance and ATO milestone verification so leadership receives unified multi-discipline assurance.

### Stage Handoffs, Gates & Escalation Paths

Discipline inputs lock 72 hours prior to steering committee; the manager reconciles cross-discipline dependencies and distributes the final brief 48 hours ahead. Any item marked `RED` requires a dedicated 10-minute agenda slot and a documented decision owner before the meeting adjourns.

### Concrete Deliverables & Audit Artifacts

Archived deliverables include dated PDF/Markdown steering briefs (`templates/stakeholder-exec-brief.md`), formal Decision Register entries, and linked evidence URLs (scanner score summaries, load-test reports, and updated ROAM risk boards).

## Verification & Readiness Checklist

- [ ] Brief fits cleanly in <= 2 printable pages (`@media print` verified via Browser Workbench).
- [ ] Every RAG rating follows pre-agreed objective thresholds.
- [ ] Every escalation lists concrete options, impact if unresolved, recommended choice, and decision date.
- [ ] All statutory deadlines and compliance metrics reflect live, verified scanner/audit evidence.
