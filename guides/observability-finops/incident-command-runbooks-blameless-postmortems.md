---
name: incident-command-runbooks-blameless-postmortems
description: Structured incident command roles, actionable runbooks, regulatory breach notification clocks, and blameless postmortems for high-integrity digital services.
category: observability-finops
guide-type: playbook
roles: [manager, infra, dev, qa, sec]
standards: [NIST SP 800-83, NIST SP 800-53 IR-4/IR-6, WLA-SCS:2024 A.5.24-A.5.28]
systems: [Incident Command, Runbooks, Status Page, Postmortems]
experimentalGuide: false
last-verified: 2026-04-01
---

# Incident Command, Runbooks & Blameless Postmortems

## When to Use

Use this playbook during active SEV-1/SEV-2 availability, data-integrity, draw-publication, or security incidents — and in the 5 business days afterward — to restore citizen service rapidly, satisfy statutory incident reporting clocks, and systematically prevent repeat failures.

## Recommended Operating Model & Implementation

1. **Assign Explicit Incident Command Roles Within 5 Minutes:**
   - **Incident Commander (IC):** Owns overall response coordination, severity declaration, mitigation decisions (e.g., triggering blue/green rollback or static edge fallback), and decision logging — *does not debug code directly*.
   - **Operations Lead (Infra/Dev):** Executes hands-on diagnostics, rollback, WAF mitigation, and service verification.
   - **Communications Lead (Manager/Product):** Publishes crisp updates every 30 minutes to agency leadership, call centers, and public status pages so engineers stay focused on recovery.
   - **Security Liaison (Sec):** Engages immediately on any suspected unauthorized access, WLA-SCS integrity anomaly, or PII exposure to preserve forensic evidence and trigger statutory/CISO notification clocks.
2. **Pair Every Alert with a Living, Tested Runbook:** Each page links straight to a Markdown runbook in Git detailing exact diagnosis queries, safe rollback commands, static fallback switches, and escalation contacts — tested during quarterly IP Sprint drills.
3. **Conduct Blameless Postmortems Within 5 Business Days:** Use `templates/incident-postmortem.md` (or `modern-gov scaffold postmortem`) focused strictly on *systemic* root causes (missing circuit breaker, unguarded cache key, missing CI gate) rather than blaming individuals. Every postmortem emits `1–3` concrete, prioritized CAPA items injected into the next sprint backlog with verification tests.

## Anti-Patterns & Audit Findings

- **Everyone Debugging in Silence with No Incident Commander:** Leads to duplicate conflicting commands, unannounced restarts during forensic capture, and angry executives pinging engineers directly in chat.
- **Blame-Driven "Human Error" Conclusions:** Closing a postmortem with "Engineer will be more careful next time" guarantees the same outage recurs; fix the pipeline, automated check, or safeguard instead.
- **Postmortem CAPAs Rotting in an Unassigned Backlog:** Writing thorough postmortems whose corrective action items never get scheduled into sprint capacity wastes the lesson learned.

## Cross-Functional Team & Stakeholder Alignment

Engineering Manager coordinates executive and agency Communications updates during SEV-1/SEV-2 events and guarantees postmortem CAPA items receive top-WSJF priority in the next sprint. Infra and Dev share sustainable on-call rotations with comp-time/fatigue protection; QA adds regression tests covering the exact incident failure mode; Sec ensures security incidents follow NIST IR-4/IR-6 and WLA-SCS:2024 evidence-preservation rules.

## Verification & Readiness Checklist

- [ ] On-call rotation, severity matrix (`SEV-1`–`SEV-3`), and IC role handoffs documented and rehearsed.
- [ ] Every paging alert links directly to a version-controlled, recently verified runbook.
- [ ] Statutory/CISO/WLA-SCS incident notification timelines posted in the incident runbook header.
- [ ] 100% of SEV-1/SEV-2 incidents produce a blameless postmortem with tracked sprint CAPA tickets.
