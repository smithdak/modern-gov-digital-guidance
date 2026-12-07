import type { ScaffoldInput, ScaffoldOutput, ScaffoldType } from "../types.ts";

function slugify(text: string): string {
  return (
    text
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/^-|-$/g, "")
      .slice(0, 48) || "deliverable"
  );
}

function escapeXml(str: string): string {
  return str
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

function formatInlineWordHtml(raw: string): string {
  return escapeXml(raw)
    .replace(/\*\*([^*]+)\*\*/g, "<strong>$1</strong>")
    .replace(/`([^`]+)`/g, '<code style="font-family:Consolas,monospace;background:#eef1f6;padding:1pt 3pt;">$1</code>');
}

function splitMarkdownTableRow(line: string): string[] {
  return line
    .trim()
    .replace(/^\|/, "")
    .replace(/\|$/, "")
    .split("|")
    .map((c) => c.trim());
}

function markdownToWordHtml(title: string, markdown: string): string {
  const lines = markdown.split(/\r?\n/);
  const htmlParts: string[] = [];
  let inList = false;

  const closeList = (): void => {
    if (inList) {
      htmlParts.push("</ul>");
      inList = false;
    }
  };

  for (let i = 0; i < lines.length; i += 1) {
    const line = lines[i] ?? "";
    if (line.startsWith("# ")) {
      closeList();
      htmlParts.push(`<h1>${formatInlineWordHtml(line.slice(2))}</h1>`);
    } else if (line.startsWith("## ")) {
      closeList();
      htmlParts.push(`<h2>${formatInlineWordHtml(line.slice(3))}</h2>`);
    } else if (line.startsWith("### ")) {
      closeList();
      htmlParts.push(`<h3>${formatInlineWordHtml(line.slice(4))}</h3>`);
    } else if (line.startsWith("- ")) {
      if (!inList) {
        htmlParts.push("<ul>");
        inList = true;
      }
      htmlParts.push(`<li>${formatInlineWordHtml(line.slice(2))}</li>`);
    } else if (line.trim().startsWith("|")) {
      closeList();
      const tableLines: string[] = [];
      while (i < lines.length && (lines[i] ?? "").trim().startsWith("|")) {
        tableLines.push(lines[i] ?? "");
        i += 1;
      }
      i -= 1;
      const headerCells = splitMarkdownTableRow(tableLines[0] ?? "");
      const bodyStart =
        tableLines.length > 1 && /^[\s|:-]+$/.test((tableLines[1] ?? "").trim()) ? 2 : 1;
      const rowsHtml: string[] = [
        `<table style="border-collapse:collapse;width:100%;margin:10pt 0;font-size:10pt;">`,
        `<thead><tr>${headerCells.map((c) => `<th style="border:1px solid #cbd5e1;background:#eef1f6;padding:6pt;text-align:left;">${formatInlineWordHtml(c)}</th>`).join("")}</tr></thead>`,
        `<tbody>`,
      ];
      for (let r = bodyStart; r < tableLines.length; r += 1) {
        const cells = splitMarkdownTableRow(tableLines[r] ?? "");
        rowsHtml.push(
          `<tr>${cells.map((c) => `<td style="border:1px solid #cbd5e1;padding:6pt;vertical-align:top;">${formatInlineWordHtml(c)}</td>`).join("")}</tr>`,
        );
      }
      rowsHtml.push("</tbody></table>");
      htmlParts.push(rowsHtml.join(""));
    } else if (line.trim().length > 0) {
      closeList();
      htmlParts.push(`<p>${formatInlineWordHtml(line)}</p>`);
    }
  }
  closeList();

  return [
    `<html xmlns:o="urn:schemas-microsoft-com:office:office" xmlns:w="urn:schemas-microsoft-com:office:word" xmlns="http://www.w3.org/TR/REC-html40">`,
    `<head><meta charset="utf-8"><title>${escapeXml(title)}</title>`,
    `<style>body{font-family:Calibri,Segoe UI,Arial,sans-serif;color:#0f172a;line-height:1.45;margin:1in;}h1{color:#1d4ed8;border-bottom:1px solid #cbd5e1;padding-bottom:6pt;}h2{color:#0f172a;margin-top:16pt;}li{margin-bottom:4pt;}table{border-collapse:collapse;}</style>`,
    `</head><body>`,
    htmlParts.join("\n"),
    `</body></html>`,
  ].join("\n");
}

export const VALID_SCAFFOLD_TYPES: ScaffoldType[] = [
  "adr",
  "pi-plan",
  "exec-brief",
  "release-gate",
  "poam-item",
  "accessibility-evidence",
  "load-test-plan",
  "postmortem",
];

export function buildScaffoldDeliverable(input: ScaffoldInput): ScaffoldOutput {
  const date = input.date || "2026-04-01";
  const owner = input.owner || "Senior Software Development Manager";
  const system = input.system || "Public-Sector Citizen Digital Portal";
  const pi = input.piNumber || "PI-26.2";
  const context =
    input.context ||
    "High-surge regulated citizen platform balancing Sitecore modernization, ADA Title II WCAG 2.2 AA compliance, and WLA-SCS:2024 / NIST SP 800-53 controls.";

  let markdown = "";
  const slug = slugify(input.title);

  switch (input.type) {
    case "adr":
      markdown = [
        `# ADR: ${input.title}`,
        "",
        `- **Status:** Proposed`,
        `- **Date:** ${date}`,
        `- **Owner:** ${owner}`,
        `- **System:** ${system}`,
        `- **Standards:** NIST SP 800-53 Rev 5 · GovRAMP · WLA-SCS:2024 · WCAG 2.2 AA`,
        "",
        `## 1. Context & Problem Statement`,
        context,
        "",
        `## 2. Decision Drivers`,
        `- 10x-50x peak-event surge resilience (>=95% CDN cache hit ratio).`,
        `- Strict BFF secret isolation and zero unredacted citizen PII exposure.`,
        `- 10-person cross-discipline maintainability (Dev 5 / QA 2 / Infra 2 / Sec 1).`,
        `- Alignment with Sitecore JSS EOL (June 2026), ADA Title II (April 26, 2027), and XP 10.4 LTS (Dec 2027).`,
        "",
        `## 3. Considered Options`,
        `| Option | Pros | Cons | Compliance Impact |`,
        `|---|---|---|---|`,
        `| Option A (Recommended) | Composable, edge-cached, low KTLO | Requires Strangler-Fig routing | Clean GovRAMP / WLA-SCS boundary |`,
        `| Option B (Status Quo) | Zero upfront build | High EOL & surge outage exposure | Unacceptable post-2026/2027 risk |`,
        "",
        `## 4. Decision Outcome & Rollback Plan`,
        `Adopt Option A behind CDN path-based routing with instant <2 min rollback outside scheduled draw/event freeze windows.`,
        "",
        `## 5. Architecture Review Board Sign-Off`,
        `- Engineering Manager · Lead Architect · QA Lead · Cloud/SRE Lead · AppSec Lead`,
      ].join("\n");
      break;

    case "pi-plan":
      markdown = [
        `# ${pi} Plan & Objectives: ${input.title}`,
        "",
        `- **Date:** ${date} | **Owner:** ${owner} | **System:** ${system}`,
        `- **Team Allocation:** Dev (5, 20% KTLO) · QA (2, 15% KTLO) · Infra (2, 30% KTLO) · Sec (1, 35% KTLO)`,
        "",
        `## Committed PI Objectives`,
        `| Obj ID | Objective | WSJF Anchor | Target Sprint | Verification Artifact |`,
        `|---|---|---|---|---|`,
        `| OBJ-01 | ${input.title} | Time Criticality / Risk Reduction | S1-S4 | Automated CI scan + Staging Demo |`,
        `| OBJ-02 | WCAG 2.2 AA Template Compliance | ADA Title II April 26, 2027 | S2-S4 | wcag-scan 100/100 + Manual SR |`,
        `| OBJ-03 | Surge Resilience & DR Drill | WLA-SCS:2024 / SLO 99.95% | IP (S6) | Surge & DR Game-Day Report |`,
        "",
        `## Guardrails`,
        `- Zero discipline utilization above 85% across Sprints 1-5.`,
        `- Sprint 6 (IP Sprint) strictly protected at 0% committed feature delivery.`,
        `- Context: ${context}`,
      ].join("\n");
      break;

    case "exec-brief":
      markdown = [
        `# Executive Steering Committee Brief: ${input.title}`,
        "",
        `- **Date:** ${date} | **Prepared By:** ${owner} | **System:** ${system}`,
        `- **Overall Program Health:** GREEN (Verified via live CI/CD & scanner evidence)`,
        "",
        `## 1. Executive Signal`,
        `- **Delivered Value:** ${context}`,
        `- **Statutory & EOL Posture:** Tracking JSS EOL (2026-06-30), ADA Title II (2027-04-26), XP 10.4 LTS (2027-12-31), and WLA-SCS:2024.`,
        `- **Decision Requested:** Confirm priority trade-offs and non-freeze release window.`,
        "",
        `## 2. Quality, Security & Reliability Indicators`,
        `- Compliance Readiness Score: 100/100 (A+) via modern-gov scan`,
        `- WCAG 2.2 AA Automated + Manual Status: Verified on release candidate`,
        `- Availability SLO (30-Day): >=99.95% | Open Overdue Critical/High POA&Ms: 0`,
      ].join("\n");
      break;

    case "release-gate":
      markdown = [
        `# Go/No-Go Release Gate: ${input.title}`,
        "",
        `- **Date:** ${date} | **Release Chair:** ${owner} | **System:** ${system}`,
        `- **Change-Freeze Check:** Confirmed outside draw/peak-event blackout window.`,
        "",
        `## Cross-Discipline Gate Checklist`,
        `| Gate | Discipline | Verification | Blocking | Status |`,
        `|---|---|---|---|---|`,
        `| RG-01 | Dev | Unit/contract tests + sitecore-scan clean | Yes | PENDING |`,
        `| RG-02 | QA / A11y | wcag-scan --level aa 100/100 + manual NVDA/VoiceOver | Yes | PENDING |`,
        `| RG-03 | Infra | Surge headroom verified + blue/green rollback slot warm | Yes | PENDING |`,
        `| RG-04 | Sec | security-scan SARIF + SBOM + SoD approval | Yes | PENDING |`,
        "",
        `## Context & Rollback Plan`,
        context,
      ].join("\n");
      break;

    case "poam-item":
      markdown = [
        `# POA&M Remediation Record: ${input.title}`,
        "",
        `- **Date Opened:** ${date} | **Owner:** ${owner} | **System:** ${system}`,
        `- **Mapped Frameworks:** NIST SP 800-53 Rev 5 (RA-5, SI-2, CA-5) · GovRAMP · WLA-SCS:2024 A.8.8`,
        `- **SLA Target:** Critical (15d) | High (30d) | Moderate (90d) | Low (180d)`,
        "",
        `## 1. Weakness Summary`,
        context,
        "",
        `## 2. Active Compensating Controls`,
        `- WAF prevention rule / rate limiting and enhanced SIEM alerting active immediately.`,
        "",
        `## 3. Milestones & Closure Evidence`,
        `- M1: Root-cause patch + automated regression test merged.`,
        `- M2: Independent post-fix SARIF/pen-test verification archived.`,
      ].join("\n");
      break;

    case "accessibility-evidence":
      markdown = [
        `# Accessibility Certification Evidence Packet: ${input.title}`,
        "",
        `- **Date:** ${date} | **Owner:** ${owner} | **System:** ${system}`,
        `- **Mandates:** DOJ ADA Title II (28 CFR Part 35, April 26, 2027) · WCAG 2.2 AA · State Biennial Certification (CA AB 434 / SIMM 25B)`,
        `- **Integrity Statement:** Reflects reproducible automated and manual test results only; zero fabricated pass claims.`,
        "",
        `## 1. Automated Verification`,
        `- Tool: modern-gov wcag-scan --level aa (Mode A CSSOM/AccName + optional Mode B CDP)`,
        `- Context: ${context}`,
        "",
        `## 2. Manual Assistive-Technology Journeys`,
        `- Keyboard-only navigation, focus visibility (2.4.7/2.4.11), NVDA, VoiceOver, and 400% zoom reflow (1.4.10).`,
      ].join("\n");
      break;

    case "load-test-plan":
      markdown = [
        `# Peak-Event Surge Load & Soak Test Plan: ${input.title}`,
        "",
        `- **Date:** ${date} | **Owner:** ${owner} | **System:** ${system}`,
        `- **Target Multipliers:** 1x Baseline · 25x Draw Surge · 50x Extreme Spike · 4-Hour 10x Soak`,
        "",
        `## 1. Traffic Mix & Thundering-Herd Scenario`,
        `- 85% edge-cached public pages (target >=95% CDN hit), 10% dynamic BFF lookups, 5% writes + simultaneous HMAC cache purge.`,
        `- Context: ${context}`,
        "",
        `## 2. Pass/Fail SLO Criteria`,
        `- Availability >=99.95%, p95 <=400ms, p99 <=900ms, 5xx <0.1%, flat heap memory during 4h soak.`,
      ].join("\n");
      break;

    case "postmortem":
      markdown = [
        `# Blameless Incident Postmortem: ${input.title}`,
        "",
        `- **Date:** ${date} | **Incident Commander:** ${owner} | **System:** ${system}`,
        `- **Regulatory / Integrity Review:** Assessed against NIST IR-4/IR-6 and WLA-SCS:2024 notification clocks.`,
        "",
        `## 1. Summary & Citizen Impact`,
        context,
        "",
        `## 2. Systemic Root Causes (Blameless)`,
        `- Document pipeline, observability, caching, or contract gaps — never individual blame.`,
        "",
        `## 3. Preventative Action Items (Scheduled into Next Sprint)`,
        `- CAPA-01: Add automated CI scanner/regression test covering failure mode.`,
        `- CAPA-02: Update runbook and rehearse during upcoming IP Sprint game day.`,
      ].join("\n");
      break;
  }

  const fileName = `${input.type}-${slug}.md`;
  const wordHtmlDoc = markdownToWordHtml(input.title, markdown);
  const copyForAiPrompt = [
    `Refine the following public-sector ${input.type} artifact using Modern Gov Digital Guidance standards (NIST SP 800-53 Rev 5, GovRAMP, WLA-SCS:2024, DOJ ADA Title II April 26 2027 / WCAG 2.2 AA, Sitecore JSS EOL June 2026 / XP 10.4 LTS Dec 2027).`,
    `Maintain strict neutrality (no real agency contract numbers, no citizen PII, no fabricated audit attestations, no control bypasses).`,
    "",
    markdown,
  ].join("\n");

  return {
    type: input.type,
    fileName,
    markdown,
    wordHtmlDoc,
    copyForAiPrompt,
  };
}
