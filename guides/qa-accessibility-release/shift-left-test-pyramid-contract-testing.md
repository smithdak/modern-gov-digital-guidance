---
name: shift-left-test-pyramid-contract-testing
description: Practical shift-left testing pyramid and consumer-driven contract testing calibrated for a 10-person team with 2 QA engineers.
category: qa-accessibility-release
guide-type: operational
roles: [qa, dev, manager, infra]
standards: [ISO/IEC/IEEE 29119, OWASP ASVS, WCAG 2.2 AA]
systems: [Node Test Runner, xUnit, Playwright, OpenAPI, CI/CD]
experimentalGuide: false
last-verified: 2026-04-01
---

# Shift-Left Test Pyramid & Contract Testing

## When to Use

Use this operational playbook to scale quality across 5 developers with 2 QA engineers by pushing fast, deterministic automated tests into pull requests rather than relying on slow, brittle end-of-sprint manual regression cycles.

## Recommended Operating Model & Implementation

1. **Enforce a Healthy 70 / 20 / 10 Test Pyramid:**
   - **70% Unit & Pure Logic Tests (Dev-owned, `< 30s` in PR):** Test business rules, Sitecore field mappers, cache-header builders, HMAC verification, CSV/form validators, and negative/boundary cases with zero external network flakiness.
   - **20% API Contract & Component Accessibility Tests (Dev + QA co-owned, `< 3 min` in PR):** Verify OpenAPI/GraphQL schema compatibility against upstream agency/vendor stubs and run `modern-gov wcag-scan --level aa` on rendered HTML templates.
   - **10% Critical End-to-End & Exploratory Tests (QA-owned, staging parity):** Focus browser E2E strictly on top 5–8 high-value citizen journeys (homepage/navigation, draw/results lookup, service locator, claim/benefit form submission, preview/publish smoke) plus manual assistive-technology verification.
2. **Quarantine Flaky Tests Immediately:** A flaky CI test ignored by engineers destroys trust in the entire suite. Assign a 48-hour fix-or-quarantine SLA; never train developers to "just click re-run."
3. **Use 100% Synthetic, Deterministic Test Data:** Seed staging and CI fixtures with realistic synthetic records (zero copied production citizen PII per {{ GUIDE_REF('public-sector-scope-and-ethics-boundary') }}).

## Anti-Patterns & Audit Findings

- **The Ice-Cream Cone Anti-Pattern:** Having hundreds of brittle UI Selenium/browser scripts that take 90 minutes and flake constantly while core BFF security and business logic lack unit tests.
- **Throwing Unverified Code "Over the Wall" to QA on Day 9 of a 10-Day Sprint:** Starves QA capacity, triggers `>85%` late-sprint bottlenecks flagged by `modern-gov pi-plan`, and forces unsafe release waivers.
- **Testing Against Live Production Vendor APIs:** Causes nondeterministic CI failures and risks polluting regulated partner systems or exceeding vendor rate limits.

## Cross-Functional Team & Stakeholder Alignment

### Engineering Manager & Stakeholder Responsibilities

The Engineering Manager reinforces that quality is a whole-team engineering accountability rather than a siloed QA phase, protecting Dev time to write unit/contract tests inside story estimates and tracking escaped defect rates and test-flakiness metrics during sprint retrospectives.

### Dev, QA, Infra & Sec Ownership Split

Dev writes unit tests, component tests, and schema contract fixtures on every feature PR; QA designs risk-based test matrices, reviews edge-case coverage during backlog refinement ("Three Amigos"), executes exploratory/WCAG/load testing, and audits test-suite health; Infra keeps ephemeral staging environments and CI runners fast (`< 10 min` feedback); Sec contributes negative security abuse cases (XSS, auth bypass, SSRF, HMAC tamper tests).

### Stage Handoffs, Gates & Escalation Paths

Every story conducts a brief 10-minute Three Amigos check (Dev + QA + Product/Sec) before Sprint work begins to align acceptance criteria and edge cases. PRs cannot merge without passing unit, contract, and scanner checks; any sprint seeing `> 2` escaped staging-to-prod defects triggers an Inspect & Adapt root-cause analysis on missing automated coverage.

### Concrete Deliverables & Audit Artifacts

Auditable deliverables include CI test-execution reports per release commit SHA, OpenAPI/GraphQL contract schemas, synthetic test-data generators, and the quarterly escaped-defect & test-pyramid ratio trend chart.

## Verification & Readiness Checklist

- [ ] PR CI pipeline completes unit + contract + scanner checks in `<= 10 minutes`.
- [ ] Every external API integration has contract tests verifying schema and error handling against stubs.
- [ ] Zero production citizen PII exists in automated test fixtures or staging databases.
- [ ] Flaky tests carry a strict 48-hour remediation SLA and zero blind CI re-runs.
