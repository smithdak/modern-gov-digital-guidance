---
name: observability-finops
description: Hub for OpenTelemetry instrumentation, citizen-centric SLOs and error budgets, blameless incident command, and public-sector cloud FinOps governance.
category: observability-finops
guide-type: hub
roles: [infra, dev, manager, sec]
standards: [OpenTelemetry, NIST SP 800-53 AU-6/IR-4, FinOps Foundation, WLA-SCS:2024]
systems: [OpenTelemetry, Azure Monitor, CloudWatch, Grafana, FinOps]
experimentalGuide: false
last-verified: 2026-04-01
---

# Observability, Incident Command & Cloud FinOps Hub

## When to Use

Use this hub to build vendor-neutral operational visibility across public-sector web portals, link alerting directly to citizen experience (SLOs), run calm high-integrity incident responses, and keep taxpayer-funded cloud infrastructure predictable and free of waste.

## Recommended Operating Model & Implementation

1. **Instrument Once with OpenTelemetry & Citizen SLOs:** Emit vendor-neutral W3C traceparent traces, structured PII-redacted logs, and golden-signal metrics across CDN, Next.js BFF, .NET APIs, and databases per {{ GUIDE_REF('opentelemetry-slos-error-budgets') }}.
2. **Standardize Calm Incident Command & Blameless Postmortems:** Establish explicit Incident Commander, Operations, Communications, and Security roles with tested runbooks and blameless corrective-action reviews per {{ GUIDE_REF('incident-command-runbooks-blameless-postmortems') }}.
3. **Govern Public-Sector Cloud Spend Continuously:** Tag every cloud resource by agency program/environment, set automated anomaly budgets, right-size compute, and reclaim savings as legacy Sitecore XP/Solr nodes retire per {{ GUIDE_REF('public-sector-cloud-finops-cost-governance') }}.

## Anti-Patterns & Audit Findings

- **Alert Fatigue from Noisy CPU Threshold Pages:** Waking engineers at 3 AM for harmless transient CPU spikes trains on-call staff to ignore alerts during actual citizen-impacting outages.
- **Proprietary Lock-In Telemetry Agents Containing Raw Citizen PII:** Embedding vendor-specific proprietary agents that capture full HTTP request bodies leaks citizen data (`SEC-016`) and blocks cloud migration.
- **Unmonitored Cloud Sprawl Across Unused Staging/Legacy Environments:** Leaving oversized 24/7 staging SQL and Sitecore XP clusters running idle drains public IT budgets without delivering value.

## Cross-Functional Team & Stakeholder Alignment

Infra leads OpenTelemetry collectors, SLO dashboards, and monthly FinOps showback reports; Dev adds meaningful span attributes and PII redaction; Sec correlates SIEM/WAF anomalies with application traces; Engineering Manager uses error budgets to balance feature delivery vs. reliability hardening and shares clean FinOps variance updates with agency finance executives.

## Verification & Readiness Checklist

- [ ] Distributed W3C trace context flows end-to-end from CDN/WAF through BFF to backend APIs.
- [ ] Every on-call page ties directly to citizen SLO burn-rate alerts with a linked runbook.
- [ ] Blameless postmortems (`templates/incident-postmortem.md`) completed within 5 business days of SEV-1/SEV-2 incidents.
- [ ] 100% of production and non-production cloud resources carry mandatory FinOps cost-allocation tags.
