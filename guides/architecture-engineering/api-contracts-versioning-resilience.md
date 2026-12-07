---
name: api-contracts-versioning-resilience
description: Designing resilient, schema-governed REST and GraphQL API contracts with explicit timeouts, circuit breakers, idempotency, and graceful degradation.
category: architecture-engineering
guide-type: architecture
roles: [dev, qa, infra, sec]
standards: [OWASP API Security Top 10, OWASP ASVS V13, NIST SP 800-53 SI-10]
systems: [.NET 8/9, Next.js, OpenAPI 3.1, GraphQL Experience Edge]
experimentalGuide: false
last-verified: 2026-04-01
---

# API Contracts, Versioning & Upstream Resilience

## When to Use

Use this guide whenever building or integrating BFF endpoints, .NET citizen APIs, Sitecore Experience Edge GraphQL queries, or external agency/gaming-vendor REST feeds where breaking schema changes or slow upstream systems could cascade into portal-wide outages.

## Recommended Operating Model & Implementation

1. **Contract-First Schema Governance:** Publish versioned OpenAPI 3.1 specs for REST APIs and pinned persisted/bounded GraphQL queries for Experience Edge (`SC-015` enforces pagination bounds like `first: 25` and depth limits). Run automated contract tests in CI ({{ GUIDE_REF('shift-left-test-pyramid-contract-testing') }}) so breaking field removals fail builds before staging.
2. **Additive, Non-Breaking Versioning:** Prefer additive schema evolution (new optional fields) over churn. When breaking changes are unavoidable, version explicitly via URL prefix (`/v1/`, `/v2/`) with a minimum 180-day deprecation notice (`Deprecation` and `Sunset` HTTP headers) for partner consumers.
3. **Mandatory Resilience Guardrails on Every Outbound Call:**
   - **Tight Budgets:** Connect timeout `<= 1.5s`, total request timeout `<= 4s` for interactive citizen calls.
   - **Bounded Retries with Exponential Backoff + Jitter:** Retry strictly idempotent `GET`/idempotency-key operations max 2 times on `429`/`502`/`503`/`504` — never blind retry storms during origin brownouts.
   - **Circuit Breakers & Bulkheads:** Trip fast when an upstream partner exceeds 50% error rate over 10 seconds and serve graceful fallback copy or cached stale data without blocking unrelated portal features.
4. **RFC 9457 Problem Details & Strict Input Validation:** Return standardized `application/problem+json` error payloads with correlation IDs (never raw stack traces or SQL exceptions) and validate every input schema server-side against allowlists.

## Anti-Patterns & Audit Findings

- **Infinite Default HTTP Timeouts:** Leaving .NET `HttpClient` at its 100-second default timeout ties up thread pools and triggers complete BFF collapse when one downstream agency API slows down.
- **Unbounded GraphQL Queries:** Allowing arbitrary query depth or missing `first:` pagination limits exposes public Experience Edge / BFF GraphQL gateways to complexity DoS attacks (`SC-015`).
- **Leaking Internal Stack Traces or PII in Error Responses:** Exposing exception details assists attackers in reconnaissance and violates OWASP ASVS V7/V13 and NIST SI-11.

## Cross-Functional Team & Stakeholder Alignment

Dev owns OpenAPI/GraphQL contracts and resilience policies (Polly in .NET, AbortSignal timeouts in Node/Next.js); QA builds consumer-driven contract suites and fault-injection chaos checks; Infra monitors upstream dependency latency histograms in OpenTelemetry; Sec audits schema validation, object-level authorization (BOLA prevention), and error sanitization.

## Verification & Readiness Checklist

- [ ] Every public and partner API has a versioned OpenAPI 3.1 or bounded GraphQL contract in Git.
- [ ] All outbound HTTP calls configure explicit timeouts, circuit breakers, and jittered retries.
- [ ] Write endpoints require `Idempotency-Key` headers where duplicate submission causes financial or state harm.
- [ ] Error payloads follow RFC 9457 with correlation IDs and zero stack-trace or PII disclosure.
