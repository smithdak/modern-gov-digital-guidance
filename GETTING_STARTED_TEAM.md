# Getting Started for Your 10-Person Public-Sector Team

This guide walks each role on a regulated public-sector digital team (Manager, Dev, QA, Infra, Sec) through getting immediate value in under 15 minutes — completely offline, with zero paid licenses or external API keys.

## Prerequisites

- **For Browser Workbench Only (Zero Install):** Open `docs/index.html` directly in Chrome, Edge, Firefox, or Safari (works via `file://` or hosted on GitHub Pages).
- **For CLI, Scanners & AI Coding Agents:** Node.js `>=22.0.0` (zero `npm install` required because there are zero third-party dependencies).

```bash
node --version   # Expect v22.0.0 or higher
node skills/modern-gov-digital-guidance/modern-gov.mjs --help
```

## Quickstart by Role

### 1. Senior Software Development Manager (Quarterly PI Planning & Stakeholder Briefs)

1. Open `docs/index.html` -> **Team Workbench** -> **10-Person PI Planner** and click **Load Demo** (or run via CLI on your quarterly CSV):
   ```bash
   node skills/modern-gov-digital-guidance/modern-gov.mjs pi-plan examples/sample-gov-portal/pi-backlog-and-capacity.csv
   ```
2. Review per-discipline utilization across Sprints 1–5 + IP Sprint, inspect flagged QA/Sec late-sprint bottlenecks (`>85%`), review the generated **ROAM Risk Board**, and copy the **Executive PI Objectives & Stakeholder Alignment Brief**.
3. Use **Deliverable & ADR Builder** (`scaffold exec-brief` or `scaffold adr`) to export formatted Markdown or Word-ready `.doc` artifacts for steering committees.

### 2. Software & Sitecore Engineers (Dev)

1. Detect your workspace stack and recommended guides:
   ```bash
   node skills/modern-gov-digital-guidance/modern-gov.mjs doctor examples/sample-gov-portal
   ```
2. Scan for Sitecore JSS EOL (June 2026), legacy XP coupling, and modernization blockers:
   ```bash
   node skills/modern-gov-digital-guidance/modern-gov.mjs scan examples/sample-gov-portal --suite sitecore
   ```
3. Sequence Strangler-Fig migration waves before Sitecore XP 10.4 LTS mainstream support ends (December 2027):
   ```bash
   node skills/modern-gov-digital-guidance/modern-gov.mjs modernization-score examples/sample-gov-portal/sitecore-inventory.csv
   ```

### 3. QA & Accessibility Engineers (QA)

1. Audit built HTML templates against WCAG 2.1/2.2 Level AA (DOJ ADA Title II April 26, 2027 deadline & biennial state certification evidence):
   ```bash
   node skills/modern-gov-digital-guidance/modern-gov.mjs wcag-scan examples/sample-gov-portal/portal.html --level aa
   ```
2. Evaluate your pre-release checklist across Dev, QA, Accessibility, Infra, and Sec:
   ```bash
   node skills/modern-gov-digital-guidance/modern-gov.mjs release-gate examples/sample-gov-portal/release-readiness-checklist.csv
   ```

### 4. Infrastructure, Cloud & SRE Engineers (Infra)

1. Audit Terraform, Bicep, Dockerfiles, Kubernetes manifests, and GitHub Actions workflows:
   ```bash
   node skills/modern-gov-digital-guidance/modern-gov.mjs scan examples/sample-gov-portal --suite infra
   ```
2. Retrieve operational surge survival and DR guides offline:
   ```bash
   node skills/modern-gov-digital-guidance/modern-gov.mjs retrieve "CDN WAF surge survival draw window freeze blue green DR"
   ```

### 5. Application & Cloud Security Engineers (Sec)

1. Run the security suite and emit SARIF 2.1.0 for GitHub Code Scanning or ATO/POA&M evidence folders:
   ```bash
   node skills/modern-gov-digital-guidance/modern-gov.mjs scan examples/sample-gov-portal --suite security --format sarif > security-findings.sarif
   ```
2. Review control mappings across NIST SP 800-53 Rev 5, WLA-SCS:2024, GovRAMP, OWASP ASVS, and WCAG 2.2 in the **Standards & Deadlines** tab or `standards-data/control-crosswalk.json`.

## Installing AI Coding-Agent Skills (10 Ecosystems)

Install all 6 role-aligned skill packs locally for your team's AI editors:

```bash
node skills/modern-gov-digital-guidance/modern-gov.mjs install --all --agent all
```
