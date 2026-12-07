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
   - Nonce-based `Content-Security-Policy` without `'unsafe-eval'` or wildcard `'script-src *'` (`SEC-010`).
   - `Strict-Transport-Security: max-age=63072000; includeSubDomains; preload`, `X-Content-Type-Options: nosniff`, `Referrer-Policy: strict-origin-when-cross-origin`.
   - All auth/session cookies set with `HttpOnly; Secure; SameSite=Lax` (or `Strict`) (`SEC-013`).
3. **Prevent SSRF & DOM XSS:**
   - Never pass raw user query/body URLs directly to server-side `fetch()` (`SEC-007`); resolve against explicit allowlisted upstream base URLs and block link-local/metadata IP ranges (`169.254.169.254`).
   - Avoid `dangerouslySetInnerHTML` and `innerHTML` (`SEC-001`); render structured React components or sanitize untrusted CMS rich text with an audited allowlist sanitizer on the server.
4. **Configure Explicit ISR & Surge Cache Directives:** Export explicit `revalidate` intervals and CDN `Cache-Control` headers on public draw/results pages (`SC-009`) while marking authenticated citizen routes `private, no-store` so shared CDN PoPs never cache personal data.

## Anti-Patterns & Audit Findings

- **Passing Revalidation Secrets in Query Parameters (`?secret=xyz`):** Query strings leak into CDN logs, browser history, and APM telemetry; send HMAC signatures in dedicated HTTP headers (`X-Signature-256`).
- **Enabling Draft Mode Without Strict Origin & Cookie Expiration:** Leaving unbounded draft cookies active exposes unpublished agency announcements or unapproved jackpot press drafts.
- **Prefixing Server Secrets with `NEXT_PUBLIC_`:** Anything prefixed `NEXT_PUBLIC_` is inlined verbatim into client JavaScript bundles visible to every visitor (`SEC-009`, `SC-006`).

## Cross-Functional Team & Stakeholder Alignment

Dev builds reusable HMAC middleware, CSP nonce helpers, and strict `server-only` data modules; Sec verifies header posture, SSRF allowlists, and secret scans in CI; QA validates both public cached paths and authenticated `private, no-store` flows alongside WCAG 2.2 AA compliance; Infra validates CDN respects `Vary` and `private` cache directives cleanly.

## Verification & Readiness Checklist

- [ ] `/api/revalidate` and `/api/draft` enforce constant-time HMAC signatures and path allowlists.
- [ ] CSP avoids `unsafe-eval` and wildcard scripts; auth cookies set `HttpOnly; Secure; SameSite`.
- [ ] Zero `NEXT_PUBLIC_*` privileged credentials and zero unsanitized DOM XSS sinks (`SEC-001`, `SEC-009`).
- [ ] Authenticated pages emit `Cache-Control: private, no-store`; public surge pages emit `s-maxage`.
