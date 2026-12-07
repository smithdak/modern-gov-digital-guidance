---
name: ada-title-ii-2027-wcag-22-engineering
description: Engineering public-sector portals to WCAG 2.1 and 2.2 Level AA ahead of the DOJ ADA Title II April 26, 2027 compliance deadline for entities >= 50,000 population.
category: qa-accessibility-release
guide-type: operational
roles: [manager, qa, dev, sec]
standards: [DOJ ADA Title II (28 CFR Part 35), WCAG 2.1 AA, WCAG 2.2 AA]
systems: [modern-gov wcag-scan, NVDA, JAWS, VoiceOver, Chrome CDP]
experimentalGuide: false
last-verified: 2026-04-01
---

# DOJ ADA Title II (April 2027) & WCAG 2.2 Level AA Engineering

## When to Use

Use this operational playbook across all public-facing web applications, Sitecore portals, mobile web views, and citizen forms to satisfy the DOJ ADA Title II Interim Final Rule (28 CFR Part 35 — **April 26, 2027** compliance deadline for state and local public entities serving `>= 50,000` population; **April 26, 2028** for `< 50,000` entities and special districts).

## Recommended Operating Model & Implementation

1. **Target WCAG 2.2 Level AA as the Engineering Floor:** While the DOJ rule legally mandates WCAG 2.1 Level AA, engineering directly to **WCAG 2.2 Level AA** eliminates expensive rework on modern mobile/focus criteria:
   - **SC 1.4.3 / 1.4.11 (Contrast & Forced Colors):** `>= 4.5:1` for normal text, `>= 3.0:1` for large text and non-text UI borders/focus rings (verified by `WCAG-012`, `WCAG-013`), plus `@media (forced-colors: active)` overrides preserving active borders and `2px solid Highlight` focus outlines in Windows High Contrast Mode.
   - **SC 2.4.7 / 2.4.11 (Focus Visible & Not Obscured):** Never strip `:focus` outlines (`WCAG-011`); apply `scroll-padding-top` on `html` and `scroll-margin-top` on headings/anchor targets so sticky headers and cookie banners never obscure focused interactive elements.
   - **SC 2.5.8 (Target Size Minimum — WCAG 2.2):** Every interactive control meets at least `24x24 CSS px` minimum (`44x44px` recommended on mobile touch UI; verified by `WCAG-014`).
   - **SC 1.4.10 (Reflow) & Ergonomic Typography:** Zero horizontal scrolling at `320 CSS px` width (`400%` desktop zoom), `scrollbar-gutter: stable` to prevent layout shift across dynamic panels, `text-wrap: balance` on headings and `text-wrap: pretty` on body copy, and clean mobile viewport support without disabling pinch-zoom (`WCAG-015`).
2. **Use Baseline Native Interactive Primitives (`<dialog>`, `popover`, `inert`, Reduced Motion):**
   - Prefer native `<dialog>` (with `.showModal()`) and the HTML `popover` attribute for modals, drawers, and disclosures to gain browser-managed top-layer stacking, `Escape` dismissal, and automatic focus restoration without fragile third-party focus-trap libraries.
   - Apply the `inert` attribute to background page containers when custom overlays are open so keyboard `Tab` navigation and screen readers remain cleanly scoped.
   - Guard all transitions, animations, and smooth scrolling (`scroll-behavior: smooth`) behind `@media (prefers-reduced-motion: reduce)` (`WCAG-021`).
3. **Run Two-Mode Automated Audits in CI (`modern-gov wcag-scan`):**
   - **Mode A (Pure-TS Offline CSSOM + DOM + AccName 1.2):** Runs anywhere with zero browser dependency, resolving `var(--...)` tokens, cascade specificity, alpha-composited sRGB contrast, landmarks, headings, IDREFs, and POUR `0–100` scoring.
   - **Mode B (Headless Chrome/Edge CDP Probe):** Adds live `getComputedStyle`, `getBoundingClientRect`, horizontal overflow, and `:focus-visible` verification with seamless fallback to Mode A.
4. **Mandate Manual Assistive-Technology Checks Every Release:** Test top citizen journeys (navigation, draw results/service lookup, forms/validation errors, modals/tabs) using keyboard-only (`Tab`, `Shift+Tab`, `Enter`, `Space`, `Escape`, arrow keys), **NVDA** (Windows), **VoiceOver** (macOS/iOS), and **TalkBack** (Android).
5. **Eliminate Accessibility Overlays:** Never rely on commercial third-party "accessibility overlay widgets" — DOJ guidance and disability advocates consistently confirm overlays fail to remediate underlying DOM/ARIA defects and often introduce new screen-reader conflicts.

## Anti-Patterns & Audit Findings

- **Buying an Accessibility Overlay Widget Instead of Fixing HTML/CSS:** Overlay scripts mask symptoms superficially while leaving broken form labels, contrast defects, and keyboard traps intact for ADA Title II complaints.
- **Using `<div onclick>` Instead of Native `<button>` or `<a href>`:** Non-semantic click handlers break keyboard activation, screen-reader roles, and focusability (`WCAG-009`).
- **Custom `z-index` Modal Divs Without Focus Restoration or `inert`:** Rebuilding modals from scratch causes background scroll bleed, missed `Escape` handling, and keyboard focus escaping behind backdrops instead of leveraging native `<dialog>` or `popover`.
- **Sticky Headers Without `scroll-padding-top`:** Focused anchor targets and form controls scroll behind fixed/sticky navigation bars, violating WCAG 2.2 SC 2.4.11 (Focus Not Obscured).
- **Disabling Pinch-to-Zoom (`user-scalable=no`):** Prevents low-vision citizens from magnifying content on mobile devices (`WCAG-015`).

## Cross-Functional Team & Stakeholder Alignment

### Engineering Manager & Stakeholder Responsibilities

The Engineering Manager tracks ADA Title II April 26, 2027 readiness as a top-level executive metric in every steering brief, secures dedicated PI capacity to remediate legacy templates and third-party widgets well ahead of Q1 2027, and rejects any vendor proposal proposing overlay widgets instead of standards-compliant semantic markup.

### Dev, QA, Infra & Sec Ownership Split

Dev implements semantic HTML, accessible design tokens, keyboard focus management, and mandatory Sitecore alt-text fields (`SC-014`); QA maintains automated `wcag-scan` suites and executes manual NVDA/VoiceOver/keyboard validation per journey; Infra integrates automated scanning and CDP render checks into CI/CD pipelines; Sec coordinates third-party VPAT compliance in procurement reviews alongside accessibility leads.

### Stage Handoffs, Gates & Escalation Paths

Every component PR runs `wcag-scan --level aa --fail-on-findings`; any new Level A or AA violation fails CI immediately. Third-party embedded widgets or legacy PDF archives that cannot be fixed within a single sprint require a logged remediation milestone and an accessible alternative accommodation approved by the Agency Accessibility Coordinator.

### Concrete Deliverables & Audit Artifacts

Deliverables include versioned `wcag-scan` SARIF/JSON outputs per release, manual keyboard/screen-reader journey checklists, third-party widget VPAT/ACR audits, and the updated public Accessibility Statement with citizen feedback channels.

## Verification & Readiness Checklist

- [ ] `modern-gov wcag-scan --level aa --fail-on-findings` achieves `100/100 (A+)` on core templates.
- [ ] Zero accessibility overlay scripts exist anywhere in the portal.
- [ ] Modals/drawers use native `<dialog>`/`popover` with `inert` background guards, `scroll-padding-top` prevents focus obscuring, and `@media (forced-colors: active)` + `prefers-reduced-motion: reduce` are verified.
- [ ] Keyboard-only and screen-reader (NVDA/VoiceOver) walkthroughs passed on all critical journeys.
- [ ] Zero horizontal overflow at `390x844` mobile and `320px` reflow (`400%` zoom); target sizes `>= 24x24px`.
