# DESIGN.md — Civic Engineering Precision Visual System

## Surface Mode & Visual World

- **Primary Modes:** **Orient** (Overview plain-language onboarding, role paths, and direct launchpad), **Operate** (Team Workbench calculators, CSV evaluators, offline auditor, deliverable builder), and **Read** (54 Guides, Standards & Deadlines tracker, 67 Scanner Rules catalog).
- **Visual World ("Civic Engineering Precision"):** Inspired by high-trust public-infrastructure technical manuals, precision engineering schedules, and institutional architectural specifications. High-contrast ink on calm stone/slate surfaces, crisp 1px hairlines, disciplined typographic hierarchy, tabular numerals for all schedules and compliance scores, and zero decorative clutter.
- **Offline & Zero-CDN Contract:** Zero external fonts, zero external scripts, zero external stylesheets, zero analytics. Loads identically over `https://` (GitHub Pages) and `file://` (double-clicked locally).

## Color Tokens & Contrast Guarantees

All color pairs are verified against WCAG 2.1/2.2 Level AA (and AAA for primary reading copy). Native `color-scheme: light dark` ensures scrollbars, form controls, and focus indicators adapt cleanly.

### Light Theme (Default)

| Token | Value | Usage & Contrast |
|---|---|---|
| `--bg-ground` | `#f7f8fa` | Warm architectural stone page ground |
| `--bg-surface` | `#ffffff` | Primary reading/workbench surface (`1px solid var(--border-subtle)`) |
| `--bg-surface-muted` | `#eef1f6` | Table headers, code blocks, subtle well fills |
| `--ink-primary` | `#0f172a` | Primary body and headings (`>= 16.5:1` on `#ffffff`, `>= 15.4:1` on `#f7f8fa`) |
| `--ink-secondary` | `#334155` | Secondary metadata and labels (`>= 9.4:1` on `#ffffff`) |
| `--ink-muted` | `#475569` | Captions and subtle annotations (`>= 7.0:1` on `#ffffff`) |
| `--accent-primary` | `#1d4ed8` | Civic cobalt-navy active controls, links, primary buttons (`>= 6.7:1` on `#ffffff`, white text on `#1d4ed8` >= `6.7:1`) |
| `--accent-hover` | `#1e40af` | Primary interactive hover state |
| `--accent-tint` | `#eff6ff` | Selected tab / active filter surface |
| `--border-subtle` | `#cbd5e1` | Crisp 1px surface boundaries (`>= 3.0:1` UI contrast for controls via `--border-strong: #64748b`) |
| `--status-pass-ink` / `--status-pass-bg` | `#065f46` / `#ecfdf5` | Emerald GO / Pass readiness (`>= 7.5:1`) |
| `--status-warn-ink` / `--status-warn-bg` | `#92400e` / `#fffbeb` | Amber CONDITIONAL / Warning (`>= 6.8:1`) |
| `--status-fail-ink` / `--status-fail-bg` | `#991b1b` / `#fef2f2` | Crimson NO-GO / Blocking finding (`>= 7.9:1`) |

### Dark Theme (`[data-theme="dark"]` or `prefers-color-scheme: dark`)

| Token | Value | Usage & Contrast |
|---|---|---|
| `--bg-ground` | `#0b111a` | Deep slate-navy ground |
| `--bg-surface` | `#111827` | Elevated workbench surface |
| `--bg-surface-muted` | `#1e293b` | Code wells, table headers, input backgrounds |
| `--ink-primary` | `#f1f5f9` | Primary ink (`>= 15.8:1` on `#111827`) |
| `--ink-secondary` | `#cbd5e1` | Secondary ink (`>= 10.8:1` on `#111827`) |
| `--ink-muted` | `#94a3b8` | Muted metadata (`>= 6.0:1` on `#111827`) |
| `--accent-primary` | `#60a5fa` | Luminous civic blue (`>= 7.6:1` on `#111827`; dark ink `#0b111a` on filled buttons `>= 8.2:1`) |
| `--accent-hover` | `#93c5fd` | Hover highlight |
| `--accent-tint` | `#172554` | Active tab / focus tint |
| `--border-subtle` | `#334155` | Crisp dark hairline |
| `--border-strong` | `#64748b` | Control borders (`>= 3.2:1`) |
| `--status-pass-ink` / `--status-pass-bg` | `#6ee7b7` / `#064e3b` | High-contrast emerald (`>= 7.9:1`) |
| `--status-warn-ink` / `--status-warn-bg` | `#fcd34d` / `#451a03` | High-contrast amber (`>= 10.2:1`) |
| `--status-fail-ink` / `--status-fail-bg` | `#fca5a5` / `#450a0a` | High-contrast crimson (`>= 7.8:1`) |

## Typography & Reading Measure

- **Sans Stack:** `system-ui, -apple-system, "Segoe UI", Roboto, "Helvetica Neue", Arial, sans-serif` (zero external font requests; crisp native OS legibility across agency Windows/macOS laptops).
- **Monospace Stack (strictly for code, rule IDs, CLI commands, CSV samples, and numerical metrics):** `ui-monospace, SFMono-Regular, Menlo, Consolas, "Liberation Mono", monospace`.
- **Reading Measure:** `68ch` max-width on guide prose (`min(68ch, 100%)`), `text-wrap: balance` on display/section headings, heading tracking floor `-0.025em` (never tighter than `-0.04em`).
- **Tabular Numerals:** `font-variant-numeric: tabular-nums` enforced on all tables, readiness scores, sprint capacity percentages, WSJF scores, and regulatory countdown dates.

## Layout, Navigation & Responsive Zero-Overflow Rules

1. **Single-Row Sticky Header & Navigation:** Brand mark (`assets/logo.svg` inline SVG) + 5 top-level mode tabs (*Overview*, *Team Workbench*, *54 Guides*, *Standards & Deadlines*, *67 Scanner Rules*) + Theme toggle. On mobile (`<= 768px`), the navigation tab strip remains a clean single-row horizontally scrollable sticky bar with `44px` minimum tap height and zero page-level horizontal overflow (`document.documentElement.scrollWidth === window.innerWidth` at `390x844` and `1280x800`).
2. **Stacked Card-Tables on Mobile (`<= 768px`):** Every data table (PI capacity matrix, WSJF backlog, ROAM risks, release gate checklist, modernization wave table, deadline tracker, control crosswalk, scanner rules) converts on `<= 768px` to stacked rows using `td[data-label]::before` so dense tables never force horizontal page scroll.
3. **Form & Touch Ergonomics:** All inputs, selects, and textareas use `font-size: 16px` on mobile to prevent iOS/Android auto-zoom, and all interactive controls meet WCAG 2.2 SC 2.5.8 (`>= 24x24px` minimum, `44px` target height for touch controls).
4. **Browser Surfaces & Native Platform Primitives:** Custom `::selection`, `caret-color`, `accent-color: var(--accent-primary)`, `:focus-visible` (`2px solid var(--accent-primary)` with `2px` offset), `text-underline-offset: 0.18em`, `text-wrap: pretty` on reading prose, `scrollbar-gutter: stable` on `html` and `.guide-list-pane` (with `overscroll-behavior: contain`), `scroll-padding-top` / `scroll-margin-top` to keep sticky-header anchor scrolling clear (WCAG 2.2 SC 2.4.11), `content-visibility: auto` on off-screen result cards and code blocks (reset to `content-visibility: visible !important` in `@media print`), progressive `field-sizing: content` on bounded `<textarea>` inputs, and `<meta name="color-scheme" content="light dark">` + `<meta name="theme-color">` for native browser chrome.

## Motion Craft & Accessibility

- **Authored Motion:** Subtle exponential ease-out (`cubic-bezier(0.22, 1, 0.36, 1)`) scoped strictly to specific properties (`background-color`, `border-color`, `color`, `transform`, `opacity`). **Never use `transition: all`**.
- **Reduced Motion & Forced Colors:** Full `@media (prefers-reduced-motion: reduce)` rule disabling transitions and animations cleanly, plus `@media (forced-colors: active)` high-contrast borders and `2px solid Highlight` focus rings. Native `[hidden]` is enforced with `[hidden] { display: none !important; }` alongside `.is-hidden`, and `#live-status` (`aria-live="polite"`) remains separate from the purely visual `#status-toast` (`aria-hidden="true"`).
- **Print Stylesheet (`@media print`):** Hides navigation chrome, upload dropzones, filter bars, and status toasts; resets `content-visibility: visible !important` and dark-theme CSS custom properties to render high-contrast black-on-white steering committee PDFs with clean page breaks and expanded tables.

## Absolute Craft Floor Bans (Enforced)

- No kicker/eyebrow labels above headings.
- No gradient text.
- No nested cards (elevation declared once via 1px hairline border; never border + heavy shadow ghost cards).
- No one-sided colored accent bars on rounded boxes (use full border, subtle tint, or leading icon/badge).
- No emoji icons anywhere in UI chrome (consistent 1.75px-stroke inline SVGs only).
- No `innerHTML` anywhere in `docs/app.js` (strict safe DOM API construction).
