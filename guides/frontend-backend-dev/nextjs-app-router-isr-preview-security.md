---
name: nextjs-app-router-isr-preview-security
description: Hardening Next.js App Router citizen portals including HMAC-verified ISR/preview endpoints, strict CSP/cookie flags, SSRF prevention, and safe DOM rendering.
category: frontend-backend-dev
guide-type: playbook
roles: [dev, sec, qa, infra]
standards: [OWASP ASVS V3/V4/V14, NIST SP 800-53 SC-8/SC-18, WCAG 2.2 AA]
systems: [Next.js App Router, React Server Components, Node.js, Edge CDN]
experimentalGuide: false
last-verified: 2026-04-01
---

# Next.js App Router ISR, Preview & Frontend Security

## When to Use

Use this guide when building or auditing Next.js App Router applications serving public-sector websites, SitecoreAI Content SDK 2.x storefronts, or authenticated citizen portals.

## Recommended Operating Model & Implementation

1. **Protect On-Demand Revalidation & Draft/Preview Mode with HMAC:** Any `/api/revalidate` or `/api/draft` Route Handler MUST verify a shared secret via HMAC-SHA256 using `crypto.timingSafeEqual`, enforce timestamp freshness (`<= 5 minutes` replay window), validate target paths against an allowlist regex (preventing open redirect or arbitrary path cache thrashing), and never accept secrets in URL query strings where proxy logs capture them (`SEC-014`, `SC-007`).
2. **Harden HTTP Security Headers & Session Cookies:** Configure strict headers in `next.config` or middleware:
   - Nonce-based `Content-Security-Policy` without `'unsafe-eval'`, `'unsafe-hashes'`, `data:` script sources, or wildcard `'script-src *'` (`SEC-010`).
   - `Cross-Origin-Opener-Policy: same-origin` (isolates top-level browsing context against cross-origin XS-Leaks and Spectre-class window-opener attacks), `Strict-Transport-Security: max-age=63072000; includeSubDomains; preload`, `X-Content-Type-Options: nosniff`, `Referrer-Policy: strict-origin-when-cross-origin`.
   - All auth/session cookies set with `HttpOnly; Secure; SameSite=Lax` (or `Strict`) (`SEC-013`).
3. **Prevent SSRF & DOM XSS:**
   - Never pass raw user query/body URLs directly to server-side `fetch()` (`SEC-007`); resolve against explicit allowlisted upstream base URLs and block link-local/metadata IP ranges (`169.254.169.254`).
   - Avoid `dangerouslySetInnerHTML`, `innerHTML`, `document.writeln`, and unsanitized `createContextualFragment` (`SEC-001`); render structured React components or sanitize untrusted CMS rich text with an audited allowlist sanitizer on the server.
4. **Configure Explicit ISR, `bfcache` & Speculation Rules:**
   - Export explicit `revalidate` intervals and CDN `Cache-Control` headers on public draw/results pages (`SC-009`) while marking authenticated citizen routes `private, no-store` so shared CDN PoPs never cache personal data.
   - Preserve Back/Forward Cache (`bfcache`) eligibility on public read pages: never attach legacy `unload` event listeners (use `pagehide` or `visibilitychange` instead) and avoid unnecessary `no-store` directives on non-sensitive public pages.
   - Where using the Speculation Rules API (`<script type="speculationrules">`) for instant navigation, limit rules strictly to idempotent, cacheable public GET routes with conservative `eagerness` (`"conservative"`), and explicitly exclude authenticated, PII-bearing, or mutating endpoints.
5. **Enforce Core Web Vitals Budgets (`LCP`, `INP`, `CLS`):**
   - **LCP (`<= 2.5s`):** Set `fetchpriority="high"` on above-the-fold hero images/media (never `loading="lazy"` on LCP assets) and eliminate render-blocking scripts (`SC-012`).
   - **INP (`<= 200ms`):** Keep client JavaScript islands lean and yield long main-thread tasks using `scheduler.yield()` so citizen interactions remain responsive on mid-tier mobile devices.
   - **CLS (`<= 0.1`):** Declare explicit `width`/`height` (or CSS `aspect-ratio`) on all media/embeds and apply `content-visibility: auto` (with `contain-intrinsic-size`) to off-screen lists and long sections.

## Anti-Patterns & Audit Findings

- **Passing Revalidation Secrets in Query Parameters (`?secret=xyz`):** Query strings leak into CDN logs, browser history, and APM telemetry; send HMAC signatures in dedicated HTTP headers (`X-Signature-256`).
- **Enabling Draft Mode Without Strict Origin & Cookie Expiration:** Leaving unbounded draft cookies active exposes unpublished agency announcements or unapproved jackpot press drafts.
- **Prefixing Server Secrets with `NEXT_PUBLIC_`:** Anything prefixed `NEXT_PUBLIC_` is inlined verbatim into client JavaScript bundles visible to every visitor (`SEC-009`, `SC-006`).
- **Attaching `unload` Listeners or Eager Speculative Prerendering on Auth Routes:** Legacy `unload` handlers disqualify pages from `bfcache`, while aggressive speculation rules on session/stateful routes trigger unintended mutations or origin surges.

## Cross-Functional Team & Stakeholder Alignment

Dev builds reusable HMAC middleware, CSP nonce and COOP header helpers, strict `server-only` data modules, and CWV-budgeted components; Sec verifies header posture, SSRF allowlists, and secret scans in CI; QA validates both public cached/`bfcache`-eligible paths and authenticated `private, no-store` flows alongside Core Web Vitals (`LCP <= 2.5s`, `INP <= 200ms`, `CLS <= 0.1`) and WCAG 2.2 AA compliance; Infra validates CDN respects `Vary` and `private` cache directives cleanly.

## Verification & Readiness Checklist

- [ ] `/api/revalidate` and `/api/draft` enforce constant-time HMAC signatures and path allowlists.
- [ ] CSP avoids `unsafe-eval`, `unsafe-hashes`, and wildcard/`data:` scripts; `Cross-Origin-Opener-Policy: same-origin` is emitted; auth cookies set `HttpOnly; Secure; SameSite`.
- [ ] Zero `NEXT_PUBLIC_*` privileged credentials and zero unsanitized DOM XSS sinks (`SEC-001`, `SEC-009`).
- [ ] Authenticated pages emit `Cache-Control: private, no-store`; public surge pages emit `s-maxage` and remain `bfcache`-eligible (zero `unload` listeners).
- [ ] Core Web Vitals budgets (`LCP <= 2.5s`, `INP <= 200ms`, `CLS <= 0.1`) and conservative public-only Speculation Rules posture are verified.
