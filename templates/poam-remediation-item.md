# Plan of Action & Milestones (POA&M) Remediation Record

- **POA&M ID:** {{POAM_ID}}
- **System / Authorization Boundary:** {{SYSTEM_NAME}}
- **Discovery Source:** `SAST | DAST | Pen-Test | SBOM/SCA | Cloud Posture | WLA-SCS Audit | GovRAMP Assessment`
- **Mapped Controls:** NIST SP 800-53 Rev 5 (`{{NIST_CONTROLS}}`) · WLA-SCS:2024 (`{{WLA_CONTROL}}`) · CWE (`{{CWE_ID}}`)

## 1. Weakness Description & Risk Rating

- **Severity:** `Critical (15-day SLA) | High (30-day SLA) | Moderate (90-day SLA) | Low (180-day SLA)`
- **Summary of Finding:**
- **Affected Components / Repos / Cloud Resources:**
- **Exploitability & Citizen/Integrity Impact:**

## 2. Compensating Controls (Active Immediately)

Describe WAF rules, feature flags, network segmentation, or monitoring alerts active while engineering remediation is underway.

## 3. Remediation Milestones

| Milestone | Action | Owner Role | Target Date | Status |
|---|---|---|---|---|
| M1 | Root-cause patch & unit/security regression test | Dev | | |
| M2 | Automated scanner & pen-test re-verification | Sec / QA | | |
| M3 | Production rollout (outside freeze window) & evidence archive | Infra / Sec | | |

## 4. Closure Evidence

- **Commit SHA / PR Link:**
- **Post-Fix SARIF / Scan Report:**
- **Independent Verification Sign-Off (Sec Lead):**
