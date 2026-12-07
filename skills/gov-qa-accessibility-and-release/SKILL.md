---
name: gov-qa-accessibility-and-release
description: QA & Accessibility Engineer skill for DOJ ADA Title II (April 2027) WCAG 2.2 AA compliance, state biennial certification, surge load testing, and Go/No-Go release gates.
metadata:
  version: 1.0.0
  category: qa-accessibility-release
  roles: [qa]
---

# Public-Sector QA, Accessibility & Release Gate Skill

Activate this skill for WCAG 2.1/2.2 Level AA engineering ahead of DOJ ADA Title II (April 26, 2027), state biennial accessibility certification (e.g., CA AB 434 / Gov. Code § 11546.7 / CDT SIMM 25B), shift-left test pyramids, 10x–50x jackpot/event surge load testing, and deterministic Go/No-Go release gating.

## Primary Commands & Reference Guides

```bash
node skills/modern-gov-digital-guidance/modern-gov.mjs wcag-scan <file.html> --level aa --fail-on-findings
node skills/modern-gov-digital-guidance/modern-gov.mjs release-gate <release-readiness-checklist.csv>
node skills/modern-gov-digital-guidance/modern-gov.mjs scaffold accessibility-evidence --title "Q2 Certification Packet"
node skills/modern-gov-digital-guidance/modern-gov.mjs retrieve "ADA Title II April 2027 WCAG 2.2 AA biennial certification surge load test" --role qa
```

## Core Quality & Accessibility Guardrails

1. **Engineer to WCAG 2.2 Level AA (Not Overlays):** Enforce `>= 4.5:1` text contrast (`1.4.3`), `>= 3.0:1` UI contrast (`1.4.11`), `>= 24x24px` target sizing (`2.5.8`), visible non-obscured focus (`2.4.7`/`2.4.11`), valid landmarks, skip links, heading order, form AccName labels, and `prefers-reduced-motion`. Reject third-party accessibility overlay widgets.
2. **Pair Automated Scans With Manual Assistive-Technology Checks:** Run `wcag-scan` (Mode A CSSOM/AccName + optional Mode B headless CDP) on every PR AND validate critical citizen journeys manually with keyboard-only, NVDA, and VoiceOver.
3. **Test Surge Thundering Herds:** Include simultaneous draw-publication cache invalidation plus 4-hour soak testing before declaring peak readiness.
4. **Enforce Honest Go/No-Go Release Gates:** Any blocking `FAIL` in Dev, QA, Accessibility, Infra (including change-freeze windows), or Sec triggers an automatic `NO-GO`. Never fabricate pass attestations (`SEC-017`).
