---
name: qa-accessibility-release
description: Operational hub for ADA Title II (April 2027) WCAG 2.2 AA engineering, biennial state accessibility certification, shift-left testing, surge load testing, and Go/No-Go release gates.
category: qa-accessibility-release
guide-type: hub
roles: [manager, qa, dev, infra, sec]
standards: [ADA Title II (28 CFR Part 35), WCAG 2.2 AA, CA AB 434 / SIMM 25B, WLA-SCS:2024]
systems: [modern-gov wcag-scan, CI/CD, Load Testing, Screen Readers]
experimentalGuide: false
last-verified: 2026-04-01
---

# QA, Accessibility & Release Readiness Hub

## When to Use

Use this operational hub to govern quality assurance, statutory web/mobile accessibility compliance, peak-surge performance verification, and disciplined Go/No-Go release gates on a 10-person regulated public-sector digital team.

## Recommended Operating Model & Implementation

1. **Engineer to WCAG 2.2 Level AA Ahead of DOJ ADA Title II (April 26, 2027):** Automate Mode A/B static & computed checks (`modern-gov wcag-scan --level aa --fail-on-findings`) on every pull request and combine with manual keyboard, screen-reader (NVDA/JAWS/VoiceOver), and 400% zoom testing per {{ GUIDE_REF('ada-title-ii-2027-wcag-22-engineering') }}.
2. **Maintain Continuous State Biennial Accessibility Evidence:** Replace biennial panic sprints with living release-by-release accessibility evidence packets (`templates/accessibility-certification-evidence.md`) aligned to CA Gov. Code § 11546.7 / AB 434 & CDT SIMM 25B per {{ GUIDE_REF('state-biennial-accessibility-certification') }}.
3. **Shift Testing Left with a Lean Pyramid:** Keep CI fast using unit, contract, and component tests so 2 QA engineers focus on high-leverage exploratory, assistive-technology, and surge engineering per {{ GUIDE_REF('shift-left-test-pyramid-contract-testing') }}.
4. **Prove 10x–50x Peak Surge Resilience Continuously:** Rehearse jackpot, draw-night, and public-announcement traffic spikes in staging parity environments via {{ GUIDE_REF('jackpot-surge-load-soak-chaos-testing') }}.
5. **Enforce Deterministic Go/No-Go Release Gates & Freeze Windows:** Run `modern-gov release-gate <checklist.csv>` before every production cutover and respect draw/event change-freeze windows per {{ GUIDE_REF('go-no-go-release-gates-freeze-windows') }}.

## Anti-Patterns & Audit Findings

- **Treating Automated Scans as 100% Accessibility Proof:** Automated checkers catch ~35%–50% of WCAG criteria; relying on automated scans alone misses keyboard traps, broken focus order, confusing screen-reader announcements, and poorly written alt text.
- **Skipping Load Testing Because "It Worked Last Quarter":** Single uncached SSR changes or unindexed API queries routinely degrade 25x surge capacity silently until draw-night failure.
- **Informal Release Approvals in Chat:** Deploying without verifiable multi-discipline sign-offs violates WLA-SCS:2024 and NIST CM-3 audit requirements.

## Cross-Functional Team & Stakeholder Alignment

### Engineering Manager & Stakeholder Responsibilities

The Senior Software Development Manager defends QA's authority to issue a binding `NO-GO` release verdict whenever Level A/AA accessibility, functional integrity, or surge performance gates fail. They brief agency executives quarterly on ADA Title II April 2027 burn-down, biennial certification evidence readiness, and escaped-defect trends so quality never becomes an invisible afterthought.

### Dev, QA, Infra & Sec Ownership Split

Dev authors unit, contract, and Mode A WCAG checks before requesting review; QA owns test strategy, manual assistive-technology testing, surge test orchestration, and final quality sign-off; Infra maintains realistic staging parity, synthetic monitors, and rollback slots; Sec reviews security gate outputs (`SEC-001`–`SEC-018`, SBOM, CVEs) alongside QA inside the unified release gate.

### Stage Handoffs, Gates & Escalation Paths

Every release candidate progresses through automated PR checks -> staging parity deployment -> manual WCAG & regression verification -> surge check (for high-impact changes) -> `modern-gov release-gate` Go/No-Go meeting. Any blocking `FAIL` halts production promotion automatically; overriding a non-regulatory waiver requires documented executive and security sign-off.

### Concrete Deliverables & Audit Artifacts

Canonical artifacts include archived `wcag-scan` JSON/SARIF reports, manual assistive-technology matrices (`templates/accessibility-certification-evidence.md`), surge load-test reports (`templates/surge-load-test-report.md`), and signed Go/No-Go gate checklists (`templates/go-no-go-release-gate.md`).

## Verification & Readiness Checklist

- [ ] CI enforces `modern-gov wcag-scan --level aa --fail-on-findings` on all public templates.
- [ ] Manual keyboard + screen-reader testing covers all core citizen journeys every release.
- [ ] Staging load tests verify 10x–50x surge capacity prior to major architecture or CMS waves.
- [ ] Every production deployment passes `modern-gov release-gate` outside active freeze windows.
