---
name: terraform-bicep-iac-drift-policy-as-code
description: Hardening Terraform, Bicep, Dockerfiles, Kubernetes manifests, and GitHub Actions pipelines with policy-as-code, drift detection, and SHA-pinned CI workflows.
category: cloud-infra-sre
guide-type: operational
roles: [infra, sec, dev]
standards: [NIST SP 800-53 CM-2/CM-6/SR-3, WLA-SCS:2024 A.8.9/A.8.32, SLSA]
systems: [Terraform, Bicep, Docker, Kubernetes, AKS/EKS, GitHub Actions]
experimentalGuide: false
last-verified: 2026-04-01
---

# Terraform / Bicep IaC, Container Hardening & Policy-as-Code

## When to Use

Use this operational playbook across all infrastructure repositories, container builds, Kubernetes manifests, and GitHub Actions workflows to eliminate configuration drift, enforce hardened container defaults, and prevent CI/CD supply-chain compromises.

## Recommended Operating Model & Implementation

1. **Enforce Remote Encrypted IaC State & Scheduled Drift Detection:** Store Terraform state in an encrypted, versioned, state-locked private backend (`INF-002`) with zero `.tfstate` files in Git. Run a nightly read-only `terraform plan -detailed-exitcode` (or Bicep `what-if`) job alerting SRE whenever real cloud state diverges from Git.
2. **Harden Every Container Image & Kubernetes Workload:**
   - Pin immutable base image digests or exact minor tags — never `:latest` (`INF-006`).
   - Run strictly as a non-root UID (`USER 10001` in `Dockerfile`, `runAsNonRoot: true`, `readOnlyRootFilesystem: true`, drop `ALL` Linux capabilities in K8s — `INF-005`).
   - Define explicit `readinessProbe`, `livenessProbe`, and CPU/memory `requests` + `limits` on every container (`INF-007`, `INF-008`, `INF-009`) so rolling deployments and surge autoscaling work predictably.
3. **Pin All Third-Party GitHub Actions to Full 40-Character Commit SHAs:** Replace mutable `@v4` or `@main` action tags with exact commit SHAs plus inline version comments (e.g., `actions/checkout@11bd71901bbe5b1630ceea73d27597364c9af683 # v4.2.2`, enforced by `INF-010`) and enforce least-privilege `permissions:` blocks per job.
4. **Gate Every PR with `modern-gov scan --suite infra --fail-on-findings`:** Catch public blobs (`INF-001`), unencrypted storage (`INF-002`), open SSH/RDP (`INF-003`), weak TLS (`INF-004`), root containers (`INF-005`), mutable tags (`INF-006`), missing K8s probes/limits (`INF-007`–`INF-009`), unpinned CI actions (`INF-010`), missing WAF policies (`INF-011`), and missing backup retention (`INF-012`) before merge.

## Anti-Patterns & Audit Findings

- **Applying Terraform Locally from Engineer Laptops:** Running `terraform apply` from personal workstations bypasses PR review, leaves inconsistent provider versions, and lacks an auditable CI execution trail required by WLA-SCS:2024 and NIST CM-3.
- **Running Containers as Root with `:latest` Base Images:** A single application RCE inside a root container escalates blast radius dramatically, while `:latest` makes incident rollbacks irreproducible.
- **Unpinned Third-Party CI Actions:** Tag-hijacking compromises in public GitHub Actions can exfiltrate cloud OIDC tokens or poison production artifacts (`INF-010`).

## Cross-Functional Team & Stakeholder Alignment

### Engineering Manager & Stakeholder Responsibilities

The Engineering Manager establishes "Git is the sole path to production infrastructure" as an executive-backed engineering standard, ensuring Infra has dedicated sprint bandwidth for automated drift resolution, container base-image rebuilds, and policy-as-code updates rather than ad-hoc manual firefighting.

### Dev, QA, Infra & Sec Ownership Split

Infra owns reusable hardened Terraform/Bicep modules, base Dockerfiles, Helm/K8s templates, and nightly drift pipelines; Dev adopts standardized Dockerfiles and exposes lightweight `/healthz` and `/readyz` endpoints; QA validates probe behavior during blue/green cutovers; Sec maintains policy-as-code guardrails, reviews container CVE scans, and audits SHA-pinned CI workflows.

### Stage Handoffs, Gates & Escalation Paths

Infrastructure PRs execute automated `fmt`, `validate`, `plan`, and `modern-gov scan --suite infra` -> peer review by Infra + Sec (for IAM/network/WAF changes) -> apply to Staging -> apply to Production strictly via CI approval gate outside freeze windows. Nightly drift alerts failing resolution within 24 hours escalate to Engineering Manager and Sec Lead.

### Concrete Deliverables & Audit Artifacts

Auditable deliverables include CI-executed `terraform plan/apply` logs tied to approved PRs, nightly drift reports, `infra-scan` SARIF archives, container SBOMs/digests, and pinned GitHub Actions workflow definitions.

## Verification & Readiness Checklist

- [ ] Zero manual production cloud edits; nightly IaC drift detection active and clean.
- [ ] All Dockerfiles and K8s specs run non-root (`INF-005`), use pinned tags (`INF-006`), and set probes + resource limits (`INF-007`–`INF-009`).
- [ ] Every GitHub Actions `uses:` reference pinned to a 40-char commit SHA (`INF-010`).
- [ ] Stateful databases and storage specify explicit backup retention and geo-redundancy (`INF-012`).
