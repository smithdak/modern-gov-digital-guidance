export interface CanonicalSkillPack {
  name: string;
  path: string;
  skillMdPath: string;
  sourceSkillMd: string;
  description: string;
  roles: string[];
}

export const REPO_VERSION = "1.0.0";
export const REPO_NAME = "modern-gov-digital-guidance";
export const REPO_DISPLAY_NAME = "Modern Gov Digital Guidance";
export const REPO_DESCRIPTION =
  "Offline-first guidance repository, 67-rule static & WCAG compliance scanner, 5-engine team automation CLI, 10-ecosystem AI skill suite, and zero-CDN Browser Workbench for regulated public-sector digital teams.";
export const REPO_URL =
  "https://github.com/smithdak/modern-gov-digital-guidance";

export const CANONICAL_SKILL_PACKS: CanonicalSkillPack[] = [
  {
    name: "modern-gov-digital-guidance",
    path: "skills/modern-gov-digital-guidance",
    skillMdPath: "skills/modern-gov-digital-guidance/SKILL.md",
    sourceSkillMd: "guides/SKILL.md",
    description:
      "Core hybrid RAG search, 67-rule compliance/WCAG scanner, and 5-engine team automation CLI for regulated public-sector digital teams.",
    roles: ["manager", "dev", "qa", "infra", "sec"],
  },
  {
    name: "gov-eng-leadership-and-pi-planning",
    path: "skills/gov-eng-leadership-and-pi-planning",
    skillMdPath: "skills/gov-eng-leadership-and-pi-planning/SKILL.md",
    sourceSkillMd: "skills-src/gov-eng-leadership-and-pi-planning/SKILL.md",
    description:
      "Quarterly SAFe PI Planning, 10-person cross-discipline capacity balancing, WSJF, ROAM risks, executive stakeholder alignment, and strategy.",
    roles: ["manager"],
  },
  {
    name: "gov-sitecore-and-app-engineering",
    path: "skills/gov-sitecore-and-app-engineering",
    skillMdPath: "skills/gov-sitecore-and-app-engineering/SKILL.md",
    sourceSkillMd: "skills-src/gov-sitecore-and-app-engineering/SKILL.md",
    description:
      "Sitecore XP 10.4 LTS hardening, SitecoreAI Content SDK 2.x migration, Next.js App Router, .NET APIs, ADRs, and high-surge BFF caching.",
    roles: ["dev"],
  },
  {
    name: "gov-qa-accessibility-and-release",
    path: "skills/gov-qa-accessibility-and-release",
    skillMdPath: "skills/gov-qa-accessibility-and-release/SKILL.md",
    sourceSkillMd: "skills-src/gov-qa-accessibility-and-release/SKILL.md",
    description:
      "DOJ ADA Title II (April 2027) WCAG 2.2 AA engineering, state biennial accessibility certification, surge load testing, and Go/No-Go release gates.",
    roles: ["qa"],
  },
  {
    name: "gov-cloud-infra-and-sre",
    path: "skills/gov-cloud-infra-and-sre",
    skillMdPath: "skills/gov-cloud-infra-and-sre/SKILL.md",
    sourceSkillMd: "skills-src/gov-cloud-infra-and-sre/SKILL.md",
    description:
      "Azure/AWS commercial and GovCloud landing zones, Terraform/Bicep IaC hardening, CDN/WAF surge survival, blue/green DR, OpenTelemetry, and FinOps.",
    roles: ["infra"],
  },
  {
    name: "gov-appsec-wla-and-nist-compliance",
    path: "skills/gov-appsec-wla-and-nist-compliance",
    skillMdPath: "skills/gov-appsec-wla-and-nist-compliance/SKILL.md",
    sourceSkillMd: "skills-src/gov-appsec-wla-and-nist-compliance/SKILL.md",
    description:
      "WLA-SCS:2024 digital channel integrity, NIST CSF 2.0 and SP 800-53 Rev 5, GovRAMP ATO readiness, SAST/SBOM/SLSA pipelines, and POA&M triage.",
    roles: ["sec"],
  },
];

export const ECOSYSTEM_MANIFEST_PATHS = [
  "package.json",
  "plugin.json",
  "gemini-extension.json",
  "kimi.plugin.json",
  ".claude-plugin/plugin.json",
  ".claude-plugin/marketplace.json",
  ".cursor-plugin/plugin.json",
  ".cursor-plugin/marketplace.json",
  ".codex-plugin/plugin.json",
  ".agents/skills.json",
  ".github/plugin/plugin.json",
  ".grok-plugin/plugin.json",
] as const;
