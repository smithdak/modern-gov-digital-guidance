---
name: security-wla-nist
description: Operational hub for WLA-SCS:2024 digital channel integrity, NIST CSF 2.0 & SP 800-53 Rev 5, GovRAMP ATO readiness, SAST/SBOM/SLSA pipelines, and POA&M remediation.
category: security-wla-nist
guide-type: hub
roles: [sec, manager, dev, infra, qa]
standards: [WLA-SCS:2024, ISO/IEC 27001:2022, NIST CSF 2.0, NIST SP 800-53 Rev 5, GovRAMP, OWASP ASVS]
systems: [modern-gov security-scan, SARIF 2.1.0, SBOM, SLSA, SIEM]
experimentalGuide: false
last-verified: 2026-04-01
---

# Public-Sector Security, WLA-SCS:2024 & NIST Compliance Hub

## When to Use

Use this operational hub to engineer verifiable security controls across regulated state portals, lottery/gaming digital channels, and public-benefit cloud platforms — turning compliance from annual audit scramble into automated, continuous CI/CD proof.

## Recommended Operating Model & Implementation

1. **Build Once, Satisfy Multiple Frameworks via Control Crosswalk:** Map every technical control (`SEC-001`–`SEC-018`, `INF-001`–`INF-012`) simultaneously to **NIST SP 800-53 Rev 5**, **WLA-SCS:2024** (ISO/IEC 27001:2022 + G-series gaming/digital channel controls), **GovRAMP**, and **OWASP ASVS** using `standards-data/control-crosswalk.json`.
2. **Enforce WLA-SCS:2024 Digital Integrity Boundaries:** Isolate public web frontends from draw/gaming engines, verify tamper-evident event publication, enforce segregation of duties, and protect draw-window change freezes per {{ GUIDE_REF('wla-scs-2024-digital-integrity-controls') }}.
3. **Maintain Evergreen NIST CSF 2.0, SP 800-53 & GovRAMP ATO Readiness:** Keep C4 authorization boundaries, System Security Plans (SSPs), and continuous monitoring evidence continuously updated per {{ GUIDE_REF('nist-csf-2-0-sp-800-53-govramp-ato') }}.
4. **Automate SAST, Secret Scanning, SBOM & SLSA Provenance:** Block risky code and supply-chain tampering automatically on every commit via {{ GUIDE_REF('appsec-sast-secrets-sbom-slsa-pipelines') }}.
5. **Run Strict POA&M & Pen-Test Remediation SLAs:** Triage, mitigate, and close vulnerabilities transparently inside statutory SLAs per {{ GUIDE_REF('poam-vulnerability-triage-pen-test-remediation') }}.

## Anti-Patterns & Audit Findings

- **Checkbox Compliance Disconnected from Code:** Writing 300-page Word SSPs claiming "all code is scanned and all secrets are vaulted" while repos lack CI SAST gates or expose `NEXT_PUBLIC_*` keys fails independent audits immediately.
- **Treating the Single AppSec Engineer as a Manual PR Bottleneck:** Expecting 1 security engineer to manually inspect every line of code from 5 developers without automated scanners causes delays and missed bugs.
- **Suppressing or Fabricating Audit Evidence:** Never hide open findings or bypass security gates to hit a launch date (`SEC-017`, `SEC-018`).

## Cross-Functional Team & Stakeholder Alignment

### Engineering Manager & Stakeholder Responsibilities

The Senior Software Development Manager embeds security milestones into quarterly PI Planning alongside product features, defends the AppSec engineer's `35%` KTLO/audit reserve, ensures Critical/High POA&M items immediately receive sprint capacity, and presents honest risk posture to the Agency CISO, Authorizing Official, and Executive Steering Committee.

### Dev, QA, Infra & Sec Ownership Split

Sec defines security standards, threat models, crosswalk mappings, WAF/SAST rule tuning, and audit liaison; Dev fixes SAST/SCA findings, enforces secure coding (`SEC-001`–`SEC-018`), and builds BFF/HMAC controls; Infra enforces landing-zone segmentation, KMS encryption, immutable SIEM logging, and pinned CI workflows; QA integrates security regression and negative abuse tests into staging validation.

### Stage Handoffs, Gates & Escalation Paths

Every PR must pass `modern-gov scan --suite security,infra --fail-on-findings` plus SBOM/SCA checks. Any newly discovered Critical (`15-day SLA`) or High (`30-day SLA`) vulnerability opens an immediate POA&M record (`templates/poam-remediation-item.md`) with compensating controls active within 24 hours; any SLA slippage escalates directly to CISO and Engineering Manager.

### Concrete Deliverables & Audit Artifacts

Continuous evidence artifacts include archived SARIF 2.1.0 scan reports per release, CycloneDX/SPDX SBOMs, signed C4 authorization boundary diagrams, active POA&M trackers, segregation-of-duties deployment logs, and WLA-SCS:2024 surveillance evidence folders.

## Verification & Readiness Checklist

- [ ] `modern-gov scan . --suite security,infra --format sarif --fail-on-findings` passes in CI on every PR.
- [ ] Control crosswalk (`standards-data/control-crosswalk.json`) traces technical gates to NIST, WLA-SCS, and GovRAMP.
- [ ] Zero Critical/High unmitigated CVEs or overdue POA&M items exist in production.
- [ ] Segregation of duties and immutable audit logging verified across CI/CD and cloud accounts.
