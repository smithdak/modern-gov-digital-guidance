---
name: event-driven-draw-and-state-workflows
description: Tamper-evident, idempotent event-driven architectures for high-integrity draw result publication, claim status notifications, and asynchronous citizen workflows.
category: architecture-engineering
guide-type: architecture
roles: [dev, infra, sec, qa]
standards: [WLA-SCS:2024 G.4/A.8.15, NIST SP 800-53 AU-9/SI-7, OWASP ASVS]
systems: [Azure Service Bus, Event Grid, AWS SQS/SNS, Next.js ISR, .NET]
experimentalGuide: false
last-verified: 2026-04-01
---

# Event-Driven Draw & High-Integrity State Workflows

## When to Use

Use this architecture for high-integrity public-sector workflows where publication accuracy, cryptographic auditability, ordering, and fan-out resilience are mission-critical — including official lottery draw result publication, prize/claim status notifications, benefit eligibility updates, and cache invalidation pipelines.

## Recommended Operating Model & Implementation

1. **Separate Authoritative Publication from Public Read Fan-Out:** Authoritative draw or eligibility records originate inside a tightly segmented, WLA-SCS:2024 / NIST-controlled backend. Upon verified dual-control sign-off, publish a cryptographically signed immutable event (`eventId`, `occurredAtUtc`, `schemaVersion`, `payloadHash`, `signature`) to a durable message bus (Azure Service Bus / Event Grid or AWS SNS/SQS).
2. **Enforce Outbox Pattern & Idempotent Consumers:** Persist domain state changes and outbound event records in a single ACID database transaction (Transactional Outbox) so neither partial writes nor lost events occur. Every downstream consumer (static JSON publisher, Next.js ISR revalidator, search indexer, citizen alert worker) deduplicates by `eventId` so replay never corrupts public displays.
3. **Verify Signature & Schema Before Public Cache Purge:** Before invalidating CDN/ISR edge caches (`SC-007` / `SEC-014`), consumers verify payload HMAC/asymmetric signature, monotonic sequence/timestamp (preventing stale replay overwrite), and strict JSON schema conformance.
4. **Route Poison Messages to Monitored Dead-Letter Queues (DLQs):** Never silently drop failed events or spin infinite retry loops. Alert SRE/on-call immediately whenever DLQ depth `> 0` with deterministic replay tooling.

## Anti-Patterns & Audit Findings

- **Polling Regulated Databases Directly from Public Web Frontends:** Tightly coupling public portal renders to authoritative gaming/benefit databases exposes regulated systems to internet surge spikes and violates WLA-SCS:2024 zone isolation.
- **Unauthenticated Webhooks Triggering Public Content Updates:** Accepting unsigned POST requests to publish results or purge caches permits cache-flooding DoS or spoofed content injection (`SEC-014`, `SC-007`).
- **Missing Replay Protection:** Allowing out-of-order delayed webhooks to overwrite newer draw results with older payloads creates severe public-trust incidents.

## Cross-Functional Team & Stakeholder Alignment

Dev implements transactional outbox producers, signature verification, and idempotent consumers; Sec audits cryptographic signing key rotation, WLA-SCS:2024 tamper-evident audit trails, and network isolation between draw engines and web DMZs; Infra configures durable topics, DLQ alerts, and regional failover; QA tests duplicate delivery, out-of-order replay, and surge publication latency end to end.

## Verification & Readiness Checklist

- [ ] State publication uses Transactional Outbox with signed, versioned, immutable event envelopes.
- [ ] All consumers are provably idempotent and reject out-of-order stale events via monotonic sequence checks.
- [ ] Webhook/revalidation consumers enforce constant-time cryptographic verification (`SEC-014`, `SC-007`).
- [ ] Dead-letter queues have active alerting, documented replay runbooks, and tamper-evident audit logs.
