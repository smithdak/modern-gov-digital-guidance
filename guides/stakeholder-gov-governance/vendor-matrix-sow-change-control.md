---
name: vendor-matrix-sow-change-control
description: Technical management of multi-vendor Statements of Work (SOW), deliverable acceptance gates, knowledge transfer, and formal change control in public-sector teams.
category: stakeholder-gov-governance
guide-type: operational
roles: [manager, dev, qa, sec]
standards: [Public Procurement Integrity, NIST SP 800-53 SA-4/SA-9, WLA-SCS:2024]
systems: [Deliverable Acceptance, GitHub, CI/CD]
experimentalGuide: false
last-verified: 2026-04-01
---

# Vendor Matrix Management & SOW Change Control

## When to Use

Use this guide when a 10-person agency or blended delivery team collaborates with external system integrators, SaaS vendors (e.g., SitecoreAI, CDN/WAF providers, cloud hosting partners), or specialized security/accessibility contractors under formal Statements of Work (SOWs) and public-sector change-control rules.

## Recommended Operating Model & Implementation

1. **Define Objective, Automated Deliverable Acceptance Criteria (DED):** Every vendor Deliverable Expectation Document (DED) must require verifiable technical proof before invoice sign-off:
   - Passing unit/integration tests and clean `modern-gov scan --suite all` readiness score.
   - Zero Level A/AA automated WCAG defects (`wcag-scan --level aa`) plus manual assistive-technology sign-off.
   - Complete Infrastructure-as-Code (Terraform/Bicep), runbooks, ADRs, and SBOM artifacts committed into the agency's version-controlled repository.
2. **Maintain a Clear RACI Across Internal & External Teams:** Explicitly assign **Responsible** and **Accountable** roles per capability (code authoring, PR approval, production deployment, incident response, security sign-off). Agency staff or designated technical leads must retain final PR merge and production deployment authority (segregation of duties under WLA-SCS:2024 and NIST CM-3).
3. **Route All Scope Changes Through Formal Change Control:** Never authorize out-of-scope vendor work via chat or email. Document impact on hours, cost, schedule, and compliance in a formal Change Request (CR) reviewed by Engineering Manager, Contract Manager, and Security before execution.
4. **Enforce Continuous Knowledge Transfer (Not Last-Week Shadowing):** Mandate pair-programming, co-authored PR reviews, and documented operational runbooks from Sprint 1 onward per {{ GUIDE_REF('onboarding-playbooks-knowledge-continuity') }}.

## Anti-Patterns & Audit Findings

- **Accepting Deliverables Based on Slide Decks Instead of Working Code:** Signing off milestones without running automated security, IaC, and WCAG scans in agency CI/CD transfers hidden defects to the operations team permanently.
- **Single-Vendor Knowledge Monopolies:** Allowing external contractors to hold sole admin credentials, undocumented Terraform state, or proprietary deployment scripts creates severe operational risk at contract expiration.
- **Informal Out-of-Scope Work ("Handshake Promises"):** Directing vendors to build uncontracted features triggers unauthorized commitment findings in public-sector financial audits and legal disputes.

## Cross-Functional Team & Stakeholder Alignment

### Engineering Manager & Stakeholder Responsibilities

The Engineering Manager defines technical acceptance criteria inside DEDs, tracks vendor milestone quality objectively, coordinates with the agency Contract Manager on any SOW Change Requests, and strictly respects public procurement ethics walls (zero bid steering or unauthorized commitments; see {{ GUIDE_REF('public-sector-scope-and-ethics-boundary') }}).

### Dev, QA, Infra & Sec Ownership Split

Dev reviews all vendor pull requests against agency architecture and Sitecore/Next.js standards; QA independently validates vendor functional, WCAG 2.2 AA, and surge performance claims; Infra enforces agency-owned IaC state and zero standing privileged vendor access; Sec verifies NIST SA-4/SA-9 supply-chain compliance, SBOMs, and vendor background/access revocation procedures.

### Stage Handoffs, Gates & Escalation Paths

Vendor deliverables enter a formal 5-to-10-business-day technical acceptance review window. Rejected deliverables return with specific failing scanner findings, WCAG defect IDs, or missing runbook links; repeated quality failures escalate jointly to the vendor engagement executive and agency Contract Manager with documented SLA cure notices.

### Concrete Deliverables & Audit Artifacts

Required records include signed Deliverable Expectation Documents (DEDs), automated CI/CD acceptance scan logs (SARIF + WCAG reports), formal SOW Change Request logs, vendor access provisioning/deprovisioning audit trails, and verified knowledge-transfer completion checklists.

## Verification & Readiness Checklist

- [ ] Every active vendor SOW deliverable has automated code, security, IaC, and WCAG acceptance gates.
- [ ] All source code, Terraform/Bicep modules, and runbooks live continuously in agency-owned repositories.
- [ ] Zero out-of-scope work proceeds without written Contract Manager and Engineering Manager change control.
- [ ] Vendor privileged access follows least-privilege JIT rules with immediate offboarding revocation.
