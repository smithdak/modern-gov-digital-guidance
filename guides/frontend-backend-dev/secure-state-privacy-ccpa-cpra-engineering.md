---
name: secure-state-privacy-ccpa-cpra-engineering
description: Implementing CCPA/CPRA citizen privacy controls, Global Privacy Control (Sec-GPC) enforcement, data minimization, and PII-safe telemetry on public portals.
category: frontend-backend-dev
guide-type: playbook
roles: [dev, sec, qa, manager]
standards: [CCPA/CPRA, NIST SP 800-53 PT Family, NIST Privacy Framework, WLA-SCS:2024 A.5.34]
systems: [Next.js, .NET, CDN, OpenTelemetry, Consent Management]
experimentalGuide: false
last-verified: 2026-04-01
---

# Citizen Privacy, CCPA/CPRA & `Sec-GPC` Engineering

## When to Use

Use this guide whenever designing analytics, telemetry, consent banners, citizen forms, or personalization features on state digital portals to uphold citizen privacy expectations, CCPA/CPRA opt-out rights, and NIST SP 800-53 Privacy Control (`PT`) obligations.

## Recommended Operating Model & Implementation

1. **Honor Global Privacy Control (`Sec-GPC: 1`) Automatically:** Check both server-side HTTP header `request.headers.get("sec-gpc") === "1"` and client-side `navigator.globalPrivacyControl === true` (`SC-013`). When active, automatically suppress non-essential marketing/cross-context trackers without forcing citizens through multi-click consent dark patterns.
2. **Practice Strict Data Minimization & Purpose Limitation:** Collect only the minimum data fields legally required to deliver the public service. Never collect SSNs, dates of birth, or geolocation coordinates in general web analytics or public CMS forms; isolate statutory tax/claim forms inside dedicated encrypted GovCloud/regulated endpoints with short retention schedules.
3. **Eliminate Third-Party Pixel & Session-Replay PII Leaks:** Ban uncontrolled third-party session-replay scripts on authenticated or form pages where keystroke/DOM capture could exfiltrate citizen PII. Gate every analytics script behind strict CSP allowlists and Privacy Officer review.
4. **Build Accessible Privacy Controls:** Ensure cookie/privacy preference notices and "Your Privacy Choices" links satisfy full WCAG 2.2 AA keyboard focus, contrast (`4.5:1`), `24x24px` target sizing (`2.5.8`), and plain-language clarity.

## Anti-Patterns & Audit Findings

- **Ignoring `Sec-GPC: 1` Signals:** Continuing to fire third-party advertising or cross-site behavioral tags when a visitor sends Global Privacy Control violates California privacy enforcement standards (`SC-013`).
- **Passing Citizen Identifiers in URL Query Strings:** Putting `?email=...` or `?claimId=...` in GET URLs leaks citizen PII into CDN access logs, browser history, and third-party `Referer` headers.
- **Shadow Analytics Tags Injected via Tag Managers:** Allowing marketing contractors to inject unreviewed JavaScript via third-party tag managers bypasses CSP, degrades performance (`SC-012`), and introduces privacy and supply-chain vulnerabilities.

## Cross-Functional Team & Stakeholder Alignment

Engineering Manager coordinates with the Agency Privacy Officer before approving any new analytics or personalization tool; Dev implements server/client `Sec-GPC` guards and PII log redaction (`SEC-016`); QA adds automated tests asserting zero non-essential network calls when `Sec-GPC: 1` is active; Sec reviews data-flow diagrams and third-party subprocessor boundaries.

## Verification & Readiness Checklist

- [ ] Both `Sec-GPC: 1` HTTP header and `navigator.globalPrivacyControl` disable non-essential tracking (`SC-013`).
- [ ] Zero citizen PII appears in URL query strings, CDN logs, or application telemetry (`SEC-016`).
- [ ] Privacy preference UI passes full `wcag-scan --level aa` and keyboard-only testing.
- [ ] Data retention schedules documented and enforced automatically on every citizen data store.
