---
name: gov-cloud-infra-and-sre
description: Infrastructure, Cloud & SRE Engineer skill for Azure/AWS commercial & GovCloud landing zones, Terraform/Bicep hardening, CDN/WAF surge defense, blue/green DR, OpenTelemetry, and FinOps.
metadata:
  version: 1.0.0
  category: cloud-infra-sre
  roles: [infra]
---

# Public-Sector Cloud Infrastructure & SRE Skill

Activate this skill for Azure/AWS commercial and GovCloud landing zones, Terraform/Bicep policy-as-code, Dockerfile/Kubernetes hardening, SHA-pinned GitHub Actions, CDN/WAF 10x–50x surge survival, zero-downtime blue/green deployments, DR RTO/RPO drills, OpenTelemetry SLOs, and cloud FinOps.

## Primary Commands & Reference Guides

```bash
node skills/modern-gov-digital-guidance/modern-gov.mjs scan <target> --suite infra --fail-on-findings
node skills/modern-gov-digital-guidance/modern-gov.mjs doctor <workspace-dir>
node skills/modern-gov-digital-guidance/modern-gov.mjs scaffold postmortem --title "Incident Review"
node skills/modern-gov-digital-guidance/modern-gov.mjs retrieve "GovCloud Terraform WAF surge blue green DR OpenTelemetry FinOps" --role infra
```

## Core Infrastructure & SRE Guardrails

1. **Zero Public Admin Ports or Unencrypted Storage:** Block public blob/S3 containers (`INF-001`), unencrypted storage/state (`INF-002`), `0.0.0.0/0` SSH/RDP/DB ingress (`INF-003`), and TLS `< 1.2` (`INF-004`).
2. **Harden Every Container & K8s Spec:** Enforce non-root execution (`INF-005`), immutable pinned image tags (`INF-006`), `readinessProbe` (`INF-007`), `livenessProbe` (`INF-008`), and explicit CPU/memory limits (`INF-009`).
3. **Pin CI Supply Chain & Defend the Edge:** Pin every GitHub Action to a 40-char commit SHA (`INF-010`), attach Prevention-mode WAF and rate-limiting policies to public ingress (`INF-011`), and configure geo-redundant backups (`INF-012`).
4. **Zero-Downtime Releases & Freeze Respect:** Deploy via blue/green slots with expand-and-contract migrations, verify DR RTO/RPO quarterly, and enforce draw/event change freezes technically.
