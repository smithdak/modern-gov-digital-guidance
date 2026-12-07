---
name: sitecore-modernization
description: Operational hub for safely running Sitecore XP 10.4 LTS through Dec 2027 while migrating headless portals from EOL JSS (June 2026) to SitecoreAI Content SDK 2.x.
category: sitecore-modernization
guide-type: hub
roles: [manager, dev, qa, infra, sec]
standards: [Sitecore Lifecycle, ADA Title II, WLA-SCS:2024, NIST SP 800-53]
systems: [Sitecore XP 10.4 LTS, SitecoreAI, XM Cloud, Content SDK 2.x, Next.js]
experimentalGuide: false
last-verified: 2026-04-01
---

# Sitecore XP 10.4 LTS to SitecoreAI Modernization Hub

## When to Use

Use this operational hub when leading a public-sector team operating Sitecore XP 10.4 LTS (mainstream support through December 2027) or legacy Sitecore JSS headless storefronts (`@sitecore-jss/*`, EOL June 2026) and executing a low-risk, wave-based Strangler-Fig migration to SitecoreAI / XM Cloud (`@sitecore-content-sdk/nextjs` 2.x).

## Recommended Operating Model & Implementation

1. **Harden Sitecore XP 10.4 LTS While Freezing Legacy Growth:** Protect existing XP 10.4 CM/CD/Solr environments with network isolation, CDN caching, and security patches per {{ GUIDE_REF('sitecore-xp-10-4-lts-operations-hardening') }}, while banning net-new MVC (`@Html.Sitecore()`), `Glass.Mapper.Sc`, or xConnect coupling.
2. **Eliminate JSS EOL Exposure Before June 2026:** Audit all repositories with `modern-gov scan --suite sitecore` (`SC-001`..`SC-015`), retire `scjssconfig.json` and `@sitecore-jss/*`, and migrate to `@sitecore-content-sdk/nextjs` 2.x using {{ GUIDE_REF('sitecore-xp-to-sitecoreai-content-sdk-migration') }}.
3. **Standardize Modern Next.js App Router + Experience Edge Patterns:** Enforce server-side BFF secret isolation, bounded GraphQL queries, HMAC-verified ISR webhooks, and edge surge caching via {{ GUIDE_REF('sitecore-content-sdk-2x-nextjs-architecture') }}.
4. **Automate Serialization CI/CD & Composable Search:** Modernize TDS/Unicorn to Sitecore Content Serialization (SCS) and plan Solr decoupling via {{ GUIDE_REF('sitecore-serialization-ci-cd-solr-search') }}.
5. **Embed Accessibility Into Content Authoring Governance:** Configure Sitecore template validators, mandatory alt-text guards (`SC-014`), and editorial checklists per {{ GUIDE_REF('sitecore-authoring-governance-accessibility') }}.

## Anti-Patterns & Audit Findings

- **Waiting Until 2027 to Start XP Migration:** Treating December 2027 as distant leaves insufficient Program Increments for procurement, PAL gates, data migration, surge load validation, and 30-day dark-traffic sunsetting.
- **Porting Legacy XP Anti-Patterns Straight Into SaaS:** Copying unbounded GraphQL queries, client-exposed Experience Edge API keys (`SC-006`), or mixed `@sitecore/engage` packages (`SC-008`) breaks surge resilience and security boundaries.
- **Unrestricted Rich-Text Authoring Breaking ADA Title II:** Allowing content editors to paste raw HTML tables, skipped headings, or images without alt text creates continuous WCAG 2.2 AA regressions post-launch.

## Cross-Functional Team & Stakeholder Alignment

### Engineering Manager & Stakeholder Responsibilities

The Senior Software Development Manager runs `modern-gov modernization-score` every PI to report wave burn-down, licensing transition dates, and JSS/XP EOL risk to the agency CIO and Communications Director. They coordinate editorial freeze windows, content-author training schedules, and PAL/budget milestones so business stakeholders experience zero surprise publishing disruptions.

### Dev, QA, Infra & Sec Ownership Split

Dev executes Content SDK 2.x refactors, SCS serialization, and Next.js App Router BFF slices; QA validates WCAG 2.2 AA authoring templates, redirect parity, and 25x–50x surge performance per wave; Infra operates Strangler-Fig CDN/WAF routing, Experience Edge failover monitoring, and XP 10.4 LTS patching; Sec validates API key isolation, HMAC webhooks, GovRAMP/data classification, and zero PII in CMS stores.

### Stage Handoffs, Gates & Escalation Paths

Every Sitecore modernization wave exits only after passing `modern-gov scan --suite sitecore,security,wcag` cleanly, verifying CDN cache hit ratio `>= 95%`, and completing content-author UAT sign-off. Any legacy xConnect or third-party agency widget blocking a wave escalates to the Architecture Review Board within one sprint for BFF decoupling or formal replacement scoping.

### Concrete Deliverables & Audit Artifacts

Program records include the quarterly `sitecore-inventory.csv` and wave plan (`templates/sitecore-migration-wave-plan.md`), automated `sitecore-scan` reports archived in CI, SCS serialization diffs, authoring accessibility guidelines, and Wave 4 XP decommissioning certificates.

## Verification & Readiness Checklist

- [ ] Complete component inventory scored via `modern-gov modernization-score`.
- [ ] All `@sitecore-jss/*` and `scjssconfig.json` dependencies scheduled for removal ahead of June 2026.
- [ ] Net-new MVC, `Glass.Mapper.Sc`, and `Sitecore.XConnect` patterns blocked in CI (`SC-003`–`SC-005`, `SC-010`).
- [ ] Authoring templates enforce mandatory alt text and heading hierarchy ahead of ADA Title II April 2027.
