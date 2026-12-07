---
name: gov-sitecore-and-app-engineering
description: Software & Sitecore Engineer skill for XP 10.4 LTS hardening, SitecoreAI Content SDK 2.x migration, Next.js App Router BFFs, .NET APIs, ADRs, and surge edge caching.
metadata:
  version: 1.0.0
  category: sitecore-app-engineering
  roles: [dev]
---

# Public-Sector Sitecore & Application Engineering Skill

Activate this skill when maintaining Sitecore XP 10.4 LTS, migrating legacy `@sitecore-jss/*` (EOL June 2026) to `@sitecore-content-sdk/nextjs` 2.x on SitecoreAI / XM Cloud, designing Next.js App Router / .NET BFF architectures, writing ADRs, or building edge-cached high-surge citizen endpoints.

## Primary Commands & Reference Guides

```bash
node skills/modern-gov-digital-guidance/modern-gov.mjs scan <target> --suite sitecore,security
node skills/modern-gov-digital-guidance/modern-gov.mjs modernization-score <sitecore-inventory.csv>
node skills/modern-gov-digital-guidance/modern-gov.mjs doctor <workspace-dir>
node skills/modern-gov-digital-guidance/modern-gov.mjs retrieve "Sitecore Content SDK 2.x Next.js App Router BFF Experience Edge caching" --role dev
```

## Core Engineering Guardrails

1. **Zero Legacy JSS / MVC / xConnect Regressions:** Never introduce `@sitecore-jss/*`, `scjssconfig.json`, `@Html.Sitecore()`, `Glass.Mapper.Sc`, `Sitecore.Context.Item`, `Sitecore.XConnect`, or legacy Boxever scripts. Never mix `@sitecore/engage` alongside `@sitecore-content-sdk`.
2. **Isolate Secrets Strictly Server-Side:** Fetch Experience Edge GraphQL strictly inside Next.js Server Components or BFF Route Handlers (`server-only`); never expose keys via `NEXT_PUBLIC_*` (`SC-006`, `SEC-009`).
3. **Protect Preview/Revalidation & Bound GraphQL Queries:** Validate `/api/revalidate` and editing webhooks with constant-time HMAC signatures (`SC-007`, `SEC-014`); enforce pagination (`first:`) on Experience Edge queries (`SC-015`).
4. **Engineer Surge Caching & Privacy by Default:** Emit `s-maxage`, `stale-while-revalidate`, and `stale-if-error` on public draw/results endpoints (`SC-009`), honor `Sec-GPC: 1` (`SC-013`), validate media alt text (`SC-014`), and eliminate raw PII logging (`SEC-016`).
