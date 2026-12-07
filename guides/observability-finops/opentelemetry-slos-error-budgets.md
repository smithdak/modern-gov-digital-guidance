---
name: opentelemetry-slos-error-budgets
description: Implementing vendor-neutral OpenTelemetry tracing/metrics, citizen-centric SLOs, multi-window error-budget alerting, and PII-safe structured logging.
category: observability-finops
guide-type: playbook
roles: [infra, dev, qa, sec]
standards: [OpenTelemetry, W3C Trace Context, NIST SP 800-53 AU-2/AU-6, WLA-SCS:2024]
systems: [OpenTelemetry Collector, Next.js, .NET, Prometheus, Grafana]
experimentalGuide: false
last-verified: 2026-04-01
---

# OpenTelemetry, Citizen SLOs & Error Budgets

## When to Use

Use this playbook when instrumenting Next.js App Router BFFs, .NET APIs, and cloud infrastructure so a 10-person team can diagnose latency spikes, cache misses, and partial dependency outages in minutes — without paying vendor lock-in tax or leaking citizen PII.

## Recommended Operating Model & Implementation

1. **Adopt Vendor-Neutral OpenTelemetry (OTel) Everywhere:** Emit traces, metrics, and structured JSON logs to an OTel Collector using standard W3C `traceparent` headers so telemetry routes cleanly to Azure Monitor, AWS CloudWatch, Grafana, or an agency SIEM without rewriting app instrumentation.
2. **Define Citizen-Centric SLIs & SLOs:** Measure what citizens actually experience rather than raw server CPU:
   - **Public Portal Availability SLI:** Percentage of non-bot edge requests returning non-5xx (`SLO >= 99.95%` rolling 30 days -> `21.6 min` monthly error budget).
   - **Draw / Results Freshness & Latency SLI:** Percentage of public results loads completing `<= 400ms` p95 with official results visible within `<= 60s` of signed publication event.
   - **Citizen Form / Claim Submission SLI:** Percentage of authenticated BFF submissions succeeding `< 1.5s` p95 (`SLO >= 99.9%`).
3. **Alert Strictly on Multi-Window Error-Budget Burn Rates:** Page on-call only when fast burn (`2%` of 30-day budget consumed in 1 hour) or sustained burn (`5%` in 6 hours) threatens citizen availability. Route slow degradation (`10%` in 3 days) to business-hours tickets.
4. **Enforce Collector-Level PII Scrubbing:** Add an OpenTelemetry Collector `transform`/`redaction` processor stripping SSNs, emails, authorization headers, and cookies as a second defense-in-depth layer behind application-level redaction (`SEC-016`).

## Anti-Patterns & Audit Findings

- **High-Cardinality Metric Labels:** Tagging Prometheus/OTel metrics with raw `userId`, `claimId`, or unnormalized URL paths explodes telemetry storage bills and crashes dashboards during traffic spikes.
- **Zero Synthetic Monitoring from Outside the Cloud VPC:** Relying solely on internal container health checks misses DNS, TLS certificate expiration, or WAF misconfiguration outages that lock out real citizens.
- **Unactionable Dashboards:** Building 15 dense charts that nobody looks at instead of one crisp "Red-Golden-Signals + Cache Hit + Error Budget" executive & SRE view.

## Cross-Functional Team & Stakeholder Alignment

Infra operates OTel Collectors, synthetic public monitors, and burn-rate alerts; Dev instruments custom business spans (draw publication lag, Experience Edge query latency, BFF retries) with scrubbed attributes; QA validates alert firing during chaos/surge tests; Engineering Manager enforces an agreed **Error Budget Policy**: if 30-day error budget exhausts (`0%` left), pause low-priority feature launches until reliability gaps close.

## Verification & Readiness Checklist

- [ ] OpenTelemetry traces propagate end-to-end across CDN/WAF, Next.js BFF, and .NET APIs.
- [ ] Multi-window SLO burn-rate alerts replace noisy raw CPU/memory paging rules.
- [ ] External synthetic probes monitor top citizen journeys every 60 seconds across multiple regions.
- [ ] Collector-level PII scrubbing rules verified with synthetic SSN/token test events (`SEC-016`).
