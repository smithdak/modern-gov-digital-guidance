---
name: go-no-go-release-gates-freeze-windows
description: Deterministic Go/No-Go production release gating across Dev, QA, Accessibility, Infra, and Sec with strict draw-window and peak-event change-freeze enforcement.
category: qa-accessibility-release
guide-type: operational
roles: [manager, qa, dev, infra, sec]
standards: [WLA-SCS:2024 G.2.4/A.8.32, NIST SP 800-53 CM-3/CM-4, ADA Title II]
systems: [modern-gov release-gate, GitHub Actions, CAB, Blue/Green Deployment]
experimentalGuide: false
last-verified: 2026-04-01
---

# Go/No-Go Release Gates & Event Change-Freeze Discipline

## When to Use

Use this operational protocol before every production release on high-integrity public-sector platforms to guarantee deterministic multi-discipline sign-off, zero unauthorized changes during draw/event blackout windows, and rapid rollback readiness.

## Recommended Operating Model & Implementation

1. **Run `modern-gov release-gate` Against All Five Gate Domains:** Feed the release's `release-readiness-checklist.csv` into `modern-gov release-gate` (or Browser Workbench) evaluating every mandatory gate:
   - **Dev:** Unit/contract tests green on exact release commit SHA; `sitecore-scan` clean.
   - **QA & Accessibility:** Regression suite green; `wcag-scan --level aa` `100/100` + manual keyboard/screen-reader sign-off on changed journeys.
   - **Infra & SRE:** Surge load check verified (for high-impact changes); `infra-scan` clean; blue/green rollback rehearsed; **confirmed outside active change-freeze window**.
   - **Security:** `security-scan` SARIF clean; SBOM archived; zero unmitigated Critical/High CVEs; segregation of duties enforced (code author != production deployer).
   - **Verdict Semantics:** Any blocking `FAIL` -> **`NO-GO`**; zero blocking failures with open non-blocking waivers -> **`CONDITIONAL`**; all gates `PASS` -> **`GO`**.
2. **Enforce Technical Change-Freeze Guardrails:** Programmatically block production deployments during regulated draw windows (e.g., 4 hours pre-draw through 2 hours post-draw), peak jackpot thresholds, statutory enrollment deadlines, and holiday skeleton-crew windows using CI environment rules — never rely on verbal reminders alone.
3. **Follow Strict Emergency Break-Glass Rules Only for True SEV-1 Incidents:** Genuine active security exploits or full public outages during a freeze require documented Authorizing Official / CISO + Engineering Manager emergency CAB approval, minimal targeted rollback/mitigation, and a mandatory post-incident audit review within 48 hours (never informal `SEC-018` bypass flags).

## Anti-Patterns & Audit Findings

- **Friday Afternoon or Pre-Draw "Quick Fixes":** Deploying right before a high-visibility draw or weekend multiplies blast radius and violates WLA-SCS:2024 change-control stability standards.
- **Self-Approving Production Deployments:** Allowing the same engineer who wrote a PR to merge and trigger production deployment violates segregation of duties (`WLA-SCS:2024 A.8.32` and `NIST CM-3`).
- **Verbal Waiver of Blocking Security or WCAG Failures:** Allowing a release to proceed over a blocking `FAIL` without executive risk acceptance and documented compensating controls causes immediate audit findings.

## Cross-Functional Team & Stakeholder Alignment

### Engineering Manager & Stakeholder Responsibilities

The Senior Software Development Manager chairs the 15-minute Go/No-Go checkpoint 24 hours before scheduled release windows, respects every discipline lead's veto power on blocking gates, publishes the final `GO / CONDITIONAL / NO-GO` verdict to agency operations stakeholders, and enforces freeze-window discipline without exception.

### Dev, QA, Infra & Sec Ownership Split

Dev provides immutable release artifacts, changelog diffs, and rollback validation; QA certifies functional and WCAG 2.2 AA readiness; Infra verifies staging-to-prod slot parity, freeze-window calendar status, and post-deploy synthetic monitors; Sec verifies SARIF/SBOM evidence, CVE posture, and independent deployment approval.

### Stage Handoffs, Gates & Escalation Paths

Release candidate freezes 24 hours before deployment -> disciplines update `release-readiness-checklist.csv` -> `modern-gov release-gate` computes objective verdict -> if `NO-GO`, deployment cancels cleanly and rolls to the next standard window; no last-minute frantic live patching in production.

### Concrete Deliverables & Audit Artifacts

Archived records include the versioned `release-readiness-checklist.csv`, `modern-gov release-gate` output (`templates/go-no-go-release-gate.md`), linked CI commit SHA, SARIF + WCAG + SBOM artifacts, independent deployer approval timestamp, and post-deploy smoke verification log.

## Verification & Readiness Checklist

- [ ] `modern-gov release-gate` returned `GO` (or formally signed `CONDITIONAL` with zero blocking `FAIL`s).
- [ ] Deployment window verified outside all scheduled draw/event change-freeze blackouts.
- [ ] Segregation of duties verified (code author != approver != production deployer).
- [ ] Blue/green rollback slot and 15-minute post-deploy synthetic verification plan confirmed ready.
