---
name: strangler-fig-legacy-portal-modernization
description: Zero-downtime Strangler-Fig pattern for migrating monolithic Sitecore XP and legacy .NET portals to modern composable architectures behind a CDN/WAF router.
category: strategy-modernization
guide-type: architecture
roles: [manager, dev, infra, qa, sec]
standards: [NIST SP 800-53 SC-7, WLA-SCS:2024, ADA Title II]
systems: [Azure Front Door, CloudFront, Cloudflare, Sitecore XP 10.4, Next.js]
experimentalGuide: false
last-verified: 2026-04-01
---

# Strangler-Fig Legacy Portal Modernization

## When to Use

Use the Strangler-Fig pattern whenever replacing a high-traffic legacy web portal (such as Sitecore XP 10.4 MVC/JSS or legacy monolithic ASP.NET apps) where citizens expect 99.95%+ availability and big-bang cutovers carry unacceptable operational or political risk.

## Recommended Operating Model & Implementation

1. **Place a Programmable Edge Router in Front of Both Stacks:** Route all public apex traffic through a managed CDN/WAF (Azure Front Door, AWS CloudFront, or Cloudflare) acting as the single TLS/WAF termination point. Default routes continue pointing to the legacy origin while migrated URL prefixes (`/news/*`, `/draw-results/*`, `/about/*`) route cleanly to the modern Next.js / SitecoreAI Content SDK 2.x origin.
2. **Share Design System Tokens & Header/Footer Contracts:** Maintain visual and accessibility parity (WCAG 2.2 AA navigation landmarks, skip links, focus styles) across legacy and modern routes so citizens never experience jarring chrome shifts mid-journey.
3. **Sequence Waves by Risk & Surge Benefit:** Use `modern-gov modernization-score <sitecore-inventory.csv>` to group components into four waves:
   - **Wave 1 (Quick Wins):** High-read, low-integration informational pages and JSS-to-Content-SDK upgrades.
   - **Wave 2 (Core Templates & Search):** Shared templates, accessible authoring workflows, composable search.
   - **Wave 3 (High-Surge & Regulated Flows):** Edge-cached draw/event feeds and BFF-isolated citizen lookup/claim endpoints ({{ GUIDE_REF('high-surge-edge-caching-bff-architecture') }}).
   - **Wave 4 (Decommission):** Final xConnect/xDB removal, 301/308 redirect mapping, and legacy origin shutdown ({{ GUIDE_REF('legacy-sunsetting-data-migration-cutover') }}).
4. **Maintain Instant Edge Rollback:** Keep every newly migrated route toggleable back to the legacy origin within `< 2 minutes` via IaC-managed routing rules outside draw/event freeze windows.

## Anti-Patterns & Audit Findings

- **Shared Mutable Session State Across Old & New Origins:** Coupling Next.js SSR directly to legacy Sitecore XP ASP.NET session cookies recreates monolithic fragility; isolate state behind stateless signed tokens or API BFF boundaries.
- **Unmapped Redirects Breaking Bookmarks & Search Engines:** Dropping legacy URL structures during wave cutovers breaks citizen bookmarks, agency printed materials, and statutory accessibility disclosures.
- **Migrating the Hardest Regulated Workflow First:** Starting Wave 1 with an authenticated claim portal coupled to xConnect stalls momentum for quarters instead of proving the CI/CD, WAF, and accessibility pipeline on simpler routes first.

## Cross-Functional Team & Stakeholder Alignment

Engineering Manager schedules one verifiable wave cutover per Program Increment so executive sponsors see tangible citizen improvements and reduced legacy exposure every quarter. Infra manages CDN routing rules and synthetic health probes in Terraform/Bicep; Dev builds decoupled Next.js App Router slices; QA runs side-by-side WCAG 2.2 AA and redirect parity checks; Sec validates unified WAF, CSP, and session boundaries across both origins.

## Verification & Readiness Checklist

- [ ] Edge router cleanly routes traffic by path prefix with instant IaC rollback capability.
- [ ] Header, footer, landmarks, and accessibility behavior match across legacy and modern routes.
- [ ] All legacy URLs have verified 301/308 redirect coverage and automated regression tests.
- [ ] Each migrated wave carries an explicit legacy retirement milestone rather than indefinite dual-running.
