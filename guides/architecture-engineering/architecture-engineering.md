---
name: architecture-engineering
description: Architecture hub for high-integrity public-sector portals covering ADRs, C4 modeling, edge-cached BFF design, resilient API contracts, and event-driven state workflows.
category: architecture-engineering
guide-type: hub
roles: [manager, dev, infra, sec]
standards: [NIST SP 800-53 SA-8, WLA-SCS:2024, OWASP ASVS]
systems: [Next.js, .NET, Azure, AWS, CDN, Event Bus]
experimentalGuide: false
last-verified: 2026-04-01
---

# Public-Sector Architecture & Engineering Hub

## When to Use

Use this hub as the technical north star when designing net-new capabilities or modernizing existing citizen portals that combine public high-surge read workloads (draw results, benefit announcements, service locators) with regulated, auditable transactional APIs.

## Recommended Operating Model & Implementation

1. **Govern Architectural Choices Lightly & Transparently:** Record every material design decision (data boundaries, SDK choices, caching tiers, auth flows) in version-controlled Architecture Decision Records paired with C4 diagrams via {{ GUIDE_REF('adr-c4-architecture-review-boards') }}.
2. **Isolate Secrets & Absorb Traffic Surges at the Edge:** Separate public cached edge pages from server-side Backend-for-Frontend (BFF) APIs so browser bundles never hold privileged keys and 10x–50x traffic spikes never touch origin databases ({{ GUIDE_REF('high-surge-edge-caching-bff-architecture') }}).
3. **Design Versioned, Backward-Compatible API Contracts:** Enforce OpenAPI/GraphQL schema governance, idempotency keys, circuit breakers, and strict timeouts across upstream agency/vendor dependencies ({{ GUIDE_REF('api-contracts-versioning-resilience') }}).
4. **Decouple High-Integrity State Transitions with Event-Driven Workflows:** Separate read-heavy citizen views from immutable, audited state transitions (draw result publication, claim status updates, notification fan-out) per {{ GUIDE_REF('event-driven-draw-and-state-workflows') }}.

## Anti-Patterns & Audit Findings

- **Coupling Public Web Pages Directly to Core Regulated Back-Office Databases:** Allowing public web surge traffic to query core transactional or gaming databases directly risks cascading outages and violates WLA-SCS:2024 network segmentation.
- **Undocumented "Tribal Knowledge" Architecture:** Making critical infrastructure or authentication decisions in chat threads without ADRs stalls ATO reviews and creates costly rework when staff rotate.
- **Chatty Synchronous Fan-Out Calls Per Page View:** Making 6–10 uncached synchronous API calls on SSR page load collapses origin capacity at 5x traffic multipliers.

## Cross-Functional Team & Stakeholder Alignment

Lead Dev, Infra, QA, and Sec convene in a lightweight weekly Architecture Review Board (ARB) chaired alongside the Engineering Manager to approve ADRs before Sprint 1 build begins. Every ADR explicitly checks four pillars: surge resilience, WCAG 2.2 AA feasibility, NIST/WLA-SCS security boundaries, and 10-person operational simplicity.

## Verification & Readiness Checklist

- [ ] Active C4 Context & Container diagrams live in the repository and stay synchronized with production.
- [ ] Every high-impact architectural decision has a signed ADR (`templates/adr.md`).
- [ ] Public read tiers are strictly decoupled from regulated write/PII systems via BFF and edge caches.
- [ ] All external integrations enforce explicit timeouts, circuit breakers, and schema contracts.
