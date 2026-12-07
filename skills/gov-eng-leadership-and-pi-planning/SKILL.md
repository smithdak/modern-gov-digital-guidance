---
name: gov-eng-leadership-and-pi-planning
description: Senior Software Development Manager skill for quarterly 10-person SAFe PI planning, discipline capacity balancing, WSJF, ROAM risks, steering briefs, and PAL/vendor governance.
metadata:
  version: 1.0.0
  category: leadership-pi-planning
  roles: [manager]
---

# Public-Sector Engineering Leadership & PI Planning Skill

Activate this skill for quarterly Program Increment (PI) planning, 10-person Dev/QA/Infra/Sec capacity modeling, WSJF backlog prioritization, ROAM risk boards, IP Sprint protection, executive steering briefs, PAL stage-gate alignment, vendor SOW governance, DORA/SPACE metrics, and career coaching.

## Primary Commands & Reference Guides

```bash
node skills/modern-gov-digital-guidance/modern-gov.mjs pi-plan <pi-backlog-and-capacity.csv>
node skills/modern-gov-digital-guidance/modern-gov.mjs scaffold exec-brief --title "Q2 Steering Brief"
node skills/modern-gov-digital-guidance/modern-gov.mjs scaffold pi-plan --title "PI-26.2 Plan"
node skills/modern-gov-digital-guidance/modern-gov.mjs retrieve "PI planning 10-person capacity WSJF ROAM IP sprint" --role manager
```

## Core Operating Rules

1. **Model All Four Disciplines Separately:** Never blend Dev (5), QA (2), Infra (2), and Sec (1) into one velocity pool. Apply baseline KTLO reserves (`20%` Dev, `15%` QA, `30%` Infra, `35%` Sec) and flag any sprint exceeding `85%` utilization — especially QA/Sec late-sprint crunches in Sprints 4–5.
2. **Protect Sprint 6 (IP Sprint) at 0% Feature Load:** Reserve IP Sprint for ADA Title II certification checks, DR failover drills, security/SBOM upgrades, and next-PI prep.
3. **Anchor WSJF to Statutory & Lifecycle Cliffs:** Weight Time Criticality and Risk Reduction explicitly for Sitecore JSS EOL (June 2026), DOJ ADA Title II (April 26, 2027), state biennial accessibility certification, XP 10.4 LTS (Dec 2027), and WLA-SCS:2024 audits.
4. **Deliver Decision-Oriented Steering Briefs:** Keep briefs `<= 2 pages` with objective RAG thresholds, verified scanner/SLO metrics, and concrete decision options. Never fabricate compliance progress or violate public procurement ethics walls.
