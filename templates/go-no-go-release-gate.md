# Go/No-Go Production Release Gate — {{RELEASE_VERSION}}

- **Release Identifier:** {{RELEASE_VERSION}}
- **Planned Deployment Window:** {{DEPLOY_WINDOW}}
- **Freeze Window Verification:** Confirmed outside draw/high-surge/statutory blackout window? `YES / NO`
- **Final Verdict:** `GO | CONDITIONAL | NO-GO`

## Mandatory Cross-Discipline Gate Matrix

| Gate ID | Discipline | Verification Check | Required Evidence | Status (PASS/FAIL/WAIVED) | Blocking? | Owner |
|---|---|---|---|---|---|---|
| RG-01 | Dev | Unit, integration, and contract tests passing on release commit | CI run URL & commit SHA | | Yes | Dev Lead |
| RG-02 | Dev | `modern-gov scan --suite sitecore` clean (no client-exposed keys / EOL regressions) | Scanner report | | Yes | Dev Lead |
| RG-03 | QA | Functional regression & cross-browser smoke suite complete | Test summary | | Yes | QA Lead |
| RG-04 | QA / A11y | `modern-gov wcag-scan --level aa` 100/100 + manual keyboard/SR pass on changed journeys | WCAG report & SR checklist | | Yes | QA Lead |
| RG-05 | Infra | Surge load/soak test verified for target peak multiplier; blue/green rollback rehearsed | Load test report | | Yes | Infra Lead |
| RG-06 | Infra | `modern-gov scan --suite infra` clean; DR backup snapshot confirmed | IaC scan & backup ID | | Yes | Infra Lead |
| RG-07 | Sec | `modern-gov scan --suite security` (SARIF), SAST, secret scan, SBOM, 0 Critical/High CVEs | SARIF + SBOM archive | | Yes | Sec Lead |
| RG-08 | Sec | Change ticket approved with segregation of duties (author != production deployer) | Change ID | | Yes | Sec / Mgr |

## Rollback & Smoke Verification Plan

1. **Pre-Cutover Snapshot / Slot Warmup:**
2. **Post-Deploy Synthetic Verification (0–15 min):**
3. **Automatic Rollback Triggers (Error Rate / p99 Latency / Integrity Failure):**

## Approvals

- **Engineering Manager:**
- **QA & Accessibility Lead:**
- **Cloud / SRE Lead:**
- **Security Lead:**
