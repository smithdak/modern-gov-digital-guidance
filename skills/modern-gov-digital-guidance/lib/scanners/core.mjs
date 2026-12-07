             
               
                
                 
                       
              
                        
               
             
                         
           
            
                     
import { INFRA_RULES } from "./rules-infra.mjs";
import { SECURITY_RULES } from "./rules-security.mjs";
import { SITECORE_RULES } from "./rules-sitecore.mjs";
import { WCAG_RULES } from "./rules-wcag.mjs";
import { auditHtmlWcagModeA } from "./wcag-engine.mjs";

export const ALL_SCANNER_RULES                          = [
  ...SECURITY_RULES,
  ...INFRA_RULES,
  ...SITECORE_RULES,
  ...WCAG_RULES,
];

export function getRulesForSuites(
  suites                ,
)                          {
  const set = new Set(suites);
  return ALL_SCANNER_RULES.filter((r) => set.has(r.suite));
}

export function serializeRuleCatalog()                           {
  return ALL_SCANNER_RULES.map((r) => ({
    id: r.id,
    suite: r.suite,
    title: r.title,
    severity: r.severity,
    description: r.description,
    remediation: r.remediation,
    ...(r.cwe ? { cwe: r.cwe } : {}),
    ...(r.owaspAsvs ? { owaspAsvs: r.owaspAsvs } : {}),
    ...(r.nist80053 ? { nist80053: r.nist80053 } : {}),
    ...(r.wlaScs ? { wlaScs: r.wlaScs } : {}),
    ...(r.govRamp ? { govRamp: r.govRamp } : {}),
    ...(r.wcag ? { wcag: r.wcag } : {}),
    ...(r.wcagLevel ? { wcagLevel: r.wcagLevel } : {}),
    ...(r.pourPrinciple ? { pourPrinciple: r.pourPrinciple } : {}),
    guideId: r.guideId,
    keepWhenSummary: r.keepWhenSummary,
    dropWhenSummary: r.dropWhenSummary,
  }));
}

function fileMatchesRuleExtensions(filePath        , exts          )          {
  const norm = filePath.replace(/\\/g, "/");
  const base = norm.split("/").pop() ?? "";
  const lowerBase = base.toLowerCase();
  for (const ext of exts) {
    if (
      ext === "Dockerfile" &&
      (lowerBase === "dockerfile" || lowerBase.startsWith("dockerfile."))
    ) {
      return true;
    }
    if (ext.startsWith(".") && lowerBase.endsWith(ext.toLowerCase())) return true;
  }
  return false;
}

export function scanSingleFileContent(
  filePath        ,
  content        ,
  suites                ,
  options                                                  = {},
)                                                         {
  const activeRules = getRulesForSuites(suites);
  const lines = content.split(/\r?\n/);
  const findings                = [];
  let pourScore                           ;

  for (const rule of activeRules) {
    if (rule.mode === "wcag") continue;
    if (!fileMatchesRuleExtensions(filePath, rule.fileExtensions)) continue;
    if (!rule.keepWhen) continue;

    if (rule.mode === "file") {
      const ctx                       = {
        filePath,
        line: lines[0] ?? "",
        lineNumber: 1,
        content,
        lines,
      };
      if (rule.keepWhen(ctx) && !(rule.dropWhen && rule.dropWhen(ctx))) {
        findings.push({
          ruleId: rule.id,
          suite: rule.suite,
          severity: rule.severity,
          title: rule.title,
          message: rule.description,
          remediation: rule.remediation,
          filePath,
          line: 1,
          column: 1,
          snippet: (lines[0] ?? "").trim().slice(0, 120),
          ...(rule.cwe ? { cwe: rule.cwe } : {}),
          ...(rule.nist80053 ? { nist80053: rule.nist80053 } : {}),
          ...(rule.wlaScs ? { wlaScs: rule.wlaScs } : {}),
          ...(rule.wcag ? { wcag: rule.wcag } : {}),
          guideId: rule.guideId,
        });
      }
    } else {
      for (let idx = 0; idx < lines.length; idx += 1) {
        const line = lines[idx] ?? "";
        const ctx                       = {
          filePath,
          line,
          lineNumber: idx + 1,
          content,
          lines,
        };
        if (rule.keepWhen(ctx) && !(rule.dropWhen && rule.dropWhen(ctx))) {
          findings.push({
            ruleId: rule.id,
            suite: rule.suite,
            severity: rule.severity,
            title: rule.title,
            message: rule.description,
            remediation: rule.remediation,
            filePath,
            line: idx + 1,
            column: 1,
            snippet: line.trim().slice(0, 120),
            ...(rule.cwe ? { cwe: rule.cwe } : {}),
            ...(rule.nist80053 ? { nist80053: rule.nist80053 } : {}),
            ...(rule.wlaScs ? { wlaScs: rule.wlaScs } : {}),
            ...(rule.wcag ? { wcag: rule.wcag } : {}),
            guideId: rule.guideId,
          });
        }
      }
    }
  }

  if (
    suites.includes("wcag") &&
    (filePath.toLowerCase().endsWith(".html") ||
      filePath.toLowerCase().endsWith(".htm"))
  ) {
    const wcagRes = auditHtmlWcagModeA(filePath, content, {
      level: options.wcagLevel ?? "aa",
      ...(options.externalCss ? { externalCss: options.externalCss } : {}),
    });
    findings.push(...wcagRes.findings);
    pourScore = wcagRes.pourScore;
  }

  return pourScore ? { findings, pourScore } : { findings };
}

export function computeReadinessScore(findings               )   
                
                        
                                    
  {
  const summary                           = {
    critical: 0,
    high: 0,
    medium: 0,
    low: 0,
  };
  const weights                           = {
    critical: 18,
    high: 10,
    medium: 5,
    low: 2,
  };

  let penalty = 0;
  for (const f of findings) {
    summary[f.severity] += 1;
    penalty += weights[f.severity];
  }

  const score = Math.max(0, 100 - penalty);
  let grade                 = "F";
  if (score === 100) grade = "A+";
  else if (score >= 90) grade = "A";
  else if (score >= 80) grade = "B";
  else if (score >= 70) grade = "C";
  else if (score >= 60) grade = "D";

  return { score, grade, summary };
}

export function buildScanReport(params   
                 
                         
                       
                          
                            
                                            
                        
 )             {
  const sortedFindings = [...params.findings].sort(
    (a, b) =>
      a.filePath.localeCompare(b.filePath) ||
      a.line - b.line ||
      a.ruleId.localeCompare(b.ruleId),
  );
  const { score, grade, summary } = computeReadinessScore(sortedFindings);
  return {
    target: params.target,
    suites: params.suites,
    filesScanned: params.filesScanned,
    rulesEvaluated: getRulesForSuites(params.suites).length,
    score,
    grade,
    passed: sortedFindings.length === 0,
    summary,
    findings: sortedFindings,
    ...(params.pourScore ? { pourScore: params.pourScore } : {}),
    ...(params.wcagMode ? { wcagMode: params.wcagMode } : {}),
    ...(params.wcagLevel ? { wcagLevel: params.wcagLevel } : {}),
    timestamp: new Date().toISOString(),
  };
}

function severityToSarifLevel(sev          )                               {
  if (sev === "critical" || sev === "high") return "error";
  if (sev === "medium") return "warning";
  return "note";
}

export function formatScanReport(
  report            ,
  format              ,
)         {
  if (format === "json") {
    return JSON.stringify(report, null, 2);
  }

  if (format === "sarif") {
    const activeRules = getRulesForSuites(report.suites);
    const sarif = {
      $schema:
        "https://json.schemastore.org/sarif-2.1.0.json",
      version: "2.1.0",
      runs: [
        {
          tool: {
            driver: {
              name: "modern-gov-digital-guidance",
              version: "1.0.0",
              informationUri:
                "https://github.com/smithdak/modern-gov-digital-guidance",
              rules: activeRules.map((r) => ({
                id: r.id,
                name: r.title,
                shortDescription: { text: r.title },
                fullDescription: { text: r.description },
                help: {
                  text: `${r.remediation} (Guide: ${r.guideId})`,
                },
                defaultConfiguration: {
                  level: severityToSarifLevel(r.severity),
                },
                properties: {
                  suite: r.suite,
                  severity: r.severity,
                  ...(r.cwe ? { cwe: r.cwe } : {}),
                  ...(r.nist80053 ? { nist80053: r.nist80053 } : {}),
                  ...(r.wlaScs ? { wlaScs: r.wlaScs } : {}),
                  ...(r.wcag ? { wcag: r.wcag } : {}),
                },
              })),
            },
          },
          results: report.findings.map((f) => ({
            ruleId: f.ruleId,
            level: severityToSarifLevel(f.severity),
            message: { text: `${f.title}: ${f.message} — Fix: ${f.remediation}` },
            locations: [
              {
                physicalLocation: {
                  artifactLocation: {
                    uri: f.filePath.replace(/\\/g, "/"),
                  },
                  region: {
                    startLine: Math.max(1, f.line),
                    startColumn: Math.max(1, f.column),
                  },
                },
              },
            ],
          })),
        },
      ],
    };
    return JSON.stringify(sarif, null, 2);
  }

  if (format === "markdown") {
    const lines = [
      `# Modern Gov Compliance Scan Report`,
      "",
      `- **Target:** \`${report.target}\``,
      `- **Suites:** \`${report.suites.join(", ")}\``,
      `- **Readiness Score:** **${report.score}/100 (${report.grade})**`,
      `- **Files Scanned:** ${report.filesScanned} · **Rules Evaluated:** ${report.rulesEvaluated}`,
      `- **Findings:** Critical: ${report.summary.critical} | High: ${report.summary.high} | Medium: ${report.summary.medium} | Low: ${report.summary.low}`,
    ];
    if (report.pourScore) {
      lines.push(
        `- **WCAG POUR Score:** Overall ${report.pourScore.overall}/100 (P:${report.pourScore.perceivable} · O:${report.pourScore.operable} · U:${report.pourScore.understandable} · R:${report.pourScore.robust})`,
      );
    }
    lines.push("");
    if (report.findings.length === 0) {
      lines.push("Zero findings detected. Target passes all evaluated gates.");
    } else {
      lines.push("| Rule | Severity | Location | Finding | Remediation |");
      lines.push("|---|---|---|---|---|");
      for (const f of report.findings) {
        lines.push(
          `| \`${f.ruleId}\` | ${f.severity.toUpperCase()} | \`${f.filePath}:${f.line}\` | ${f.title} | ${f.remediation} |`,
        );
      }
    }
    return lines.join("\n");
  }

  // Plain text report
  const out = [
    `Modern Gov Compliance Scanner — Readiness Score: ${report.score}/100 (${report.grade})`,
    `Target: ${report.target} | Suites: ${report.suites.join(", ")} | Files: ${report.filesScanned} | Rules: ${report.rulesEvaluated}`,
    `Summary: Critical=${report.summary.critical} High=${report.summary.high} Medium=${report.summary.medium} Low=${report.summary.low}`,
  ];
  if (report.pourScore) {
    out.push(
      `WCAG POUR (${report.wcagMode ?? "mode-a-static"}, level=${(report.wcagLevel ?? "aa").toUpperCase()}): Overall=${report.pourScore.overall}/100 (P=${report.pourScore.perceivable}, O=${report.pourScore.operable}, U=${report.pourScore.understandable}, R=${report.pourScore.robust})`,
    );
  }
  if (report.findings.length === 0) {
    out.push("PASS: Zero compliance or accessibility findings detected.");
  } else {
    out.push("");
    for (const f of report.findings) {
      out.push(
        `[${f.severity.toUpperCase()}] ${f.ruleId} (${f.filePath}:${f.line}) — ${f.title}`,
      );
      out.push(`  Detail: ${f.message}`);
      out.push(`  Fix:    ${f.remediation} [Guide: ${f.guideId}]`);
    }
  }
  return out.join("\n");
}
