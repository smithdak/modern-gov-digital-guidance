---
name: frontend-backend-dev
description: Engineering hub for modern .NET API hardening, Next.js App Router ISR/preview security, and CCPA/CPRA privacy engineering across citizen portals.
category: frontend-backend-dev
guide-type: hub
roles: [dev, qa, sec]
standards: [OWASP ASVS, NIST SP 800-53, CCPA/CPRA, WCAG 2.2 AA]
systems: [.NET 8/9, C#, Next.js App Router, TypeScript]
experimentalGuide: false
last-verified: 2026-04-01
---

# Frontend & Backend Public-Sector Engineering Hub

## When to Use

Use this hub as the day-to-day code craft reference for Software Engineers delivering modern Next.js App Router frontends, .NET/C# citizen APIs, and privacy-respecting telemetry on regulated public-sector portals.

## Recommended Operating Model & Implementation

1. **Harden .NET / C# Services Continuously:** Keep services on active .NET LTS releases, enforce parameterized queries (`SEC-003`), strict TLS validation (`SEC-012`), PII-redacting structured logging (`SEC-016`), and resilient HTTP clients per {{ GUIDE_REF('dotnet-modernization-and-api-hardening') }}.
2. **Secure Next.js App Router Rendering & Revalidation:** Isolate secrets in Server Components/Route Handlers, protect ISR and preview endpoints with constant-time HMAC verification (`SEC-014`, `SC-007`), enforce strict CSP/COOP/cookie flags (`SEC-010`, `SEC-013`), and prevent DOM XSS (`SEC-001`) per {{ GUIDE_REF('nextjs-app-router-isr-preview-security') }}.
3. **Apply Baseline Web Platform & Core Web Vitals Craft:** Prefer native HTML/CSS platform primitives (`<dialog>`, `popover`, `inert`, `color-scheme: light dark`, `scroll-padding-top`, `forced-colors`) over heavy JS widgets, enforce CWV budgets (`LCP <= 2.5s`, `INP <= 200ms`, `CLS <= 0.1`), keep public pages `bfcache`-friendly (use `pagehide` instead of `unload`; avoid unnecessary `no-store` on public read pages), and eliminate synchronous render-blocking scripts (`SC-012`).
4. **Engineer Citizen Privacy by Default (CCPA/CPRA & `Sec-GPC`):** Honor browser Global Privacy Control (`Sec-GPC: 1`) headers automatically (`SC-013`), minimize collected PII, and redact sensitive fields prior to logging or analytics emission per {{ GUIDE_REF('secure-state-privacy-ccpa-cpra-engineering') }}.
5. **Verify Locally Before Every Commit:** Run `modern-gov scan . --suite security,sitecore,wcag` locally so security, accessibility, and EOL defects never reach shared pull requests.

## Anti-Patterns & Audit Findings

- **Using `innerHTML` or `dangerouslySetInnerHTML` on Unsanitized CMS/API Strings:** Direct DOM XSS sinks (`SEC-001`) are a top penetration-test finding; prefer structured JSX/DOM API construction (`createElement` / `textContent`).
- **Floating Wildcard Package Versions:** Shipping `*` or `latest` dependencies in `package.json` or `.csproj` (`SEC-015`) breaks deterministic builds and introduces unvetted supply-chain risk.
- **Synchronous Third-Party Scripts & Custom Overlay Workarounds:** Blocking `<head>` scripts (`SC-012`) and custom `z-index` modal/focus-trap scripts degrade `LCP`/`INP` and break keyboard/screen-reader accessibility compared to native `<dialog>` and `popover`.
- **Logging Raw Citizen Request Bodies:** Dumping full HTTP payloads into Application Insights or CloudWatch exposes claimant SSNs, emails, and auth tokens (`SEC-016`).

## Cross-Functional Team & Stakeholder Alignment

Dev enforces clean automated linters, Baseline web platform standards, type checks, and scanner gates inside every PR; QA pairs on contract tests, CWV budgets, and WCAG 2.2 AA component verification; Sec defines reusable input-validation, header, and logging middleware templates so secure engineering is the path of least resistance for every feature developer.

## Verification & Readiness Checklist

- [ ] Zero `SEC-001`–`SEC-018` findings across `.cs`, `.ts`, `.tsx`, `package.json`, and `.csproj` files.
- [ ] All public portals honor `Sec-GPC: 1` privacy signals, declare `color-scheme: light dark`, and enforce strict CSP/cookie headers.
- [ ] Core Web Vitals (`LCP <= 2.5s`, `INP <= 200ms`, `CLS <= 0.1`), `bfcache` eligibility, native `<dialog>`/`popover`/`inert` patterns, and zero render-blocking scripts (`SC-012`) are verified.
- [ ] All backend services run on supported LTS runtimes with deterministic pinned dependency lockfiles.
- [ ] Structured logs redact all citizen PII, credentials, and session identifiers automatically.
