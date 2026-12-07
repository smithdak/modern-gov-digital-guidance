---
name: ai-assisted-engineering-guardrails-public-sector
description: Governing AI coding assistants safely in regulated public-sector teams with zero-PII prompt rules, grounded offline guidance skills, and deterministic CI verification.
category: team-leadership-ai-ops
guide-type: playbook
roles: [manager, dev, qa, infra, sec]
standards: [NIST AI RMF 1.0, CCPA/CPRA, OWASP LLM Top 10, NIST SP 800-53]
systems: [modern-gov CLI, AI Coding Agents, 10-Ecosystem Skills, CI/CD]
experimentalGuide: false
last-verified: 2026-04-01
---

# AI-Assisted Engineering Guardrails for Public-Sector Teams

## When to Use

Use this playbook when enabling AI coding assistants (GitHub Copilot, Claude Code, Cursor, Gemini CLI, Codex, Kimi, Grok, Pi) across a regulated public-sector engineering team so engineers gain real productivity while eliminating hallucinated EOL packages, compliance regressions, and citizen data exposure.

## Recommended Operating Model & Implementation

1. **Enforce Bright-Line Data & Prompt Hygiene (Zero Exceptions):**
   - Use strictly agency-approved, enterprise zero-data-retention (ZDR) AI tiers or fully local/offline models — never paste code into consumer free-tier chats that train on inputs.
   - **Never input unredacted citizen PII** (SSNs, dates of birth, claim IDs, addresses, emails), **production secrets/keys**, **sealed procurement bids**, or **sensitive vulnerability/exploit details** into external LLM prompts ({{ GUIDE_REF('public-sector-scope-and-ethics-boundary') }}).
2. **Ground Agents in Verified Offline Guidance (Defeat AI Hallucinations):** Unguided LLMs routinely recommend EOL `@sitecore-jss/*` (June 2026), skip DOJ ADA Title II (April 2027) WCAG 2.2 SC 2.5.8 target sizing, reference "StateRAMP" instead of **GovRAMP**, omit `WLA-SCS:2024` draw-freeze controls, or output insecure `:latest` / `root` Dockerfiles. Install this repository's offline skill suite locally (`modern-gov install --all --agent all`) so agents retrieve deterministic, verified guidance via `modern-gov retrieve` with zero outbound network calls.
3. **Treat All AI-Generated Code as Untrusted Draft Code:** Every AI-assisted PR must pass identical human peer review, unit/contract tests, and `modern-gov scan --suite all --fail-on-findings` (`security`, `infra`, `sitecore`, `wcag`) before merge — the human author retains 100% legal and technical accountability for every line merged.
4. **Verify License & Supply-Chain Cleanliness:** Reject AI-suggested unvetted third-party npm/NuGet dependencies ("slopsquatting" package hallucinations) by verifying every new package against approved registries, licenses, and SBOM scans (`SEC-015`).

## Anti-Patterns & Audit Findings

- **Pasting Production Stack Traces Containing Citizen Claim Records Into Public AI Chats:** Triggers an immediate reportable data breach under state privacy laws and CCPA/CPRA.
- **"Vibe-Coding" Compliance & Accessibility Controls Without Scanning:** Accepting LLM-generated React/HTML or Terraform blindly introduces broken ARIA IDREFs, `2.8:1` contrast failures, open `0.0.0.0/0` security groups, and unprotected revalidation endpoints.
- **Accepting AI-Fabricated Audit or Accessibility Attestations:** Allowing an agent to generate synthetic compliance sign-off text without real scan execution violates `SEC-017` and statutory ethics mandates.

## Cross-Functional Team & Stakeholder Alignment

Engineering Manager aligns AI tooling policy with Agency CISO, Privacy Officer, and Procurement before rollout; Sec validates ZDR enterprise contracts and reviews OWASP LLM risks; Dev and QA install the 6 role-aligned offline skill packs and enforce automated 67-rule CI gating on all AI-assisted PRs; Infra ensures CI checks run deterministically regardless of which editor generated the diff.

## Verification & Readiness Checklist

- [ ] Only agency-approved ZDR or offline AI tools are permitted; consumer training tiers blocked.
- [ ] All engineers trained on strict zero-PII, zero-secrets, zero-procurement-leak prompt hygiene.
- [ ] Offline `modern-gov-digital-guidance` skill packs installed across team coding agents.
- [ ] 100% of AI-assisted PRs verified by human review + `modern-gov scan --suite all --fail-on-findings`.
