---
name: sitecore-xp-to-sitecoreai-content-sdk-migration
description: Step-by-step migration playbook from legacy @sitecore-jss/* (EOL June 2026) and Sitecore XP to @sitecore-content-sdk/nextjs 2.x on SitecoreAI / XM Cloud.
category: sitecore-modernization
guide-type: operational
roles: [manager, dev, qa, infra, sec]
standards: [Sitecore Content SDK 2.x, OWASP ASVS, WCAG 2.2 AA]
systems: [SitecoreAI, XM Cloud, @sitecore-content-sdk/nextjs, Next.js App Router]
experimentalGuide: false
last-verified: 2026-04-01
---

# Migrating from Legacy JSS & Sitecore XP to SitecoreAI Content SDK 2.x

## When to Use

Use this operational playbook immediately if any agency repository still references `@sitecore-jss/*` (reaching end-of-life in June 2026), `scjssconfig.json`, legacy `@sitecore/engage` SDKs, or XP Layout Service adapters — and when planning wave migrations onto `@sitecore-content-sdk/nextjs` 2.x.

## Recommended Operating Model & Implementation

1. **Baseline Every Repository with `sitecore-scan`:** Run `modern-gov scan . --suite sitecore` to detect every `@sitecore-jss/*` dependency (`SC-001`), `scjssconfig.json` (`SC-002`), mixed `@sitecore/engage` import (`SC-008`), client-exposed API key (`SC-006`), and legacy MVC/Glass.Mapper/xConnect component (`SC-003`–`SC-005`, `SC-010`).
2. **Replace JSS Packages with `@sitecore-content-sdk/nextjs` 2.x:**
   - Remove all `@sitecore-jss/*` packages, `scjssconfig.json`, and legacy JSS CLI scaffolding plugins.
   - Install `@sitecore-content-sdk/nextjs` 2.x cleanly (pinned exact versions per `SEC-015`), adopting `sitecore.config.ts` and the Content SDK client factory connected exclusively to **Experience Edge** server-side.
   - Remove overlapping `@sitecore/engage` packages (`SC-008`) in favor of Content SDK 2.x's unified cloud events/personalization pipeline (respecting `Sec-GPC` opt-out signals per `SC-013`).
3. **Migrate Page Props, Sitemap, & Editing Preview Handlers:** Convert Pages Router JSS boilerplate (`sitecorePagePropsFactory`) incrementally toward Next.js App Router Server Components + Content SDK 2.x editing/metadata routes protected by server-side shared-secret/HMAC validation (`SC-007` / `SEC-014`).
4. **Decouple Domain Logic from Sitecore Field Shapes:** Wrap Content SDK field accessors inside strongly typed domain mappers with explicit alt-text validation (`SC-014`) so UI components stay clean, unit-testable, and WCAG 2.2 AA compliant.

## Anti-Patterns & Audit Findings

- **Keeping `@sitecore-jss/*` Alongside Content SDK 2.x in Production:** Maintaining both SDK trees inflates client JavaScript bundles, breaks hydration, and keeps EOL security risk past June 2026.
- **Exposing `SITECORE_EDGE_CONTEXT_ID` or API Keys via `NEXT_PUBLIC_*`:** Allowing browser clients to hit Experience Edge directly with privileged editing/preview keys violates secret-isolation controls (`SC-006`, `SEC-009`).
- **Skipping Editing Host Regression Verification:** Breaking Pages/Experience Editor metadata integration during SDK upgrades blocks communications staff from publishing urgent citizen notices.

## Cross-Functional Team & Stakeholder Alignment

### Engineering Manager & Stakeholder Responsibilities

The Engineering Manager prioritizes JSS-to-Content-SDK upgrades as top-WSJF Time Criticality (`20`) ahead of the June 2026 EOL date, securing dedicated Dev/QA sprint capacity and scheduling a brief content-author UAT preview window with the agency Communications team before swapping production routes.

### Dev, QA, Infra & Sec Ownership Split

Dev executes package migration, `sitecore.config.ts` setup, Server Component refactoring, and field-mapper unit tests; QA verifies Experience/Pages visual editing, responsive WCAG 2.2 AA compliance, and multi-route regression parity; Infra updates environment secrets in Key Vault/Secrets Manager and validates CDN routing/ISR caching; Sec audits HMAC preview webhooks, CSP headers, and SBOM deltas.

### Stage Handoffs, Gates & Escalation Paths

Migration PRs pass automated `sitecore-scan` (zero `SC-001`, `SC-002`, `SC-006`, `SC-008`), WCAG AA audit, and staging visual-editor smoke verification before release-gate review. Any legacy Sitecore module lacking an Experience Edge equivalent escalates immediately to Architecture Review for BFF API replacement.

### Concrete Deliverables & Audit Artifacts

Completed migration artifacts include the updated `package.json` & lockfile with zero `@sitecore-jss/*`, clean `sitecore-scan` + SBOM outputs, verified preview/revalidation HMAC test logs, and content-author editing sign-off notes.

## Verification & Readiness Checklist

- [ ] Zero `@sitecore-jss/*`, `scjssconfig.json`, or overlapping `@sitecore/engage` references remain.
- [ ] All Experience Edge queries execute server-side with zero `NEXT_PUBLIC_*` secret leakage.
- [ ] Content SDK editing/preview and ISR revalidation routes enforce HMAC/constant-time verification.
- [ ] Authoring preview, sitemap, robots, and 301/308 redirects verified end to end in staging.
