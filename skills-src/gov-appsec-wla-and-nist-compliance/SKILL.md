---
name: gov-appsec-wla-and-nist-compliance
description: Application & Cloud Security Engineer skill for WLA-SCS:2024 digital integrity, NIST CSF 2.0 / SP 800-53 Rev 5, GovRAMP ATO readiness, SAST/SBOM/SLSA, and POA&M remediation.
metadata:
  version: 1.0.0
  category: appsec-wla-nist
  roles: [sec]
---

# Public-Sector AppSec, WLA-SCS:2024 & NIST Compliance Skill

Activate this skill for WLA-SCS:2024 (ISO/IEC 27001:2022 + gaming/digital integrity controls), NIST CSF 2.0 and SP 800-53 Rev 5 control mapping, GovRAMP (formerly StateRAMP, rebranded Feb 2025) ATO/ConMon readiness, SAST/secret/SBOM/SLSA CI pipelines, SARIF 2.1.0 reporting, POA&M SLAs, and CCPA/CPRA privacy controls.

## Primary Commands & Reference Guides

```bash
node skills/modern-gov-digital-guidance/modern-gov.mjs scan <target> --suite security,infra --format sarif --fail-on-findings
node skills/modern-gov-digital-guidance/modern-gov.mjs scaffold poam-item --title "POAM-2026-01"
node skills/modern-gov-digital-guidance/modern-gov.mjs retrieve "WLA-SCS:2024 NIST CSF 2.0 800-53 GovRAMP ATO POAM SBOM SLSA" --role sec
```

## Core Security & Compliance Guardrails

1. **Enforce Deterministic SAST & Secret Hygiene (`SEC-001`–`SEC-018`):** Eliminate DOM XSS, dynamic eval, SQL/NoSQL/command injection, path traversal, SSRF, hardcoded keys, client-exposed `NEXT_PUBLIC_*` secrets, weak CSP/CORS/TLS/cookies, unprotected HMAC webhooks, wildcard dependencies, and unredacted PII logging.
2. **Uphold WLA-SCS:2024 Integrity & Segregation of Duties:** Keep public portals isolated from regulated draw/gaming engines, verify cryptographic feed signatures, maintain WORM SIEM logs, and enforce independent deployment approval outside freeze windows.
3. **Track POA&M SLAs Rigorously:** Enforce 15-day Critical / 30-day High / 90-day Moderate / 180-day Low remediation SLAs with immediate compensating controls for CISA KEV findings and independent re-test closure evidence.
4. **Enforce Non-Negotiable Ethics & Privacy Red Lines:** Block attestation fabrication (`SEC-017`), ATO/freeze bypass flags (`SEC-018`), and unredacted citizen PII exposure (`SEC-016`).
