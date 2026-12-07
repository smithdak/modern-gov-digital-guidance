---
name: public-sector-cloud-finops-cost-governance
description: Governing taxpayer-funded cloud infrastructure with mandatory resource tagging, budget anomaly alerts, surge-cost guardrails, and legacy XP decommission savings.
category: observability-finops
guide-type: playbook
roles: [manager, infra, dev]
standards: [FinOps Foundation Framework, Public Fiscal Accountability]
systems: [Azure Cost Management, AWS Cost Explorer, Terraform, CDN]
experimentalGuide: false
last-verified: 2026-04-01
---

# Public-Sector Cloud FinOps & Cost Governance

## When to Use

Use this playbook monthly and during quarterly PI/steering reviews to ensure public-sector cloud budgets remain transparent, auditable, protected against surprise surge/egress spikes, and aligned with annual fiscal-year appropriation cycles.

## Recommended Operating Model & Implementation

1. **Enforce Mandatory IaC Cost-Allocation Tags:** Block deployment via Azure Policy / AWS SCP / Terraform checks unless every resource defines `AgencyProgram`, `Environment` (`dev|qa|stage|prod`), `CostCenter`, `OwnerRole`, and `LifecycleWave` (`legacy-xp|modern-saas|shared`).
2. **Prevent Surge & Log-Volume Bill Shocks Technically:**
   - Maximize CDN cache hit ratio (`>= 95%`) so 25x–50x draw/event spikes do not trigger runaway origin autoscaling or SaaS API overage tiers ({{ GUIDE_REF('high-surge-edge-caching-bff-architecture') }}).
   - Set automated cost anomaly alerts at `50%`, `80%`, and `100%` of monthly forecast plus daily spike triggers (`> 30%` day-over-day jump) routed directly to Infra Lead and Engineering Manager.
   - Apply log retention tiers (hot 30 days, warm/archive cold tier for statutory 1–7 year WLA-SCS/public-records retention) and drop noisy debug logs in production.
3. **Eliminate Idle Non-Production & Legacy Waste:** Auto-schedule Dev/QA AKS/App Service/SQL environments to scale down during overnight and weekend off-hours (`~55%` non-prod savings), right-size oversized VM SKUs quarterly, and tie Wave 4 Sitecore XP/Solr decommissioning directly to verified monthly cost-reduction targets ({{ GUIDE_REF('legacy-sunsetting-data-migration-cutover') }}).
4. **Commit Predictable Baselines Only After Modernization Stabilizes:** Purchase 1-year or 3-year Reserved Instances / Savings Plans strictly for stable modern workloads — never lock multi-year reservations onto legacy Sitecore XP servers scheduled for retirement before December 2027.

## Anti-Patterns & Audit Findings

- **Purchasing 3-Year Reserved VMs for Retiring Sitecore XP Nodes:** Traps agency budgets paying for decommissioned legacy compute through 2028+.
- **Unbounded Verbose Logging During 50x Traffic Surges:** Emitting full debug JSON per request during a record jackpot can make monthly cloud log-ingestion charges exceed the entire application hosting bill.
- **Zero Cost Visibility for Developers:** Treating cloud spend as a finance-only spreadsheet prevents Dev and Infra from noticing inefficient queries, orphaned disks, or misconfigured NAT gateways.

## Cross-Functional Team & Stakeholder Alignment

Engineering Manager reviews the monthly FinOps report alongside Infra Lead and includes a 3-line budget-variance & legacy-savings tracker in every executive steering brief. Infra automates non-prod sleep schedules and IaC tagging policies; Dev optimizes cache hit ratios, query efficiency, and log verbosity.

## Verification & Readiness Checklist

- [ ] 100% of cloud resources enforce required FinOps allocation tags via IaC and cloud policy.
- [ ] Automated budget thresholds (`50%/80%/100%`) and daily anomaly alerts configured and tested.
- [ ] Non-production environments auto-scale down during off-hours; zero orphaned disks/IPs remain.
- [ ] No multi-year compute reservations lock in retiring Sitecore XP 10.4 legacy infrastructure.
