---
name: azure-aws-govcloud-landing-zones
description: Designing segmented Azure/AWS commercial and GovCloud landing zones with private networking, centralized logging, KMS encryption, and least-privilege identity.
category: cloud-infra-sre
guide-type: operational
roles: [infra, sec, manager]
standards: [NIST SP 800-53 SC-7/AC-2/SC-28, GovRAMP, FedRAMP, WLA-SCS:2024]
systems: [Azure Government, AWS GovCloud, Hub-and-Spoke VNet/VPC, Key Vault, KMS]
experimentalGuide: false
last-verified: 2026-04-01
---

# Azure & AWS Commercial / GovCloud Landing Zones

## When to Use

Use this operational playbook when establishing or refactoring cloud account/subscription boundaries for regulated state portals, especially when deciding between Commercial US regions (for public non-PII web content) and Azure Government / AWS GovCloud (for citizen PII, tax/claim systems, or WLA-SCS regulated backends).

## Recommended Operating Model & Implementation

1. **Isolate Workloads Across Purpose-Built Accounts / Subscriptions:** Separate `Hub Networking & Security`, `Central Immutable Logging/SIEM`, `Non-Production (Dev/QA/Stage)`, and `Production` into distinct Azure Subscriptions or AWS Accounts under Management Groups / AWS Organizations with Service Control Policies (SCPs) or Azure Policy guardrails.
2. **Enforce Private-By-Default Networking (Zero Public Admin Ports):**
   - Route all database, Redis, Key Vault, storage, and Sitecore CM/Solr traffic strictly over Private Endpoints / PrivateLink (`INF-001`).
   - Prohibit `0.0.0.0/0` inbound rules on SSH (`22`), RDP (`3389`), SQL (`1433`), or PostgreSQL (`5432`) via policy-as-code (`INF-003`); use Azure Bastion / AWS SSM Session Manager with MFA and JIT approval instead.
   - Enforce minimum TLS `1.2` (`TLS 1.3` preferred) on every storage account, API gateway, and load balancer (`INF-004`).
3. **Mandate Encryption Everywhere & Managed Identities:** Encrypt all block storage, object storage, databases, and Terraform state at rest with Customer-Managed Keys (CMK) where required by GovRAMP/WLA-SCS (`INF-002`), and replace static service-principal secrets with Workload Identity / OIDC federated credentials (`SEC-008`).
4. **Centralize Tamper-Evident Security Telemetry:** Stream cloud control-plane audit logs (Azure Activity Log / AWS CloudTrail), WAF logs, and DNS/flow logs into a separate write-once security account with immutable retention so compromised workload credentials cannot erase audit trails.

## Anti-Patterns & Audit Findings

- **Putting Dev, Staging, and Production in One Flat Virtual Network:** Allows a staging compromise or misconfigured test script to reach production databases directly, failing NIST SC-7 and WLA-SCS:2024 segmentation audits.
- **Publicly Accessible Storage Containers Containing Citizen Uploads:** Leaving blob/S3 containers open (`INF-001`) causes immediate public data-breach headlines.
- **Long-Lived Static Cloud Access Keys in GitHub Secrets:** Prefer short-lived OIDC federation between GitHub Actions and Azure/AWS IAM roles.

## Cross-Functional Team & Stakeholder Alignment

### Engineering Manager & Stakeholder Responsibilities

The Engineering Manager aligns subscription/account architecture with Agency Enterprise Cloud Ops and Information Security early in PAL Stage 2–3, ensuring commercial vs. GovCloud residency rules match data classification without unnecessary cost premiums on strictly public static assets.

### Dev, QA, Infra & Sec Ownership Split

Infra codifies hub-and-spoke networking, PrivateLink endpoints, OIDC workload identity, and Azure Policy/SCP guardrails in Terraform/Bicep; Sec owns the separate immutable logging/SIEM subscription, CMK key policies, and GovRAMP/NIST boundary documentation; Dev builds applications targeting managed identities rather than static connection strings; QA validates environment parity across staging and prod.

### Stage Handoffs, Gates & Escalation Paths

Any request to open an external egress/ingress firewall rule or provision a new cloud service type requires an ADR review and Sec sign-off before Terraform apply. Policy-as-code blocks non-compliant resources (public blobs, unencrypted disks, open port 22) automatically at deployment time.

### Concrete Deliverables & Audit Artifacts

Deliverables include the Landing Zone C4 Network Topology diagram, Terraform/Bicep landing-zone modules, Azure Policy / AWS SCP compliance scorecards, OIDC federation configurations, and immutable SIEM log retention proofs for ATO packages.

## Verification & Readiness Checklist

- [ ] Production, Non-Prod, Hub Networking, and Security Logging live in isolated subscriptions/accounts.
- [ ] Zero `0.0.0.0/0` admin ports (`INF-003`), zero public storage blobs (`INF-001`), and TLS 1.2+ everywhere (`INF-004`).
- [ ] All storage, disks, databases, and IaC state encrypted at rest (`INF-002`).
- [ ] CI/CD authenticates via short-lived OIDC workload identity rather than static cloud secrets.
