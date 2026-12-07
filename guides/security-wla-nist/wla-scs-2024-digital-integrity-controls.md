---
name: wla-scs-2024-digital-integrity-controls
description: Engineering digital web/mobile portal controls aligned to WLA-SCS:2024 (ISO/IEC 27001:2022 plus draw integrity, segregation of duties, tamper-evident logging, and freeze windows).
category: security-wla-nist
guide-type: operational
roles: [sec, dev, infra, manager, qa]
standards: [WLA-SCS:2024, ISO/IEC 27001:2022, NIST SP 800-53]
systems: [Digital Channels, Draw Publication Pipelines, SIEM, CI/CD]
experimentalGuide: false
last-verified: 2026-04-01
---

# WLA-SCS:2024 Digital Channel & Integrity Controls

## When to Use

Use this operational playbook when building, modernizing, or auditing public web portals, mobile BFFs, draw-result display pipelines, or retailer interfaces operating under the **World Lottery Association Security Control Standard (WLA-SCS:2024)** — which integrates ISO/IEC 27001:2022 ISMS controls with lottery-specific General (`G`) and gaming/digital channel integrity controls.

## Recommended Operating Model & Implementation

1. **Enforce Strict Zone Isolation Between Public Web & Gaming/Draw Systems:** Public web portals (SitecoreAI/Next.js) MUST reside in an isolated public presentation tier with **zero direct network path** to central gaming/draw engines. Consume official draw results and jackpot figures exclusively via signed, read-only, schema-validated publication feeds ({{ GUIDE_REF('event-driven-draw-and-state-workflows') }}).
2. **Guarantee Cryptographic Integrity & Tamper-Evident Audit Logging:**
   - Verify HMAC or asymmetric digital signatures on every draw-result publication and cache-revalidation webhook (`SEC-014`, `SC-007`) before rendering public numbers.
   - Stream all deployment, admin authoring, draw-publication, and WAF logs to an immutable WORM SIEM store with synchronized NTP/UTC timestamps and zero PII leakage (`SEC-016`).
3. **Enforce Segregation of Duties (SoD) Across Code, Content, & Deployment:**
   - Code authors cannot self-approve pull requests or unilaterally trigger production deployments (enforced via GitHub branch protection + protected production environment reviewers).
   - High-integrity content changes (official draw rules, jackpot banners, payout tables) require dual-control editorial workflow approval prior to publishing.
4. **Enforce Draw-Window Change Freezes Technically:** Configure CI/CD deployment gates to block non-emergency production changes during scheduled draw windows and high-jackpot surge periods ({{ GUIDE_REF('go-no-go-release-gates-freeze-windows') }}), prohibiting undocumented override flags (`SEC-018`).

## Anti-Patterns & Audit Findings

- **Manual Typing of Official Winning Numbers Into a Public CMS Without Dual Verification:** Introduces catastrophic public-integrity errors; automate signed feeds from the authoritative draw publication system or require strict dual-control workflow verification with automated reconciliation checks.
- **Developers Holding Standing Production Write Access:** Violates ISO 27001 A.8.2 / WLA-SCS segregation-of-duties controls; use automated CI/CD promotion and audited JIT break-glass elevation only.
- **Unverified Third-Party Scripts Running on Draw/Claim Pages:** Supply-chain defacement of public draw numbers destroys agency credibility immediately; enforce strict CSP (`SEC-010`), Subresource Integrity (SRI), and zero arbitrary tag-manager injection.

## Cross-Functional Team & Stakeholder Alignment

### Engineering Manager & Stakeholder Responsibilities

The Engineering Manager coordinates closely with the Agency Information Security Officer, Gaming Integrity / Draw Operations team, and independent WLA-SCS:2024 auditors during annual surveillance and triennial recertification cycles, ensuring audit preparation is built into sprint plans rather than disrupting delivery.

### Dev, QA, Infra & Sec Ownership Split

Sec owns WLA-SCS:2024 Statement of Applicability (SoA) alignment, cryptographic key-management review, and audit walkthroughs; Dev implements signed feed verification, strict CSP/SRI, and tamper-evident event handling; Infra enforces network segmentation, WORM SIEM archival, NTP sync, and technical freeze-window pipeline blocks; QA verifies negative tamper/replay scenarios and reconciliation accuracy before every release.

### Stage Handoffs, Gates & Escalation Paths

Every production release passes segregation-of-duties verification (`RG-08`), freeze-window verification (`RG-06`), and `modern-gov scan --suite security` before promotion. Any discrepancy between authoritative draw results and public web display immediately triggers a `SEV-1` Integrity Incident activating static fallback and mandatory executive/security reporting.

### Concrete Deliverables & Audit Artifacts

Annual surveillance binders include network segmentation C4 diagrams, GitHub branch-protection & SoD release logs, webhook cryptographic verification tests, WORM SIEM log-retention certificates, and signed Go/No-Go freeze compliance records.

## Verification & Readiness Checklist

- [ ] Public web portal has zero direct network connectivity to authoritative gaming/draw engines.
- [ ] All official result updates and cache purges verify cryptographic signatures and sequence freshness.
- [ ] GitHub branch protection and production deployment approvals strictly enforce Segregation of Duties.
- [ ] Immutable WORM SIEM logs capture admin, deployment, and publication events without raw citizen PII.
