---
name: strategy-modernization
description: Multi-year modernization strategy hub for regulated citizen portals covering Strangler-Fig decomposition, GovRAMP SaaS trade-offs, tech-debt budgeting, and legacy sunsetting.
category: strategy-modernization
guide-type: hub
roles: [manager, dev, infra, sec]
standards: [NIST CSF 2.0, GovRAMP, CDT PAL, Sitecore Lifecycle]
systems: [Sitecore XP 10.4, SitecoreAI, Azure, AWS, CDN]
experimentalGuide: false
last-verified: 2026-04-01
---

# Multi-Year Public-Sector Modernization Strategy Hub

## When to Use

Use this strategy hub when planning an 18-to-36-month digital platform roadmap for a legacy citizen portal (such as Sitecore XP 10.4 LTS running on self-hosted IaaS/PaaS alongside aging .NET/MVC and monolithic databases) that must modernize continuously without disrupting daily public services or high-surge draw/enrollment events.

## Recommended Operating Model & Implementation

1. **Sequence Around Hard Lifecycle Cliffs:** Anchor your 3-year roadmap to immovable vendor and statutory cliffs: Sitecore JSS EOL (June 2026), DOJ ADA Title II (April 26, 2027), state biennial accessibility certification, and Sitecore XP 10.4 LTS mainstream end (December 2027). Track every milestone in `standards-data/compliance-timelines-2026-2028.json`.
2. **Execute Incremental Strangler-Fig Waves:** Replace big-bang rewrites with path-routed Strangler-Fig waves behind your CDN/WAF facade as detailed in {{ GUIDE_REF('strangler-fig-legacy-portal-modernization') }}.
3. **Evaluate Build vs. Buy Through a GovRAMP & TCO Lens:** Balance SaaS agility against state authorization boundaries, exit portability, and multi-year licensing curves via {{ GUIDE_REF('build-vs-buy-saas-govramp-tradeoffs') }}.
4. **Ring-Fence Tech-Debt Capacity Every PI:** Dedicate an explicit 20%–30% modernization and tech-debt capacity budget per quarter per {{ GUIDE_REF('tech-debt-budgeting-multi-year-roadmaps') }} and plan deterministic legacy decommissioning early via {{ GUIDE_REF('legacy-sunsetting-data-migration-cutover') }}.

## Anti-Patterns & Audit Findings

- **Big-Bang "Rewrite Freeze" Projects:** Freezing business improvements for 18 months to rebuild a portal from scratch routinely overruns public-sector budgets and launches with massive regression backlogs.
- **Perpetual Dual-Run Sprawl:** Migrating 60% of pages to a modern stack and failing to sunset legacy XP/Solr/xConnect nodes doubles hosting cost, security patching surface, and team cognitive load.
- **Unvetted SaaS Adoption:** Contracting commercial SaaS platforms that lack GovRAMP authorization or state data-residency guarantees stalls ATO sign-off mid-project.

## Cross-Functional Team & Stakeholder Alignment

Align the Engineering Manager, agency CIO, product owners, and enterprise architecture board quarterly around a single wave-based modernization scorecard (`modern-gov modernization-score`). Dev and Infra co-own wave sequencing and coexistence routing; QA ensures every migrated wave meets WCAG 2.2 AA and surge SLOs before cutover; Sec validates every SaaS and BFF boundary ahead of procurement and build.

## Verification & Readiness Checklist

- [ ] Multi-year roadmap explicitly sequences all work ahead of 2026–2027 EOL and statutory compliance dates.
- [ ] Every modernization wave has clear scope, CDN routing rollback plan, and decommissioning exit criteria.
- [ ] GovRAMP/NIST authorization boundaries verified for every new cloud or SaaS component.
- [ ] Quarterly steering briefs track legacy decommission burn-down alongside new capability delivery.
