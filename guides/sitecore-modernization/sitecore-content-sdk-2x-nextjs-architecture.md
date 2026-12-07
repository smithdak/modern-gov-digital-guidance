---
name: sitecore-content-sdk-2x-nextjs-architecture
description: Production Next.js App Router architecture with SitecoreAI Content SDK 2.x featuring Experience Edge caching, BFF secret isolation, and bounded GraphQL queries.
category: sitecore-modernization
guide-type: operational
roles: [dev, infra, qa, sec]
standards: [OWASP ASVS, NIST SP 800-53 SC-5/SC-7, WCAG 2.2 AA]
systems: [SitecoreAI, @sitecore-content-sdk/nextjs 2.x, Next.js App Router, Experience Edge]
experimentalGuide: false
last-verified: 2026-04-01
---

# SitecoreAI Content SDK 2.x & Next.js App Router Architecture

## When to Use

Use this architecture guide when designing or hardening modern Next.js App Router storefronts powered by `@sitecore-content-sdk/nextjs` 2.x and Sitecore Experience Edge for high-traffic public-sector portals.

## Recommended Operating Model & Implementation

1. **Default to React Server Components (RSC) & Zero Client Secret Exposure:** Fetch all Experience Edge GraphQL layouts and dictionaries strictly inside Server Components or Route Handler BFFs using server-only environment variables (`SITECORE_EDGE_CONTEXT_ID`, `JSS_EDITING_SECRET` server-only). Enforce `"import 'server-only'"` guards so bundler builds fail immediately if a client component tries importing Edge clients (`SC-006`, `SEC-009`).
2. **Enforce Bounded GraphQL Queries & Persistent Caching:** Every Experience Edge GraphQL query must specify explicit pagination limits (`first: 25`, `after: $cursor` — enforced by `SC-015`), fetch strictly needed fields (no over-fetching full descendant subtrees), and tag Next.js `fetch` cache entries (`next: { revalidate: 60, tags: ['route:/draw-results'] }`) paired with CDN `Cache-Control` headers ({{ GUIDE_REF('high-surge-edge-caching-bff-architecture') }}).
3. **Harden Editing Preview & On-Demand Revalidation Routes:** Lock down `/api/editing/*` and `/api/revalidate` with constant-time HMAC signature checks (`crypto.timingSafeEqual`), strict `ALLOWED_ORIGINS` CSP `frame-ancestors` strictly permitting the SitecoreAI authoring host, and rate limiting (`SEC-014`, `SC-007`). See {{ GUIDE_REF('nextjs-app-router-isr-preview-security') }}.
4. **Ship Lean, Accessible Client Bundles & Baseline Media Craft:**
   - Keep interactive client components small (`"use client"` leaf islands only), preferring native `<dialog>`, `<details>`, and CSS container queries (`@container`) over heavy client-side modal or JS resize-observer libraries.
   - Ban synchronous render-blocking third-party scripts (`SC-012`) and enforce mandatory alt-text guards on every media component (`SC-014`).
   - Optimize Core Web Vitals on CMS-driven routes: set `fetchpriority="high"` (and never `loading="lazy"`) on above-the-fold LCP hero `<Image>` components, declare explicit `width`/`height` or CSS `aspect-ratio` dimensions to prevent CLS (`<= 0.1`), and apply `content-visibility: auto` (with `contain-intrinsic-size`) on long off-screen CMS sections.
   - Preserve `bfcache` eligibility across storefront pages by using `pagehide` / `visibilitychange` telemetry hooks instead of legacy `unload` listeners.

## Anti-Patterns & Audit Findings

- **Calling Experience Edge Directly from Browser `useEffect` Hooks:** Exposes Edge identifiers, defeats CDN request collapsing during traffic spikes, slows Largest Contentful Paint (LCP), and burns Experience Edge rate quotas.
- **Lazy-Loading Above-the-Fold Hero Media or Omitting Dimensions:** Applying `loading="lazy"` to hero `<Image>` slots delays LCP, while missing intrinsic `width`/`height` or `aspect-ratio` causes severe layout shifts (`CLS > 0.1`) as Experience Edge assets resolve.
- **Attaching `unload` Listeners in Client Analytics Islands:** Disables browser `bfcache` on public portal pages, forcing full network re-fetches on every citizen Back/Forward navigation.
- **Wildcard `frame-ancestors *` to Fix Preview Mode:** Weakening CSP clickjacking defenses globally instead of allowing only the specific SitecoreAI authoring origin creates an OWASP ASVS V14.4 security finding.
- **Unbounded Recursive Navigation Queries:** Fetching the entire 10-level CMS content tree on every layout request causes GraphQL query timeouts and Experience Edge throttling under surge loads.

## Cross-Functional Team & Stakeholder Alignment

### Engineering Manager & Stakeholder Responsibilities

The Engineering Manager establishes clear performance and accessibility budgets (Core Web Vitals LCP `<= 2.5s`, CDN cache hit `>= 95%`, zero WCAG AA defects) as architectural non-negotiables with agency webmasters and marketing teams so third-party marketing pixels or heavy carousels never silently degrade public portal stability.

### Dev, QA, Infra & Sec Ownership Split

Dev authors RSC layouts, bounded GraphQL queries, server-only BFF facades, and accessible UI islands; QA runs Lighthouse/CWV budgets, `wcag-scan --level aa`, and 25x–50x surge tests; Infra tunes CDN cache keys, origin timeouts, and horizontal container autoscaling; Sec reviews CSP headers, HMAC webhook validation, cookie flags, and `Sec-GPC` privacy compliance.

### Stage Handoffs, Gates & Escalation Paths

Every new Content SDK component passes unit tests, `modern-gov scan --suite sitecore,security,wcag`, and preview-mode verification in staging before merging to `main`. Any GraphQL query exceeding 200ms p95 or failing `SC-015` pagination checks blocks release until redesigned with edge caching or pagination.

### Concrete Deliverables & Audit Artifacts

Deliverables include the documented Next.js App Router ADR, Experience Edge query catalog with explicit `first:` caps and cache-tag maps, CSP/security-header verification logs, and surge load-test evidence confirming `>= 95%` edge hit ratio.

## Verification & Readiness Checklist

- [ ] All Experience Edge fetches run strictly server-side (`server-only` enforced; zero `NEXT_PUBLIC_*` secrets).
- [ ] Every GraphQL query enforces explicit `first:` bounds and minimal field selection (`SC-015` clean).
- [ ] Revalidation and editing endpoints verify constant-time HMAC signatures (`SC-007`, `SEC-014`).
- [ ] Public routes emit explicit `s-maxage`, `stale-while-revalidate`, and `stale-if-error` headers (`SC-009`), preserve `bfcache` (`pagehide` instead of `unload`), and apply `fetchpriority="high"` + explicit aspect ratios on LCP hero images.
