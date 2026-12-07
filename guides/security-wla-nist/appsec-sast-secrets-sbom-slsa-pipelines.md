---
name: appsec-sast-secrets-sbom-slsa-pipelines
description: Building zero-friction DevSecOps CI/CD pipelines featuring deterministic SAST, secret prevention, CycloneDX/SPDX SBOMs, SLSA build provenance, and SARIF 2.1.0 integration.
category: security-wla-nist
guide-type: operational
roles: [sec, dev, infra]
standards: [NIST SP 800-53 SA-11/SR-3/SR-4, OWASP ASVS V14, SLSA, EO 14028 SBOM]
systems: [modern-gov CLI, SARIF 2.1.0, GitHub Code Scanning, SBOM, OIDC]
experimentalGuide: false
last-verified: 2026-04-01
---

# AppSec Pipelines: SAST, Secrets, SBOM & SLSA Provenance

## When to Use

Use this operational playbook to embed fast, low-noise security verification directly into developer workflows and GitHub Actions CI/CD pipelines so vulnerabilities, exposed secrets, and compromised supply-chain packages are blocked automatically before merge.

## Recommended Operating Model & Implementation

1. **Enforce Deterministic Multi-Suite Static Analysis (`SARIF 2.1.0`):** Run `modern-gov scan . --suite security,infra,sitecore --format sarif --fail-on-findings` in every PR and upload SARIF directly to GitHub Code Scanning (or archive as an immutable CI artifact). Every rule uses `keepWhen` positive detectors paired with `dropWhen` false-positive guards so developers trust alerts instead of disabling scanners.
2. **Block Secrets Before They Hit Git History:** Combine pre-commit secret scanning (`SEC-008`, `SEC-009`, `SC-006`) with repository push protection and short-lived OIDC cloud credentials so static API keys, PEM private keys, and connection strings never enter commits. If a real credential ever leaks, **revoke and rotate immediately** — git history rewriting alone is never sufficient.
3. **Generate Immutable SBOMs & Enforce Supply-Chain Hygiene:**
   - Pin all npm/NuGet/container dependencies cleanly (zero `*` or `latest` floating specifiers — `SEC-015`, `INF-006`).
   - Pin every GitHub Action to a full 40-char commit SHA (`INF-010`).
   - Generate a machine-readable **CycloneDX** or **SPDX** Software Bill of Materials (SBOM) on every release build and archive it alongside signed SLSA build provenance attestations (`NIST SR-3 / SR-4`).
4. **Fail Builds Only on High-Confidence, Actionable Signals:** Configure Critical/High SAST, secret leaks, and known exploitable CVEs (CISA KEV) as hard PR merge blockers; route informational findings to weekly triage so Dev velocity stays fast and clean.

## Anti-Patterns & Audit Findings

- **Running Security Scans Only Once Per Quarter Before Audits:** Discovering 40 vulnerabilities three days before launch creates chaotic firefighting and unsafe waiver requests.
- **Disabling Rules Globally to Silence One False Positive:** Turning off XSS or SQLi rules repo-wide leaves real vulnerabilities unguarded; fix the code or refine targeted `dropWhen` guards with Sec approval.
- **Building Production Artifacts on Developer Laptops:** Bypassing reproducible CI pipelines breaks SLSA provenance and fails WLA-SCS:2024 build-integrity verification.

## Cross-Functional Team & Stakeholder Alignment

### Engineering Manager & Stakeholder Responsibilities

The Engineering Manager mandates zero-bypass CI security pipelines across every repository, budgets sprint capacity for prompt dependency and base-image updates (via Dependabot/Renovate weekly PRs), and tracks Mean Time to Remediate (MTTR-Sec) as a primary health indicator in steering briefs.

### Dev, QA, Infra & Sec Ownership Split

Sec tunes SAST/SCA thresholds, approves temporary time-bound suppressions, and audits SBOM/SLSA attestations; Dev runs `modern-gov scan` locally before pushing and keeps dependency lockfiles fresh; Infra maintains SHA-pinned GitHub Actions runners, OIDC cloud federation, and immutable artifact registries; QA validates security regression tests on staging builds built from identical immutable CI artifacts.

### Stage Handoffs, Gates & Escalation Paths

PR opened -> Automated SAST (`security-scan`), IaC (`infra-scan`), Sitecore (`sitecore-scan`), SCA, and secret scan complete in `< 5 minutes` -> Clean pass unlocks peer review -> Merge to `main` builds immutable artifact + SBOM + SLSA attestation -> Release gate (`RG-07`) verifies zero blocking Critical/High findings before production promotion.

### Concrete Deliverables & Audit Artifacts

Deliverables include GitHub Actions CI workflows pinned by SHA, per-release SARIF 2.1.0 scan reports, CycloneDX/SPDX SBOM JSON files, SLSA provenance attestations, and documented secret-rotation incident logs.

## Verification & Readiness Checklist

- [ ] Every PR executes `modern-gov scan --suite all --format sarif --fail-on-findings` in CI.
- [ ] Zero hardcoded secrets, PEM keys, or `NEXT_PUBLIC_*` server tokens (`SEC-008`, `SEC-009` clean).
- [ ] Lockfiles pinned (`SEC-015`), container tags pinned (`INF-006`), GitHub Actions SHA-pinned (`INF-010`).
- [ ] Release builds emit and archive CycloneDX/SPDX SBOMs and build provenance automatically.
