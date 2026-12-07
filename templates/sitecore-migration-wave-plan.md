# Sitecore XP 10.4 -> SitecoreAI (Content SDK 2.x) Migration Wave Plan

- **Program Horizon:** Through Q3 2027 (Completed ahead of Dec 2027 XP 10.4 LTS mainstream end; JSS upgraded prior to June 2026)
- **Architecture Pattern:** Strangler-Fig via CDN/WAF Path Routing + Next.js App Router BFF + Experience Edge

## Wave Sequencing Overview

| Wave | Scope & Representative Journeys | Complexity Band | Target PI | Dependencies | Exit Criteria |
|---|---|---|---|---|---|
| **Wave 1** | Static/informational pages, JSS -> Content SDK 2.x package migration, edge routing facade | 1–35 | PI 1–2 | CDN/WAF routing rules | >=95% edge cache hit, zero `@sitecore-jss/*` |
| **Wave 2** | Shared content templates, authoring governance with mandatory alt text, composable search | 36–60 | PI 2–3 | Content editor training | WCAG 2.2 AA CI pass, serialization CI/CD live |
| **Wave 3** | High-surge draw/event pages, retailer/service locators, authenticated BFF integrations | 61–82 | PI 3–4 | WLA-SCS / GovRAMP boundary review | 10x–50x surge soak test pass, 0 Critical/High CVEs |
| **Wave 4** | Legacy xConnect/xDB sunset, compliance archival, DNS cutover, XP 10.4 decommission | 83–100 | PI 5 | 30-day zero-traffic audit | Legacy CD/CM decommissioned, cloud spend reclaimed |

## Component Inventory Summary

Attach CSV output from `modern-gov modernization-score <sitecore-inventory.csv>`.

## Risk & Coexistence Guardrails

- Never mix legacy `@sitecore/engage` with Content SDK 2.x unified personalization in the same Next.js app.
- Protect revalidation and editing preview webhooks with constant-time HMAC validation and rate limits.
- Maintain redirect parity (301/308) and sitemap integrity across every cutover wave.
