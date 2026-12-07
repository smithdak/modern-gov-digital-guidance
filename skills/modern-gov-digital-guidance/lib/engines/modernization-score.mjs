             
                           
                          
                       
                     
import { parseCsvBoolean, parseCsvNumber, parseCsvText } from "./csv.mjs";

const WAVE_META                                                                = {
  1: {
    name: "Wave 1: Quick Wins & JSS -> Content SDK 2.x",
    exitCriteria:
      "Zero @sitecore-jss/* dependencies before June 2026; >=95% CDN cache hit; WCAG 2.2 AA 100/100.",
  },
  2: {
    name: "Wave 2: Core Content Templates & Composable Search",
    exitCriteria:
      "SCS serialization CI/CD live; mandatory alt-text template validation; Solr decoupling verified.",
  },
  3: {
    name: "Wave 3: High-Surge & Regulated BFF Integrations",
    exitCriteria:
      "10x-50x surge soak test passed; HMAC webhook & WLA-SCS/GovRAMP boundaries verified.",
  },
  4: {
    name: "Wave 4: Legacy xConnect/XP 10.4 Decommission",
    exitCriteria:
      "30-day zero-traffic dark run; statutory archival & NIST MP-6 sanitization complete before Dec 2027.",
  },
};

export function scoreModernizationCsv(csvText        )                           {
  const parsed = parseCsvText(csvText);
  const urgentEolFlags           = [];

  const components                            = parsed.rows.map((r, idx) => {
    const row                       = {
      componentId: r.component_id || `COMP-${String(idx + 1).padStart(2, "0")}`,
      name: r.name || "Unnamed Component",
      currentStack: r.current_stack || "Sitecore XP 10.4",
      usesMvc: parseCsvBoolean(r.uses_mvc),
      usesGlassMapper: parseCsvBoolean(r.uses_glass_mapper),
      usesXConnect: parseCsvBoolean(r.uses_xconnect),
      usesLegacyJss: parseCsvBoolean(r.uses_legacy_jss),
      regulatedPii: parseCsvBoolean(r.regulated_pii),
      peakSurgeCritical: parseCsvBoolean(r.peak_surge_critical),
      monthlyViewsK: Math.max(0, parseCsvNumber(r.monthly_views_k, 0)),
      integrationCount: Math.max(0, parseCsvNumber(r.integration_count, 0)),
      a11yDefects: Math.max(0, parseCsvNumber(r.a11y_defects, 0)),
    };

    let score = 12;
    const drivers           = [];

    if (row.usesLegacyJss) {
      score += 10;
      drivers.push("Legacy JSS (EOL June 2026)");
      urgentEolFlags.push(
        `${row.componentId} (${row.name}): Legacy @sitecore-jss/* must upgrade to @sitecore-content-sdk/nextjs 2.x before June 2026.`,
      );
    }
    if (row.usesMvc) {
      score += 18;
      drivers.push("XP 10.4 MVC rendering");
    }
    if (row.usesGlassMapper) {
      score += 14;
      drivers.push("Glass.Mapper ORM");
    }
    if (row.usesXConnect) {
      score += 24;
      drivers.push("xConnect/xDB coupling");
    }
    if (row.regulatedPii) {
      score += 16;
      drivers.push("Regulated PII / GovRAMP boundary");
    }
    if (row.peakSurgeCritical) {
      score += 10;
      drivers.push("Peak surge critical (10x-50x)");
    }
    score += Math.min(18, row.integrationCount * 3);
    score += Math.min(10, row.a11yDefects * 1.5);
    const complexityScore = Math.min(100, Math.round(score));

    let recommendedWave                = 1;
    if (row.usesXConnect && complexityScore >= 75) {
      recommendedWave = 4;
    } else if (row.usesLegacyJss && !row.usesXConnect && !row.regulatedPii) {
      recommendedWave = 1;
    } else if (complexityScore >= 83) {
      recommendedWave = 4;
    } else if (complexityScore >= 61 || row.regulatedPii || row.peakSurgeCritical) {
      recommendedWave = 3;
    } else if (complexityScore >= 36) {
      recommendedWave = 2;
    } else {
      recommendedWave = 1;
    }

    return {
      ...row,
      complexityScore,
      recommendedWave,
      waveName: WAVE_META[recommendedWave].name,
      rationale: drivers.length > 0 ? drivers.join(" · ") : "Low-coupling informational component",
    };
  });

  components.sort(
    (a, b) =>
      a.recommendedWave - b.recommendedWave ||
      a.complexityScore - b.complexityScore ||
      a.componentId.localeCompare(b.componentId),
  );

  const avg =
    components.length > 0
      ? Number(
          (
            components.reduce((acc, c) => acc + c.complexityScore, 0) /
            components.length
          ).toFixed(1),
        )
      : 0;

  const waveSummary = ([1, 2, 3, 4]         ).map((w) => {
    const items = components.filter((c) => c.recommendedWave === w);
    return {
      wave: w,
      name: WAVE_META[w].name,
      count: items.length,
      components: items.map((c) => `${c.componentId}: ${c.name}`),
      exitCriteria: WAVE_META[w].exitCriteria,
    };
  });

  const md = [
    `# Sitecore XP 10.4 -> SitecoreAI (Content SDK 2.x) Strangler-Fig Wave Plan`,
    "",
    `- **Components Scored:** ${components.length} · **Average Complexity:** ${avg}/100`,
    `- **Urgent JSS EOL (June 2026) Upgrades:** ${urgentEolFlags.length}`,
    `- **Target XP 10.4 LTS Decommission Horizon:** Prior to December 31, 2027`,
    "",
    `## Sequenced Migration Waves`,
    "",
    `| Wave | Component | Stack | Complexity | Key Drivers |`,
    `|---|---|---|---|---|`,
    ...components.map(
      (c) =>
        `| Wave ${c.recommendedWave} | \`${c.componentId}\` ${c.name} | ${c.currentStack} | **${c.complexityScore}/100** | ${c.rationale} |`,
    ),
    "",
    `## Wave Exit Gates`,
    "",
    ...waveSummary.map(
      (ws) => `- **${ws.name}** (${ws.count} component(s)): ${ws.exitCriteria}`,
    ),
  ].join("\n");

  return {
    components,
    averageComplexity: avg,
    waveSummary,
    urgentEolFlags,
    executiveSummaryMarkdown: md,
  };
}
