---
name: build-vs-buy-saas-govramp-tradeoffs
description: Decision framework comparing commercial SaaS, GovRAMP-authorized platforms, and custom builds for regulated public-sector digital services.
category: strategy-modernization
guide-type: playbook
roles: [manager, dev, infra, sec]
standards: [GovRAMP, NIST SP 800-53 Rev 5, WLA-SCS:2024, CCPA/CPRA]
systems: [SitecoreAI, Azure GovCloud, AWS GovCloud, SaaS]
experimentalGuide: false
last-verified: 2026-04-01
---

# Build vs. Buy & SaaS vs. GovRAMP Trade-Offs

## When to Use

Use this framework during PAL Stage 2 Alternatives Analysis, Architecture Review Boards, and annual technology strategy reviews when deciding whether to adopt a commercial SaaS platform (e.g., SitecoreAI / XM Cloud, composable search, edge CDN/WAF), procure a GovRAMP-authorized cloud service, or custom-build inside agency-controlled cloud subscriptions.

## Recommended Operating Model & Implementation

1. **Classify Data Sensitivity Before Evaluating Vendors:** Separate **Public / Low-Sensitivity Content** (public announcements, draw results, game rules, CMS authoring metadata) from **Regulated / Citizen PII & Integrity Data** (claimant SSN/tax IDs, identity verification, draw engine control planes). SaaS platforms hosting strictly public content carry dramatically simpler authorization boundaries than systems touching citizen PII or WLA-SCS regulated game state.
2. **Verify GovRAMP & FedRAMP Authorization Early:** StateRAMP officially rebranded to **GovRAMP** in February 2025. For any SaaS/PaaS handling non-public state data, verify active GovRAMP Authorized/Ready or FedRAMP Moderate/High status, US sovereign data residency, continuous monitoring (ConMon) package access, and SSO/SAML/SCIM support before shortlisting.
3. **Model 5-Year Total Cost of Ownership (TCO) Honestly:** Compare SaaS subscription tiers (including bandwidth/API overages during 25x–50x jackpot/event surges) against internal build costs: 10-person team opportunity cost, 24/7 SRE on-call burden, patching/upgrade labor, and compliance audit labor.
4. **Enforce Exit Portability & Zero Vendor Lock-In Traps:** Require open standards (GraphQL/REST exports, Markdown/JSON content serialization, OpenTelemetry traces, Terraform IaC) and document the architectural decision in an ADR ({{ GUIDE_REF('adr-c4-architecture-review-boards') }}).

## Anti-Patterns & Audit Findings

- **Putting Citizen PII Inside Public CMS/SaaS Databases:** Storing claimant details or tax records in a web CMS (such as legacy Sitecore xDB) needlessly expands GovRAMP, WLA-SCS:2024, and CCPA/CPRA audit scope; keep PII inside agency-controlled GovCloud/regulated APIs behind a BFF facade.
- **Underestimating Surge Overage Pricing:** Selecting consumption-billed SaaS APIs without CDN edge caching can trigger massive unexpected bills during viral jackpot or emergency-benefit surges.
- **Custom-Building Commodity Infrastructure:** Spending scarce 10-person Dev/Infra bandwidth building bespoke CMS editors, WAF engines, or identity providers diverts capacity from mission-specific citizen services.

## Cross-Functional Team & Stakeholder Alignment

Engineering Manager coordinates TCO modeling with agency Finance and Procurement while maintaining strict vendor neutrality ({{ GUIDE_REF('public-sector-scope-and-ethics-boundary') }}). Sec leads GovRAMP/NIST boundary evaluation; Infra models surge bandwidth and cloud FinOps impact; Dev prototypes integration and export portability; QA validates vendor VPAT / ACR accessibility claims independently rather than trusting vendor marketing sheets.

## Verification & Readiness Checklist

- [ ] Data classification separates public web content from regulated citizen PII and draw/game systems.
- [ ] GovRAMP / FedRAMP authorization posture verified for all non-public SaaS candidates.
- [ ] 5-year TCO includes surge-traffic overage stress tests and 10-person KTLO maintenance effort.
- [ ] Vendor VPAT independently audited against WCAG 2.2 AA and decision recorded in an approved ADR.
