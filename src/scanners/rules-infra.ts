import type { RulePredicateContext, ScannerRuleDefinition } from "../types.ts";

function isCommentLine(line: string): boolean {
  const t = line.trim();
  return t.startsWith("#") || t.startsWith("//") || t.startsWith("/*") || t.startsWith("*");
}

function isInfraRuleSelfFile(filePath: string): boolean {
  const norm = filePath.replace(/\\/g, "/");
  return (
    norm.endsWith("/scanners/rules-infra.ts") ||
    norm.endsWith("/scanners/rules-infra.mjs") ||
    norm.endsWith("workbench-engines.js") ||
    norm.endsWith("docs/data.js") ||
    norm.endsWith("docs/data.json")
  );
}

const IAC_EXTS = [".tf", ".tfvars", ".bicep", ".json"];
const YAML_EXTS = [".yaml", ".yml"];

export const INFRA_RULES: ScannerRuleDefinition[] = [
  {
    id: "INF-001",
    suite: "infra",
    title: "Public Cloud Storage Container or Blob Access Enabled",
    severity: "critical",
    description:
      "Storage containers allowing public blob/container listing or S3 public-read ACLs risk accidental citizen data exposure.",
    remediation:
      "Set container_access_type = \"private\", allowBlobPublicAccess = false, and serve strictly public static web assets through a WAF-protected CDN with private origin access.",
    cwe: "CWE-284",
    owaspAsvs: "V12.4.1",
    nist80053: ["AC-3", "AC-22"],
    wlaScs: "A.8.3",
    govRamp: "Moderate/High",
    guideId: "azure-aws-govcloud-landing-zones",
    fileExtensions: IAC_EXTS,
    keepWhenSummary:
      "Terraform/Bicep sets container_access_type = blob|container, allow_nested_items_to_be_public = true, allowBlobPublicAccess: true, or acl = public-read.",
    dropWhenSummary:
      "Storage is configured private with public access explicitly disabled.",
    mode: "line",
    keepWhen: (ctx: RulePredicateContext): boolean =>
      /container_access_type\s*=\s*["'](blob|container)["']|allow_nested_items_to_be_public\s*=\s*true|allowBlobPublicAccess\s*:\s*true|\bacl\s*=\s*["']public-read(-write)?["']/i.test(
        ctx.line,
      ),
    dropWhen: (ctx: RulePredicateContext): boolean =>
      isInfraRuleSelfFile(ctx.filePath) || isCommentLine(ctx.line),
  },
  {
    id: "INF-002",
    suite: "infra",
    title: "Unencrypted Storage, Disk, or HTTP-Only Traffic Permitted",
    severity: "critical",
    description:
      "Disabling encryption at rest or HTTPS-only enforcement exposes regulated state data and Terraform state to interception or unauthorized storage access.",
    remediation:
      "Enforce encrypted = true, enable_https_traffic_only = true (https_traffic_only_enabled = true), and encrypted remote IaC state.",
    cwe: "CWE-311",
    owaspAsvs: "V6.1.1",
    nist80053: ["SC-28", "SC-8"],
    wlaScs: "A.8.24",
    govRamp: "Moderate/High",
    guideId: "azure-aws-govcloud-landing-zones",
    fileExtensions: IAC_EXTS,
    keepWhenSummary:
      "IaC explicitly disables encryption (encrypted = false, storage_encrypted = false) or disables HTTPS-only traffic.",
    dropWhenSummary:
      "Encryption and HTTPS-only enforcement are enabled.",
    mode: "line",
    keepWhen: (ctx: RulePredicateContext): boolean =>
      /\b(encrypted|storage_encrypted|enable_https_traffic_only|https_traffic_only_enabled|supportsHttpsTrafficOnly)\s*[:=]\s*false\b/i.test(
        ctx.line,
      ),
    dropWhen: (ctx: RulePredicateContext): boolean =>
      isInfraRuleSelfFile(ctx.filePath) || isCommentLine(ctx.line),
  },
  {
    id: "INF-003",
    suite: "infra",
    title: "Unrestricted Admin Port Ingress (0.0.0.0/0 on SSH/RDP/DB)",
    severity: "critical",
    description:
      "Exposing administrative ports (22, 3389, 1433, 5432) to 0.0.0.0/0 or ::/0 opens cloud infrastructure directly to internet brute-force and exploit waves.",
    remediation:
      "Remove public admin ingress and connect exclusively through Azure Bastion, AWS SSM Session Manager, or private agency VPN CIDR blocks.",
    cwe: "CWE-284",
    owaspAsvs: "V1.9.1",
    nist80053: ["SC-7", "AC-17"],
    wlaScs: "A.8.20 / A.8.22",
    govRamp: "Low/Moderate/High",
    guideId: "azure-aws-govcloud-landing-zones",
    fileExtensions: IAC_EXTS,
    keepWhenSummary:
      "IaC security rule combines 0.0.0.0/0 or ::/0 with admin ports 22, 3389, 1433, or 5432.",
    dropWhenSummary:
      "Ingress is restricted to private RFC1918 CIDRs or non-admin CDN/HTTPS ports (443).",
    mode: "file",
    keepWhen: (ctx: RulePredicateContext): boolean => {
      const activeText = ctx.lines
        .filter((l) => !isCommentLine(l))
        .join("\n");
      const hasWildcardSource =
        /(source_address_prefix(?:es)?|sourceAddressPrefix(?:es)?|cidr_blocks)\s*[:=]\s*(?:\[\s*)?["'](0\.0\.0\.0\/0|::\/0|\*|Internet)["']/i.test(
          activeText,
        );
      const hasAdminPort =
        /(destination_port_range|from_port|to_port|destinationPortRange)\s*[:=]\s*["']?(22|3389|1433|5432)["']?/i.test(
          activeText,
        );
      return hasWildcardSource && hasAdminPort;
    },
    dropWhen: (ctx: RulePredicateContext): boolean =>
      isInfraRuleSelfFile(ctx.filePath),
  },
  {
    id: "INF-004",
    suite: "infra",
    title: "Weak Minimum TLS Version Configured (< TLS 1.2)",
    severity: "high",
    description:
      "Permitting TLS 1.0 or TLS 1.1 violates NIST SP 800-52 Rev 2, GovRAMP, and WLA-SCS cryptographic transport controls.",
    remediation:
      "Enforce minimum TLS 1.2 (TLS1_2 / TLSv1.2) or TLS 1.3 across all storage accounts, gateways, and load balancers.",
    cwe: "CWE-327",
    owaspAsvs: "V9.1.1",
    nist80053: ["SC-8", "SC-13"],
    wlaScs: "A.8.24",
    govRamp: "Moderate/High",
    guideId: "azure-aws-govcloud-landing-zones",
    fileExtensions: [...IAC_EXTS, ...YAML_EXTS],
    keepWhenSummary:
      "Config specifies TLS1_0, TLS1_1, TLSv1.0, TLSv1.1, or 1.0/1.1 minimum TLS policy.",
    dropWhenSummary:
      "Minimum TLS version is TLS1_2 or TLS1_3.",
    mode: "line",
    keepWhen: (ctx: RulePredicateContext): boolean =>
      /(min_?tls_?version|minimumTlsVersion|ssl_policy)\s*[:=]\s*["']?(TLS1_0|TLS1_1|TLSv1(\.0|\.1)?|1\.0|1\.1)["']?/i.test(
        ctx.line,
      ),
    dropWhen: (ctx: RulePredicateContext): boolean =>
      isInfraRuleSelfFile(ctx.filePath) || isCommentLine(ctx.line),
  },
  {
    id: "INF-005",
    suite: "infra",
    title: "Container Runs as Root User",
    severity: "high",
    description:
      "Dockerfiles running as root (or missing a non-root USER instruction) and Kubernetes specs setting runAsNonRoot: false amplify container escape blast radius.",
    remediation:
      "Add a non-root USER (e.g., USER 10001) in Dockerfiles and set securityContext.runAsNonRoot: true in Kubernetes deployments.",
    cwe: "CWE-250",
    owaspAsvs: "V14.1.2",
    nist80053: ["AC-6", "CM-7"],
    wlaScs: "A.8.2 / A.8.9",
    govRamp: "Moderate/High",
    guideId: "terraform-bicep-iac-drift-policy-as-code",
    fileExtensions: ["Dockerfile", ".dockerfile", ...YAML_EXTS],
    keepWhenSummary:
      "Dockerfile sets USER root or lacks any non-root USER instruction; Kubernetes Deployment/Pod sets runAsNonRoot: false.",
    dropWhenSummary:
      "Dockerfile specifies a non-root USER or Kubernetes spec enforces runAsNonRoot: true.",
    mode: "file",
    keepWhen: (ctx: RulePredicateContext): boolean => {
      const base = (ctx.filePath.replace(/\\/g, "/").split("/").pop() ?? "").toLowerCase();
      if (
        base === "dockerfile" ||
        base.startsWith("dockerfile.") ||
        base.endsWith(".dockerfile")
      ) {
        const userLines = ctx.lines
          .map((l) => l.trim())
          .filter((l) => /^USER\s+/i.test(l));
        if (userLines.length === 0) return true;
        const lastUser = userLines[userLines.length - 1] ?? "";
        return /^USER\s+(root|0)\b/i.test(lastUser);
      }
      if (/kind:\s*(Deployment|StatefulSet|DaemonSet|Pod)\b/.test(ctx.content)) {
        return /runAsNonRoot:\s*false\b/.test(ctx.content);
      }
      return false;
    },
    dropWhen: (ctx: RulePredicateContext): boolean =>
      isInfraRuleSelfFile(ctx.filePath),
  },
  {
    id: "INF-006",
    suite: "infra",
    title: "Mutable Container Image Tag (:latest or Untagged)",
    severity: "high",
    description:
      "Pulling mutable :latest or untagged container images breaks reproducible builds, rollback determinism, and SBOM integrity.",
    remediation:
      "Pin container images to immutable digests (@sha256:...) or explicit patch-pinned release tags.",
    cwe: "CWE-829",
    owaspAsvs: "V14.2.4",
    nist80053: ["CM-2", "SR-4"],
    wlaScs: "A.8.31 / A.8.32",
    govRamp: "Moderate/High",
    guideId: "terraform-bicep-iac-drift-policy-as-code",
    fileExtensions: ["Dockerfile", ".dockerfile", ...YAML_EXTS],
    keepWhenSummary:
      "Dockerfile FROM or Kubernetes image: uses :latest or lacks an explicit tag/digest.",
    dropWhenSummary:
      "Image specifies @sha256: digest or explicit semantic version tag (not :latest).",
    mode: "line",
    keepWhen: (ctx: RulePredicateContext): boolean =>
      /^\s*FROM\s+[^\s]+:latest(\s|$)/i.test(ctx.line) ||
      /^\s*FROM\s+[a-z0-9._/-]+\s*$/i.test(ctx.line) ||
      /^\s*image:\s*["']?[^\s"']+:latest["']?\s*$/i.test(ctx.line),
    dropWhen: (ctx: RulePredicateContext): boolean =>
      isInfraRuleSelfFile(ctx.filePath) ||
      isCommentLine(ctx.line) ||
      /@sha256:[a-f0-9]{64}/i.test(ctx.line) ||
      /^\s*FROM\s+scratch\b/i.test(ctx.line),
  },
  {
    id: "INF-007",
    suite: "infra",
    title: "Kubernetes Workload Missing readinessProbe",
    severity: "medium",
    description:
      "Workloads without readinessProbe receive live citizen traffic before initialization completes during blue/green deploys and surge autoscaling.",
    remediation:
      "Define an HTTP/TCP readinessProbe pointing to a fast /readyz endpoint on every workload container.",
    cwe: "CWE-754",
    owaspAsvs: "V1.11.2",
    nist80053: ["CP-10", "SC-5"],
    wlaScs: "A.8.14",
    govRamp: "Moderate/High",
    guideId: "zero-downtime-blue-green-dr-rto-rpo",
    fileExtensions: YAML_EXTS,
    keepWhenSummary:
      "Kubernetes Deployment/StatefulSet defines containers: without readinessProbe.",
    dropWhenSummary:
      "Manifest is not a K8s workload or defines readinessProbe.",
    mode: "file",
    keepWhen: (ctx: RulePredicateContext): boolean =>
      /kind:\s*(Deployment|StatefulSet)\b/.test(ctx.content) &&
      /\bcontainers:\s*/.test(ctx.content) &&
      !/\breadinessProbe:\s*/.test(ctx.content),
    dropWhen: (ctx: RulePredicateContext): boolean =>
      isInfraRuleSelfFile(ctx.filePath),
  },
  {
    id: "INF-008",
    suite: "infra",
    title: "Kubernetes Workload Missing livenessProbe",
    severity: "medium",
    description:
      "Without a livenessProbe, deadlocked or stalled containers remain running indefinitely instead of self-healing automatically.",
    remediation:
      "Configure a lightweight /healthz livenessProbe with conservative initialDelaySeconds and failureThreshold.",
    cwe: "CWE-754",
    owaspAsvs: "V1.11.2",
    nist80053: ["CP-10", "SI-17"],
    wlaScs: "A.8.14",
    govRamp: "Moderate/High",
    guideId: "zero-downtime-blue-green-dr-rto-rpo",
    fileExtensions: YAML_EXTS,
    keepWhenSummary:
      "Kubernetes Deployment/StatefulSet defines containers: without livenessProbe.",
    dropWhenSummary:
      "Manifest is not a K8s workload or defines livenessProbe.",
    mode: "file",
    keepWhen: (ctx: RulePredicateContext): boolean =>
      /kind:\s*(Deployment|StatefulSet)\b/.test(ctx.content) &&
      /\bcontainers:\s*/.test(ctx.content) &&
      !/\blivenessProbe:\s*/.test(ctx.content),
    dropWhen: (ctx: RulePredicateContext): boolean =>
      isInfraRuleSelfFile(ctx.filePath),
  },
  {
    id: "INF-009",
    suite: "infra",
    title: "Kubernetes Workload Missing CPU & Memory Resource Limits",
    severity: "medium",
    description:
      "Unbounded container CPU/memory allows a single surging or leaking pod to starve neighboring public-sector services on shared AKS/EKS nodes.",
    remediation:
      "Set explicit resources.requests and resources.limits for both cpu and memory on every production container.",
    cwe: "CWE-770",
    owaspAsvs: "V11.1.4",
    nist80053: ["SC-5", "SC-6"],
    wlaScs: "A.8.6",
    govRamp: "Moderate/High",
    guideId: "terraform-bicep-iac-drift-policy-as-code",
    fileExtensions: YAML_EXTS,
    keepWhenSummary:
      "Kubernetes Deployment/StatefulSet lacks resources: limits: with cpu and memory.",
    dropWhenSummary:
      "Manifest specifies resources limits for cpu and memory.",
    mode: "file",
    keepWhen: (ctx: RulePredicateContext): boolean =>
      /kind:\s*(Deployment|StatefulSet)\b/.test(ctx.content) &&
      /\bcontainers:\s*/.test(ctx.content) &&
      !(/\blimits:\s*/.test(ctx.content) && /\bmemory:\s*/.test(ctx.content)),
    dropWhen: (ctx: RulePredicateContext): boolean =>
      isInfraRuleSelfFile(ctx.filePath),
  },
  {
    id: "INF-010",
    suite: "infra",
    title: "GitHub Actions Third-Party Action Not Pinned to Full Commit SHA",
    severity: "high",
    description:
      "Referencing GitHub Actions via mutable tags (@v4, @main) allows upstream tag-hijacking attacks to compromise CI secrets and OIDC cloud deployments.",
    remediation:
      "Pin every external uses: reference to a full 40-character hexadecimal commit SHA (with optional version comment).",
    cwe: "CWE-829",
    owaspAsvs: "V14.1.1",
    nist80053: ["SR-3", "SA-10"],
    wlaScs: "A.8.32",
    govRamp: "Moderate/High",
    guideId: "terraform-bicep-iac-drift-policy-as-code",
    fileExtensions: YAML_EXTS,
    keepWhenSummary:
      "Workflow under .github/workflows/ references uses: owner/repo@ref where ref is not a 40-char commit SHA.",
    dropWhenSummary:
      "Action is local (./...) or pinned to a 40-character hexadecimal SHA.",
    mode: "line",
    keepWhen: (ctx: RulePredicateContext): boolean => {
      const norm = ctx.filePath.replace(/\\/g, "/");
      if (!norm.includes(".github/workflows/")) return false;
      const match = /^\s*-?\s*uses:\s*["']?([A-Za-z0-9_.-]+\/[A-Za-z0-9_./-]+)@([^\s"'#]+)/.exec(
        ctx.line,
      );
      if (!match) return false;
      const ref = match[2] ?? "";
      return !/^[a-f0-9]{40}$/i.test(ref);
    },
    dropWhen: (ctx: RulePredicateContext): boolean =>
      isInfraRuleSelfFile(ctx.filePath) || isCommentLine(ctx.line),
  },
  {
    id: "INF-011",
    suite: "infra",
    title: "Public CDN / Ingress Route Missing WAF or Rate-Limit Policy Reference",
    severity: "high",
    description:
      "Public Front Door, CloudFront, or Ingress routes without an attached WAF and rate-limiting policy remain exposed to automated scraping and surge abuse.",
    remediation:
      "Bind a Prevention-mode OWASP WAF policy and rate-limiting rule set to every public ingress resource.",
    cwe: "CWE-770",
    owaspAsvs: "V11.1.4",
    nist80053: ["SC-5", "SC-7"],
    wlaScs: "G.6.2 / A.8.20",
    govRamp: "Moderate/High",
    guideId: "cdn-waf-bot-defense-peak-surge-survival",
    fileExtensions: [...IAC_EXTS, ...YAML_EXTS],
    keepWhenSummary:
      "File defines public Front Door/CloudFront/K8s Ingress route without referencing waf_policy, web_acl_id, firewall_policy, or rate-limit annotations.",
    dropWhenSummary:
      "File attaches waf/web_acl/firewall policy or explicit rate-limit policy.",
    mode: "file",
    keepWhen: (ctx: RulePredicateContext): boolean =>
      /(azurerm_frontdoor_route|azurerm_cdn_frontdoor_route|aws_cloudfront_distribution|kind:\s*Ingress)\b/.test(
        ctx.content,
      ) &&
      !/(waf_policy|web_acl_id|firewall_policy|security_policy|rate-limit|rate_limit)/i.test(
        ctx.content,
      ),
    dropWhen: (ctx: RulePredicateContext): boolean =>
      isInfraRuleSelfFile(ctx.filePath),
  },
  {
    id: "INF-012",
    suite: "infra",
    title: "Production Stateful Resource Missing Backup Retention or Geo-Redundancy",
    severity: "medium",
    description:
      "Stateful cloud databases lacking explicit backup retention and geo-redundant replication jeopardize statutory RTO/RPO recovery guarantees.",
    remediation:
      "Configure backup_retention_days >= 14 (or 35) and geo_redundant_backup_enabled = true / multi-region replication in IaC.",
    cwe: "CWE-693",
    owaspAsvs: "V1.14.1",
    nist80053: ["CP-9", "CP-10"],
    wlaScs: "A.8.13 / A.8.14",
    govRamp: "Moderate/High",
    guideId: "zero-downtime-blue-green-dr-rto-rpo",
    fileExtensions: IAC_EXTS,
    keepWhenSummary:
      "IaC defines cloud SQL/Postgres/CosmosDB resource without backup_retention or geo_redundant backup settings, or sets backup_retention = 0.",
    dropWhenSummary:
      "IaC configures backup retention and geo-redundancy/PITR cleanly.",
    mode: "file",
    keepWhen: (ctx: RulePredicateContext): boolean =>
      /(azurerm_mssql_database|azurerm_postgresql_flexible_server|aws_db_instance)\b/.test(
        ctx.content,
      ) &&
      (!/(backup_retention|geo_redundant_backup|point_in_time_restore)/i.test(
        ctx.content,
      ) ||
        /backup_retention_(days|period)\s*[:=]\s*0\b/i.test(ctx.content)),
    dropWhen: (ctx: RulePredicateContext): boolean =>
      isInfraRuleSelfFile(ctx.filePath),
  },
];
