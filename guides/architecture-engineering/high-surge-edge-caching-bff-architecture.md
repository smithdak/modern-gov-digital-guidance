---
name: high-surge-edge-caching-bff-architecture
description: Surviving 10x-50x jackpot and public-event traffic spikes using multi-tier CDN edge caching, stale-while-revalidate, ISR, and secret-isolating BFF APIs.
category: architecture-engineering
guide-type: architecture
roles: [dev, infra, sec, qa]
standards: [NIST SP 800-53 SC-5/SC-7, WLA-SCS:2024 A.8.6, OWASP ASVS]
systems: [Next.js App Router, CDN, WAF, Sitecore Experience Edge, Redis]
experimentalGuide: false
last-verified: 2026-04-01
---

# High-Surge Edge Caching & BFF Architecture

## When to Use

Use this architecture for citizen portals exposed to sudden, massive traffic spikes — such as record lottery jackpots, draw-night results publication, emergency benefit windows, or statewide press announcements where concurrent traffic jumps 10x to 50x within seconds.

## Recommended Operating Model & Implementation

1. **Enforce an Edge-First Read Path (`>= 95%` Cache Hit Target):** Serve all public pages and draw/results payloads from CDN edge PoPs using explicit HTTP caching directives:
   ```http
   Cache-Control: public, s-maxage=30, stale-while-revalidate=300, stale-if-error=3600
   ```
   - `s-maxage=30` collapses 50,000 concurrent citizen refreshes per minute into ~1 origin revalidation per PoP.
   - `stale-while-revalidate` serves instant responses while refreshing asynchronously in the background.
   - `stale-if-error` guarantees citizens still read last-known-good results even if an upstream origin hiccups.
2. **Isolate Upstream Credentials in a Server-Side BFF Layer:** Never ship Sitecore Experience Edge tokens, backend API keys, or internal agency endpoints in browser JavaScript (`NEXT_PUBLIC_*` secret exposure flagged by `SEC-009` and `SC-006`). Route dynamic lookups through a thin Next.js / .NET BFF that validates input, enforces rate limits, strips internal headers, and attaches server-side credentials from Key Vault / Secrets Manager.
3. **Eliminate Cache-Busting Anti-Patterns:** Strip unnecessary query parameters (`utm_*`, `fbclid`) and session cookies from CDN cache keys on public routes so bots or marketing links cannot force origin cache misses (cache-bypass DDoS).
4. **Use Event-Driven On-Demand Revalidation with HMAC Verification:** When an official draw result publishes, trigger an HMAC-signed webhook (`SC-007` / `SEC-014`) to purge/revalidate targeted cache tags immediately rather than setting `Cache-Control: no-store` on public pages.
5. **Preserve `bfcache` & Surge-Safe Speculation Rules:**
   - Keep public surge pages eligible for browser Back/Forward Cache (`bfcache`) by avoiding legacy `unload` listeners and `Cache-Control: no-store` on public routes — instant Back/Forward navigations consume **zero** CDN or origin capacity during peak draw spikes.
   - Guard `<script type="speculationrules">` prefetch/prerender rules so they never amplify 10x–50x jackpot surges: restrict any speculation rules to edge-cacheable public GET routes with `eagerness: "conservative"` (or disable speculative prerendering via feature flag during elevated surge windows).

## Anti-Patterns & Audit Findings

- **Uncached Dynamic SSR on Homepage or Draw Results:** Setting `dynamic = 'force-dynamic'` or `Cache-Control: no-store` on public high-traffic routes guarantees origin exhaustion during draw-night surges (detected by `SC-009`) and breaks `bfcache`.
- **Eager Speculation Rules Prerendering During Peak Jackpots:** Using `eagerness: "eager"` or `"moderate"` across dense link lists multiplies synthetic traffic against origin/CDN during 10x–50x spikes.
- **Leaking Session Cookies onto Public Cached Routes:** Including `Set-Cookie` headers on anonymous public pages disables CDN caching silently or risks cross-user cache poisoning.
- **Unbounded Client Polling Loops:** Polling `/api/results` every 2 seconds from 200,000 open browser tabs multiplies origin load unnecessarily; add jittered intervals (`>= 30s`) backed by edge-cached JSON endpoints.

## Cross-Functional Team & Stakeholder Alignment

Dev implements strict cache-control headers, request collapsing, and BFF secret isolation; Infra configures CDN cache-key normalization, origin shields, and WAF rate limiting ({{ GUIDE_REF('cdn-waf-bot-defense-peak-surge-survival') }}); QA validates cache-hit ratios and p95/p99 latency at 25x–50x multipliers ({{ GUIDE_REF('jackpot-surge-load-soak-chaos-testing') }}); Sec verifies zero PII leakage into shared CDN caches and constant-time HMAC validation on purge webhooks.

## Verification & Readiness Checklist

- [ ] Public surge routes return `s-maxage`, `stale-while-revalidate`, and `stale-if-error` headers.
- [ ] Public routes preserve `bfcache` eligibility (no `unload` listeners) and restrict Speculation Rules to `eagerness: "conservative"` (or disable during surge mode).
- [ ] CDN cache keys normalize/strip marketing query params and ignore anonymous cookies.
- [ ] Zero privileged API keys or upstream tokens appear in client bundles (`SEC-009`, `SC-006` clean).
- [ ] On-demand cache purge/revalidation endpoints enforce HMAC signatures and rate limits.
