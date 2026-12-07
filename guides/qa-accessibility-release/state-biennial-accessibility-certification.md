---
name: state-biennial-accessibility-certification
description: Building auditable, honest state biennial executive accessibility certification packets aligned to frameworks such as California AB 434 (Gov. Code § 11546.7) and CDT SIMM 25B.
category: qa-accessibility-release
guide-type: operational
roles: [manager, qa, dev, sec]
standards: [CA Gov. Code § 11546.7 (AB 434), CDT SIMM 25B, ADA Title II, WCAG 2.1/2.2 AA]
systems: [modern-gov wcag-scan, Evidence Packets, CMS]
experimentalGuide: false
last-verified: 2026-04-01
---

# State Biennial Accessibility Certification & Audit Evidence

## When to Use

Use this guide when preparing biennial agency executive accessibility certifications (modeled on statutory frameworks like California Government Code § 11546.7 / AB 434 and CDT SIMM 25B, where agency CIOs and directors certify conformance by July 1 of odd-numbered years) so leadership signs with verified, reproducible technical evidence.

## Recommended Operating Model & Implementation

1. **Accumulate Certification Evidence Continuously (Every PI, Not Every Two Years):** Treat certification as an evergreen build output rather than a frantic spring audit:
   - Maintain a living **URL & Template Inventory** covering homepage, navigation, high-traffic citizen lookup/results pages, interactive forms, PDFs/documents, and accessibility help pages.
   - Archive `modern-gov wcag-scan --level aa` JSON/SARIF outputs plus manual keyboard/screen-reader test logs after every major release using `templates/accessibility-certification-evidence.md`.
2. **Verify Public Portal Disclosures Required by Statute:** Ensure the site footer prominently links to a current **Accessibility Statement** containing: the stated conformance target (WCAG 2.1/2.2 Level AA), date of latest verification, dated signed certification certificate (where statutorily required), and multi-channel citizen feedback/accommodation contacts (email, phone/TTY/711 relay, accessible web form).
3. **Document Open Exceptions & Compensating Accommodations Honestly:** Never fabricate `100%` pass attestations when known third-party widget or legacy PDF gaps exist (`SEC-017` prohibits attestation fabrication). Document each open gap transparently with severity, target remediation sprint, owner, and live citizen accommodation procedure.
4. **Conduct a Pre-Certification Mock Audit 90 Days Ahead:** Schedule an independent internal or third-party accessibility review during the PI preceding the statutory deadline so remediation fits inside planned capacity rather than emergency overrides.

## Anti-Patterns & Audit Findings

- **Signing Executive Certification Based on a Single Homepage Scan:** Certifying an entire state portal after checking only the landing page leaves deep citizen forms, PDFs, and mobile breakpoints exposed to immediate legal and state auditor findings.
- **Stale Certification Date or Dead Contact Email:** Publishing an accessibility statement referencing a departed staff member's inbox or an expired certification cycle fails basic compliance inspection.
- **Hiding Known Level A/AA Defects to Meet a Sign-Off Date:** Pressuring QA to suppress documented screen-reader failures violates statutory ethics boundaries ({{ GUIDE_REF('public-sector-scope-and-ethics-boundary') }}).

## Cross-Functional Team & Stakeholder Alignment

### Engineering Manager & Stakeholder Responsibilities

The Engineering Manager coordinates directly with the Agency Accessibility Coordinator, Communications Director, and CIO Office starting two quarters before each biennial certification date, delivering clean executive evidence packets, escalating legacy PDF or vendor widget remediation budgets early, and upholding complete attestation integrity.

### Dev, QA, Infra & Sec Ownership Split

QA leads inventory sampling, executes automated + manual assistive-technology verification, and assembles `templates/accessibility-certification-evidence.md`; Dev remediates markup, ARIA, contrast, and CMS template defects; Infra archives immutable release scan artifacts in CI storage; Sec verifies attestation integrity controls (`SEC-017`) and reviews public feedback-form privacy/PII handling.

### Stage Handoffs, Gates & Escalation Paths

90 days before certification: complete mock audit and lock remediation backlog -> 45 days prior: close all Level A/AA defects on critical journeys -> 15 days prior: finalize signed evidence binder for Agency CIO and Director review -> Publish updated certificate and statement on portal. Any unresolved Level A blocker escalates directly to Executive Steering Committee.

### Concrete Deliverables & Audit Artifacts

The certification binder comprises the complete template/URL inventory, dated `wcag-scan` automated reports, manual NVDA/JAWS/VoiceOver & keyboard test logs, third-party/PDF remediation tracker, and final signed executive certification notice published on the portal.

## Verification & Readiness Checklist

- [ ] Living accessibility evidence packet (`templates/accessibility-certification-evidence.md`) updated every release.
- [ ] Public Accessibility Statement verified with live contact channels, 711/relay info, and current verification date.
- [ ] All findings reported honestly with zero suppressed or fabricated attestations (`SEC-017` clean).
- [ ] 90-day pre-certification mock audit scheduled inside the PI calendar.
