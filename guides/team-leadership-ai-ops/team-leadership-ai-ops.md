---
name: team-leadership-ai-ops
description: Leadership hub for coaching cross-discipline engineers (Dev/QA/Infra/Sec), governing AI-assisted engineering safely in the public sector, and maintaining knowledge continuity.
category: team-leadership-ai-ops
guide-type: hub
roles: [manager, dev, qa, infra, sec]
standards: [NIST AI RMF, CCPA/CPRA, Public-Sector Ethics, SPACE]
systems: [Career Ladders, AI Coding Agents, Runbooks, Onboarding]
experimentalGuide: false
last-verified: 2026-04-01
---

# Engineering Leadership, Team Health & AI Operations Hub

## When to Use

Use this hub to build a resilient, high-trust 10-person cross-discipline team that retains institutional knowledge across staff rotations, develops clear growth paths across Dev/QA/Infra/Sec, and harnesses AI coding assistants safely without leaking citizen data or shipping hallucinated compliance failures.

## Recommended Operating Model & Implementation

1. **Coach All Four Disciplines Equally:** Establish clear, transparent competency expectations and 1:1 coaching rhythms for Software/Sitecore Engineers, QA/Accessibility Specialists, Cloud/SRE Engineers, and AppSec Engineers per {{ GUIDE_REF('coaching-dev-qa-infra-sec-career-ladders') }}.
2. **Adopt AI Coding Tools with Strict Public-Sector Guardrails:** Pair offline local guidance skills (`modern-gov-digital-guidance` across 10 coding-agent ecosystems) with strict zero-PII prompt hygiene, deterministic scanner verification, and human accountability per {{ GUIDE_REF('ai-assisted-engineering-guardrails-public-sector') }}.
3. **Eliminate Single-Point-of-Failure Bus Factors:** Institutionalize structured 30-60-90 onboarding playbooks, cross-discipline pairing, and version-controlled runbooks per {{ GUIDE_REF('onboarding-playbooks-knowledge-continuity') }}.

## Anti-Patterns & Audit Findings

- **Managing Only Developers While Ignoring QA/Infra/Sec Growth:** Treating QA, SRE, and Security engineers as second-class support roles drives specialist turnover and leaves single points of failure across critical compliance domains.
- **Shadow AI Adoption Without Data-Boundary Rules:** Banning AI blindly drives engineers to paste proprietary or citizen data into personal web chats; approve safe, zero-data-retention tooling paired with strict offline skills and scanners instead.
- **Oral-Tradition Operations:** Relying on one veteran engineer's memory for Sitecore deployment quirks or draw-night WAF rules risks prolonged outages during PTO or turnover.

## Cross-Functional Team & Stakeholder Alignment

The Senior Software Development Manager runs structured bi-weekly 1:1s across all 10 team members, champions cross-training pairs (Dev shadowing WCAG audits, QA pairing on contract tests, Dev shadowing IaC deployments), and works with Agency Security and Legal to establish clear, realistic AI-assisted engineering standards.

## Verification & Readiness Checklist

- [ ] Every team member across Dev, QA, Infra, and Sec has an explicit role growth plan and bi-weekly 1:1.
- [ ] Written AI engineering guardrails prohibit pasting citizen PII, secrets, or agency contract data into external prompts.
- [ ] Every critical system capability (Sitecore, WCAG, Terraform/WAF, WLA-SCS/ATO) has at least one trained backup owner.
- [ ] Structured 30-60-90 onboarding playbook tested and updated by each new hire.
