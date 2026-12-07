---
name: cloud-infra-sre
description: Operational hub for Azure/AWS commercial & GovCloud landing zones, Terraform/Bicep IaC hardening, CDN/WAF surge defense, and zero-downtime blue/green DR.
category: cloud-infra-sre
guide-type: hub
roles: [infra, sec, dev, manager]
standards: [NIST SP 800-53 SC-7/CP-10, GovRAMP, WLA-SCS:2024, CIS Benchmarks]
systems: [Azure GovCloud, AWS GovCloud, Terraform, Bicep, AKS, EKS, CDN/WAF]
experimentalGuide: false
last-verified: 2026-04-01
---

# Cloud Infrastructure, IaC & SRE Operations Hub

## When to Use

Use this operational hub to architect, harden, and operate resilient public-sector cloud platforms supporting high-surge citizen portals, Sitecore XP 10.4 coexistence, SitecoreAI/Next.js BFF containers, and regulated backend APIs across Azure or AWS commercial and GovCloud regions.

## Recommended Operating Model & Implementation

1. **Build Sovereign, Segmented Cloud Landing Zones:** Isolate public DMZ/edge layers, BFF workloads, and regulated PII/gaming data zones across dedicated subscriptions/accounts with private endpoints and zero internet-exposed admin ports (`INF-003`) per {{ GUIDE_REF('azure-aws-govcloud-landing-zones') }}.
2. **Enforce 100% IaC & Automated Policy-as-Code:** Manage every cloud resource via versioned Terraform or Bicep, block manual portal drift, run `modern-gov scan --suite infra` (`INF-001`..`INF-012`) on every PR, and enforce immutable container images and non-root workloads per {{ GUIDE_REF('terraform-bicep-iac-drift-policy-as-code') }}.
3. **Absorb 10x–50x Surges & Bots at the CDN/WAF Edge:** Terminate TLS 1.2+/1.3, enforce OWASP WAF rulesets, bot defense, rate limits (`INF-011`), and aggressive edge caching before traffic touches compute per {{ GUIDE_REF('cdn-waf-bot-defense-peak-surge-survival') }}.
4. **Guarantee Zero-Downtime Releases & Proven DR Recovery:** Deploy exclusively via blue/green or canary slots with verified Kubernetes readiness/liveness probes (`INF-007`, `INF-008`) and rehearse RTO/RPO regional failover regularly via {{ GUIDE_REF('zero-downtime-blue-green-dr-rto-rpo') }}.

## Anti-Patterns & Audit Findings

- **ClickOps Production Changes:** Editing firewall rules or storage ACLs directly in the Azure/AWS console breaks IaC parity, creates undocumented public storage buckets (`INF-001`), and fails NIST CM-2/CM-3 audits.
- **Single-Region, Untested Backup Plans:** Claiming a 1-hour RTO/15-minute RPO in ATO documentation without ever executing a live failover and restore drill fails WLA-SCS:2024 and GovRAMP CP-4 inspections.
- **Unpinned Container Tags & Root Pods:** Deploying `:latest` tags (`INF-006`) running as `root` (`INF-005`) with unlimited CPU/memory (`INF-009`) causes nondeterministic rollbacks and noisy-neighbor cluster meltdowns under surge load.

## Cross-Functional Team & Stakeholder Alignment

### Engineering Manager & Stakeholder Responsibilities

The Engineering Manager protects Infra's `30%` KTLO reserve for OS/cluster patching, drift cleanup, and scheduled DR game days, while reporting availability SLOs, failover drill results, and cloud FinOps forecasts transparently to agency CIO and Finance stakeholders every quarter.

### Dev, QA, Infra & Sec Ownership Split

Infra authors reusable Terraform/Bicep modules, Kubernetes/container hardening specs, CDN/WAF rules, and DR automation; Dev builds stateless, probe-ready containers with clean graceful shutdown; QA validates surge headroom and failover behavior during load tests; Sec reviews landing-zone trust boundaries, KMS encryption, WAF posture, and CIS/GovRAMP compliance checks.

### Stage Handoffs, Gates & Escalation Paths

Every infrastructure PR runs `terraform plan` (or Bicep `what-if`) plus `modern-gov scan --suite infra --fail-on-findings` before independent peer approval. Production infrastructure changes follow the identical Go/No-Go gate and draw-window change-freeze schedule as application code; unapproved console drift alerts trigger mandatory remediation within 24 hours.

### Concrete Deliverables & Audit Artifacts

Maintained artifacts include Git-versioned Terraform/Bicep landing-zone modules, encrypted remote state configurations, automated `infra-scan` SARIF reports, WAF/CDN policy baselines, and quarterly DR failover game-day completion logs.

## Verification & Readiness Checklist

- [ ] `modern-gov scan --suite infra --fail-on-findings` scores `100/100 (A+)` across IaC, Dockerfiles, K8s, and CI workflows.
- [ ] Zero manual ClickOps changes permitted in production subscriptions/accounts (drift detection active).
- [ ] Public ingress endpoints protected by managed WAF, rate limiting, and TLS 1.2+ minimum.
- [ ] Multi-region backup and blue/green rollback verified within the past quarter.
