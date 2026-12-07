---
name: sitecore-authoring-governance-accessibility
description: Preventing ADA Title II regressions at the CMS source through Sitecore template validators, mandatory alt-text guards, workflow gates, and accessible authoring training.
category: sitecore-modernization
guide-type: operational
roles: [manager, dev, qa, sec]
standards: [ADA Title II (28 CFR Part 35), WCAG 2.2 AA, CA AB 434 / SIMM 25B]
systems: [SitecoreAI, Sitecore XP 10.4, Content Editor, Pages]
experimentalGuide: false
last-verified: 2026-04-01
---

# Sitecore Authoring Governance & Shift-Left Accessibility

## When to Use

Use this operational playbook to stop WCAG 2.1/2.2 Level AA accessibility defects *before* agency content editors publish pages — essential for sustaining DOJ ADA Title II (April 26, 2027) and state biennial accessibility certification across hundreds of frequently updated public pages.

## Recommended Operating Model & Implementation

1. **Enforce Structural Accessibility & Media Hygiene Inside CMS Templates:** Do not rely on editor memory alone. Engineer accessibility and layout-stability constraints directly into Sitecore templates and Content SDK components:
   - Require non-empty `Alt Text` (or an explicit `Is Decorative` boolean toggle that outputs `alt=""`) on every Media/Image field template and enforce a rendering guard (`SC-014`).
   - Propagate intrinsic image dimensions (`width` and `height` from Sitecore Media Library metadata) to rendered `<img>` / `<Image>` tags to prevent Cumulative Layout Shift (`CLS <= 0.1`); load above-the-fold LCP hero media eagerly (`fetchpriority="high"`) while applying `loading="lazy"` strictly to below-the-fold media.
   - Govern inline `<svg>` assets in component templates: require `role="img"` plus an explicit `<title>` (or `aria-label`) for informative graphics, and enforce `aria-hidden="true"` + `focusable="false"` for purely decorative icons.
   - Ban unmuted autoplay `<video>` / `<audio>` components in CMS templates and RTE embeds (`WCAG-022`), requiring explicit user-initiated playback controls, captions, and transcripts.
   - Expose semantic heading-level selectors (`h2`, `h3`, `h4`) bounded to valid hierarchy slots rather than letting editors drop `<h1>` inside rich-text body blocks (`WCAG-006`).
   - Strip dangerous Rich-Text Editor (RTE) toolbar actions: remove arbitrary inline font-color pickers (which break `4.5:1` contrast `WCAG-012`), inline `style` attributes, nested layout tables, and `<marquee>`/`<blink>` tags.
2. **Require Accessible Link & Document Workflows:** Add Sitecore workflow validation rules flagging generic link labels ("click here", "read more" — `WCAG-019`) and blocking publication of untagged PDFs unless accompanied by an accessible HTML equivalent or verified PDF/UA remediation record.
3. **Run Automated `wcag-scan` on Staging Preview URLs Before Publish:** Hook staging preview builds to `modern-gov wcag-scan --level aa` so authors and QA receive immediate plain-language fix guidance prior to publishing high-visibility campaigns.
4. **Deliver Practical 60-Minute Editorial Accessibility Training:** Train agency communications staff quarterly on plain-language headings, meaningful alt text for infographics/jackpot banners, accessible data tables (`<th scope>`), and video caption/transcript workflows.

## Anti-Patterns & Audit Findings

- **Text Baked Into Promotional Images:** Uploading jackpot or announcement graphics containing embedded text with empty or filename alt text (`banner_final_v3.jpg`) fails WCAG 1.1.1 and 1.4.5 immediately.
- **Unrestricted Full-Toolbar Rich Text Editors:** Giving authors unrestricted HTML/color controls inevitably introduces `2.1:1` yellow-on-white callouts and broken ARIA markup within weeks of launch.
- **Autoplaying Unmuted Media & Missing Image Dimensions:** Embedding unmuted `<video autoplay>` campaigns (`WCAG-022`) disrupts screen-reader audio, while omitting `width`/`height` on authored images causes severe CLS jumps on mobile citizen portals.
- **Uploading Scanned Image PDFs as Official Notices:** Publishing image-only PDFs without OCR, tag trees, or HTML pages violates DOJ ADA Title II and CA AB 434 / SIMM 25B certification requirements.

## Cross-Functional Team & Stakeholder Alignment

### Engineering Manager & Stakeholder Responsibilities

The Engineering Manager partners directly with the Agency Communications Director and Accessibility Coordinator to agree on CMS workflow publishing gates so editorial teams understand why mandatory alt-text and heading checks protect the agency legally ahead of April 26, 2027 — while keeping urgent public-safety or draw-notice publishing fast through pre-approved accessible templates.

### Dev, QA, Infra & Sec Ownership Split

Dev builds hardened Sitecore templates, restricted RTE profiles, `Is Decorative` image fields, and automated workflow validators; QA runs staging `wcag-scan --level aa` audits, manual screen-reader checks on new templates, and quarterly editorial training; Infra integrates automated preview-environment scanning hooks; Sec reviews RTE HTML sanitization to block stored XSS (`SEC-001`) alongside accessibility enforcement.

### Stage Handoffs, Gates & Escalation Paths

Content authors draft pages in Staging -> Sitecore workflow validator enforces alt-text, link-text, and heading checks -> QA spot-checks major campaigns/new components -> Publisher approves release. Any urgent exception (such as a statutory third-party document requiring temporary accommodation) logs an explicit remediation ticket and contact accommodation before publication.

### Concrete Deliverables & Audit Artifacts

Maintained artifacts include the serialized Sitecore RTE/validator `.module.json` configs, the Agency Authoring Accessibility Playbook, quarterly editorial training attendance logs, and release-level `wcag-scan` evidence packets supporting {{ GUIDE_REF('state-biennial-accessibility-certification') }}.

## Verification & Readiness Checklist

- [ ] Every image template enforces required `Alt Text` or explicit `Is Decorative` flag (`SC-014`), outputs intrinsic `width`/`height` dimensions, and restricts `loading="lazy"` to below-the-fold media.
- [ ] Inline `<svg>` icons use `aria-hidden="true"` when decorative or `role="img"` + `<title>` when informative, and unmuted autoplay media is blocked (`WCAG-022`).
- [ ] Rich-Text Editor profiles disable arbitrary color pickers, raw script injection, and layout tables.
- [ ] Workflow validator warns/blocks generic link labels and untagged PDF uploads.
- [ ] Communications staff completed quarterly WCAG 2.2 AA authoring training with quick-reference guide.
