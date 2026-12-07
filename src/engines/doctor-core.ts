import type {
  DeliveryProfile,
  DoctorFileInput,
  DoctorReport,
} from "../types.ts";

export const DOCTOR_MAX_CONTENT_READ_BYTES = 131_072;

function extractDoctorBasename(filePath: string): string {
  const norm = filePath.replace(/\\/g, "/");
  const idx = norm.lastIndexOf("/");
  return (idx >= 0 ? norm.slice(idx + 1) : norm).toLowerCase();
}

export function shouldReadDoctorContent(filePath: string): boolean {
  const baseLower = extractDoctorBasename(filePath);
  return (
    baseLower === "package.json" ||
    baseLower.endsWith(".csproj") ||
    baseLower.endsWith(".cs") ||
    baseLower.endsWith(".cshtml") ||
    baseLower.endsWith(".yml") ||
    baseLower.endsWith(".yaml")
  );
}

function formatCliTargetArg(workspace: string): string {
  if (/\s/.test(workspace)) {
    return `"${workspace.replace(/"/g, '\\"')}"`;
  }
  return workspace;
}

export function analyzeWorkspaceFiles(
  workspaceLabel: string,
  files: DoctorFileInput[],
): DoctorReport {
  const workspace = workspaceLabel.trim() || ".";
  const cliTarget = formatCliTargetArg(workspace);
  const stacks = new Set<string>();
  const riskSignals: string[] = [];
  const guides: Array<{ id: string; reason: string }> = [];

  let hasSitecoreJss = false;
  let hasSitecoreContentSdk = false;
  let hasSitecoreXp = false;
  let hasNextJs = false;
  let hasDotnet = false;
  let hasTerraform = false;
  let hasBicep = false;
  let hasDockerOrK8s = false;
  let hasGithubActions = false;
  let hasHtml = false;

  for (const file of files) {
    const norm = file.path.replace(/\\/g, "/").replace(/^\.\//, "");
    const normLower = norm.toLowerCase();
    const base = extractDoctorBasename(normLower);
    const content = file.content ?? "";

    if (
      (base.endsWith(".yml") || base.endsWith(".yaml")) &&
      (normLower.includes(".github/workflows/") ||
        (/^\s*jobs\s*:/m.test(content) && /^\s*runs-on\s*:/m.test(content)))
    ) {
      hasGithubActions = true;
      continue;
    }

    if (base === "package.json") {
      if (/"next"\s*:/.test(content)) hasNextJs = true;
      if (/@sitecore-jss\//.test(content)) hasSitecoreJss = true;
      if (/@sitecore-content-sdk\//.test(content)) hasSitecoreContentSdk = true;
    } else if (base === "scjssconfig.json") {
      hasSitecoreJss = true;
    } else if (
      base.endsWith(".csproj") ||
      base.endsWith(".cs") ||
      base.endsWith(".cshtml")
    ) {
      hasDotnet = true;
      if (/Sitecore\.|Glass\.Mapper\.Sc|@Html\.Sitecore/.test(content)) {
        hasSitecoreXp = true;
      }
    } else if (base.endsWith(".tf") || base.endsWith(".tfvars")) {
      hasTerraform = true;
    } else if (base.endsWith(".bicep")) {
      hasBicep = true;
    } else if (
      base === "dockerfile" ||
      base.startsWith("dockerfile.") ||
      base.endsWith(".dockerfile") ||
      ((base.endsWith(".yaml") || base.endsWith(".yml")) &&
        (base.includes("k8s") ||
          normLower.startsWith("k8s/") ||
          normLower.includes("/k8s/") ||
          normLower.startsWith("kubernetes/") ||
          normLower.includes("/kubernetes/") ||
          base.includes("deployment") ||
          base.includes("ingress") ||
          (/^\s*apiVersion\s*:/m.test(content) &&
            /^\s*kind\s*:\s*(Deployment|StatefulSet|DaemonSet|Ingress|Pod|Service|CronJob|Job|ConfigMap|NetworkPolicy|HorizontalPodAutoscaler)\b/m.test(
              content,
            ))))
    ) {
      hasDockerOrK8s = true;
    } else if (base.endsWith(".html") || base.endsWith(".htm")) {
      hasHtml = true;
    }
  }

  if (hasSitecoreJss) {
    stacks.add("Sitecore JSS (Legacy - EOL June 2026)");
    riskSignals.push(
      "CRITICAL EOL: Legacy @sitecore-jss/* / scjssconfig.json detected (EOL June 2026).",
    );
    guides.push({
      id: "sitecore-xp-to-sitecoreai-content-sdk-migration",
      reason: "Upgrade legacy JSS to @sitecore-content-sdk/nextjs 2.x before June 2026.",
    });
  }
  if (hasSitecoreContentSdk) {
    stacks.add("SitecoreAI Content SDK 2.x");
    guides.push({
      id: "sitecore-content-sdk-2x-nextjs-architecture",
      reason: "Verify Experience Edge BFF secret isolation, HMAC webhooks, and bounded GraphQL.",
    });
  }
  if (hasSitecoreXp) {
    stacks.add("Sitecore XP 10.4 / .NET Legacy");
    riskSignals.push(
      "LIFECYCLE: Sitecore XP / Glass.Mapper / xConnect detected (XP 10.4 LTS mainstream ends Dec 2027).",
    );
    guides.push({
      id: "sitecore-xp-10-4-lts-operations-hardening",
      reason: "Harden XP 10.4 safely while executing Strangler-Fig migration waves.",
    });
  }
  if (hasNextJs) {
    stacks.add("Next.js");
    guides.push({
      id: "nextjs-app-router-isr-preview-security",
      reason: "Enforce HMAC revalidation/preview security, strict CSP, and edge ISR caching.",
    });
  }
  if (hasDotnet) {
    stacks.add(".NET / C#");
    guides.push({
      id: "dotnet-modernization-and-api-hardening",
      reason: "Verify parameterized SQL, TLS validation, PII-redacted logging, and pinned NuGet lockfiles.",
    });
  }
  if (hasTerraform) stacks.add("Terraform IaC");
  if (hasBicep) stacks.add("Azure Bicep IaC");
  if (hasDockerOrK8s) stacks.add("Containers / Kubernetes");
  if (hasGithubActions) stacks.add("GitHub Actions CI/CD");
  if (hasHtml) stacks.add("Public Web HTML/CSS");

  if (hasTerraform || hasBicep || hasDockerOrK8s || hasGithubActions) {
    guides.push({
      id: "terraform-bicep-iac-drift-policy-as-code",
      reason: "Enforce IaC encryption, non-root containers, K8s probes/limits, and SHA-pinned Actions.",
    });
  }
  if (hasHtml || hasNextJs || hasSitecoreJss || hasSitecoreContentSdk || hasSitecoreXp) {
    guides.push({
      id: "ada-title-ii-2027-wcag-22-engineering",
      reason: "Engineer WCAG 2.2 Level AA compliance ahead of DOJ ADA Title II (April 26, 2027).",
    });
  }
  guides.push({
    id: "pi-planning-delivery",
    reason: "Balance quarterly 10-person Dev/QA/Infra/Sec capacity and protect the IP sprint.",
  });
  guides.push({
    id: "wla-scs-2024-digital-integrity-controls",
    reason: "Verify digital channel integrity, segregation of duties, and change-freeze controls.",
  });

  let recommendedProfile: DeliveryProfile = "state-agency-portal";
  if (hasSitecoreJss || hasSitecoreXp) {
    recommendedProfile = "sitecore-modernization";
  } else if ((hasTerraform || hasBicep) && hasDockerOrK8s) {
    recommendedProfile = "govramp-cloud-service";
  } else if (hasSitecoreContentSdk || hasNextJs) {
    recommendedProfile = "high-surge-regulated-portal";
  }

  const dedupedGuides = [...new Map(guides.map((g) => [g.id, g])).values()].slice(0, 7);

  return {
    workspace,
    detectedStacks:
      stacks.size > 0 ? [...stacks] : ["General Public-Sector Repository"],
    recommendedProfile,
    riskSignals,
    recommendedGuides: dedupedGuides,
    recommendedCommands: [
      `modern-gov scan ${cliTarget} --suite all --format text`,
      `modern-gov scan ${cliTarget} --suite security,infra --format sarif > findings.sarif`,
      `modern-gov wcag-scan ${cliTarget} --level aa --fail-on-findings`,
      `modern-gov retrieve "${recommendedProfile} compliance modernization checklist"`,
    ],
  };
}

export function formatDoctorReport(report: DoctorReport): string {
  const lines = [
    `Modern Gov Workspace Doctor — ${report.workspace}`,
    `Recommended Delivery Profile: ${report.recommendedProfile}`,
    `Detected Stack: ${report.detectedStacks.join(" · ")}`,
    ...(report.riskSignals.length > 0
      ? [
          "",
          "Priority Risk Signals:",
          ...report.riskSignals.map((s) => `  - ${s}`),
        ]
      : []),
    "",
    "Priority Guides:",
    ...report.recommendedGuides.map((g) => `  - ${g.id}: ${g.reason}`),
    "",
    "Recommended Commands:",
    ...report.recommendedCommands.map((c) => `  $ ${c}`),
  ];
  return lines.join("\n");
}
