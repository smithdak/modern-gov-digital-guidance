---
name: public-sector-scope-and-ethics-boundary
description: Non-negotiable legal, ethical, privacy, and compliance boundaries governing engineering teams and AI coding assistants in regulated public-sector work.
category: stakeholder-gov-governance
guide-type: operational
roles: [manager, dev, qa, infra, sec]
standards: [NIST SP 800-53 AU-10/CM-3, WLA-SCS:2024 G.1/G.2, CCPA/CPRA, ADA Title II]
systems: [modern-gov CLI, AI Coding Assistants, CI/CD]
experimentalGuide: false
last-verified: 2026-04-01
---

# Public-Sector Scope, Compliance & Ethics Boundaries

## When to Use

Use this foundational boundary guide during team onboarding, AI tool enablement, vendor kickoffs, and any high-pressure release or audit situation where stakeholders or automated workflows might be tempted to cut compliance corners. This policy also defines the strict in-scope vs. prohibited-action rules enforced by `modern-gov scan` (`SEC-016`, `SEC-017`, `SEC-018`).

## Recommended Operating Model & Implementation

1. **In-Scope Engineering & Leadership Domain:** Authorized practices include SAFe/Agile PI planning, executive alignment, Sitecore XP/SitecoreAI modernization, Dev/QA/Infra/Sec engineering, WCAG 2.1/2.2 AA accessibility remediation, high-surge SRE, NIST/GovRAMP/WLA-SCS:2024 control engineering, and objective audit evidence packaging.
2. **Four Non-Negotiable Prohibited Actions (Hard Red Lines):**
   - **No Procurement Interference or Bid-Rigging:** Engineering teams provide neutral technical criteria and fair market research only — never tailor specs to favor a specific bidder, leak sealed procurement information, or lobby evaluators.
   - **No Bypassing Statutory Security, ATO, or Change-Freeze Controls:** Never disable authentication, skip CAB/ATO sign-offs, or push unapproved production changes during draw-night or statutory freeze windows (flagged by `SEC-018`).
   - **No Fabricating Accessibility, Security, or Compliance Attestations:** Every WCAG certification, pen-test closure, POA&M milestone, and WLA-SCS audit package must reflect verified evidence — never falsify pass logs or hide known Level A/AA or Critical/High findings (flagged by `SEC-017`).
   - **No Exposing Unredacted Citizen PII or Credentials to External LLMs or Logs:** Never paste SSNs, dates of birth, claim records, API keys, or proprietary contract artifacts into public AI prompts or plaintext application logs (flagged by `SEC-008`, `SEC-016`; see {{ GUIDE_REF('ai-assisted-engineering-guardrails-public-sector') }}).
3. **Open-Source & Data Neutrality Hygiene:** Keep shared frameworks, documentation templates, and test fixtures 100% synthetic and stripped of real agency contract numbers, internal URLs, secrets, or employee names.

## Anti-Patterns & Audit Findings

- **"Just This Once" Emergency Freeze Overrides Without Authorization:** Deploying an unreviewed hotfix during a regulated draw window breaks WLA-SCS:2024 integrity controls and triggers mandatory incident reporting to gaming/oversight auditors.
- **Rubber-Stamping Biennial Accessibility Declarations:** Signing state accessibility certifications (e.g., AB 434 / Gov. Code § 11546.7) without live automated and manual screen-reader verification creates direct legal exposure under DOJ ADA Title II.
- **Copy-Pasting Production Logs into External Chat Tools:** Troubleshooting a production bug by pasting stack traces containing citizen claim IDs, emails, or session tokens violates CCPA/CPRA and state data-breach statutes.

## Cross-Functional Team & Stakeholder Alignment

### Engineering Manager & Stakeholder Responsibilities

The Senior Software Development Manager enforces an unambiguous psychological-safety culture where any engineer can pull the "stop-the-line" cord on an ethics, privacy, change-freeze, or attestation-integrity issue with full management backing. Managers push back firmly against schedule pressure that requests unverified compliance sign-offs and document every formal risk exception transparently with executive sponsors.

### Dev, QA, Infra & Sec Ownership Split

Dev configures automated PII redaction and avoids hardcoded secrets or bypass flags; QA ensures every accessibility and functional test result in certification packets is reproducible and unedited; Infra enforces branch protection, signed commits, and CI/CD freeze-window blocks technically; Sec audits scanner findings (`SEC-016`, `SEC-017`, `SEC-018`), reviews AI tooling approvals, and coordinates with the agency Privacy and Ethics Officers.

### Stage Handoffs, Gates & Escalation Paths

Any suspected procurement impropriety, control bypass attempt, fabricated test record, or citizen PII leak triggers immediate halt of the affected release pipeline and mandatory notification to the Information Security Officer, Privacy Officer, and Agency Legal/Ethics Counsel within established incident timelines.

### Concrete Deliverables & Audit Artifacts

Required artifacts include signed annual team ethics and AI-usage acknowledgments, CI/CD logs proving `SEC-016`/`SEC-017`/`SEC-018` enforcement across every pull request, immutable change-freeze override authorization logs (when genuine SEV-1 emergencies require Authorizing Official sign-off), and redacted synthetic test datasets.

## Verification & Readiness Checklist

- [ ] CI/CD enforces `modern-gov scan --suite security --fail-on-findings` including `SEC-016`, `SEC-017`, and `SEC-018`.
- [ ] All non-production and test fixtures use 100% synthetic data (zero real citizen PII or secrets).
- [ ] Team members know the exact escalation path to CISO, Privacy Officer, and Ethics Counsel.
- [ ] Formal emergency-change process requires documented executive and security sign-off (never ad-hoc bypasses).
