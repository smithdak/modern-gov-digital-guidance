             
             
               
               
              
               
                        
                     
import { parseCsvNumber, parseCsvText } from "./csv.mjs";

const DISCIPLINES               = ["Dev", "QA", "Infra", "Sec"];

const DEFAULT_BASE_PTS                             = {
  Dev: 8,
  QA: 8,
  Infra: 7,
  Sec: 6,
};

const DEFAULT_ROSTER         
             
                                                        
  = {
  Dev: { headcount: 5, ptoPct: 10, ktloPct: 20 },
  QA: { headcount: 2, ptoPct: 5, ktloPct: 15 },
  Infra: { headcount: 2, ptoPct: 10, ktloPct: 30 },
  Sec: { headcount: 1, ptoPct: 0, ktloPct: 35 },
};

function parseSprintNumber(raw                    )         {
  const norm = (raw ?? "").trim().toLowerCase();
  if (!norm) return 1;
  if (norm === "ip" || norm === "ip sprint" || norm.startsWith("ip ") || norm === "s6") {
    return 6;
  }
  const m = /(?:sprint\s*|s)?([1-6])\b/.exec(norm);
  if (m && m[1]) {
    return Number(m[1]);
  }
  return Math.max(1, Math.min(6, Math.round(parseCsvNumber(raw, 1))));
}

function normalizeDiscipline(raw                    )             {
  const v = (raw ?? "").trim().toLowerCase();
  if (v.startsWith("qa") || v.includes("a11y") || v.includes("access")) return "QA";
  if (v.startsWith("inf") || v.includes("sre") || v.includes("cloud")) return "Infra";
  if (v.startsWith("sec") || v.includes("appsec") || v.includes("comp")) return "Sec";
  return "Dev";
}

export function analyzePiPlanCsv(csvText        )               {
  const parsed = parseCsvText(csvText);
  const rosterMap = new Map                         ();

  for (const d of DISCIPLINES) {
    const def = DEFAULT_ROSTER[d];
    const base = DEFAULT_BASE_PTS[d];
    const net = Number(
      (def.headcount * base * (1 - def.ptoPct / 100) * (1 - def.ktloPct / 100)).toFixed(1),
    );
    rosterMap.set(d, {
      discipline: d,
      headcount: def.headcount,
      ptoPct: def.ptoPct,
      ktloPct: def.ktloPct,
      basePtsPerPerson: base,
      netSprintCapacity: net,
    });
  }

  const features                 = [];

  for (const row of parsed.rows) {
    const recType = (row.record_type ?? "feature").trim().toLowerCase();
    if (recType === "roster") {
      const disc = normalizeDiscipline(row.discipline);
      const headcount = Math.max(0, parseCsvNumber(row.headcount, DEFAULT_ROSTER[disc].headcount));
      const ptoPct = Math.min(100, Math.max(0, parseCsvNumber(row.pto_pct, DEFAULT_ROSTER[disc].ptoPct)));
      const ktloPct = Math.min(100, Math.max(0, parseCsvNumber(row.ktlo_pct, DEFAULT_ROSTER[disc].ktloPct)));
      const basePts = DEFAULT_BASE_PTS[disc];
      const net = Number(
        (headcount * basePts * (1 - ptoPct / 100) * (1 - ktloPct / 100)).toFixed(1),
      );
      rosterMap.set(disc, {
        discipline: disc,
        headcount,
        ptoPct,
        ktloPct,
        basePtsPerPerson: basePts,
        netSprintCapacity: net,
      });
      continue;
    }

    const bv = Math.max(1, parseCsvNumber(row.business_value, 5));
    const tc = Math.max(1, parseCsvNumber(row.time_criticality, 5));
    const rr = Math.max(1, parseCsvNumber(row.risk_reduction, 5));
    const js = Math.max(1, parseCsvNumber(row.job_size, 5));
    const wsjf = Number(((bv + tc + rr) / js).toFixed(2));
    const sprint = parseSprintNumber(row.sprint);
    const deps = (row.dependencies ?? "")
      .split(/[;|]/)
      .map((s) => s.trim())
      .filter(Boolean);

    features.push({
      id: row.id || `FEAT-${features.length + 1}`,
      title: row.title || "Untitled Feature",
      leadDiscipline: normalizeDiscipline(row.discipline),
      sprint,
      points: {
        Dev: Math.max(0, parseCsvNumber(row.dev_pts, 0)),
        QA: Math.max(0, parseCsvNumber(row.qa_pts, 0)),
        Infra: Math.max(0, parseCsvNumber(row.infra_pts, 0)),
        Sec: Math.max(0, parseCsvNumber(row.sec_pts, 0)),
      },
      businessValue: bv,
      timeCriticality: tc,
      riskReduction: rr,
      jobSize: js,
      wsjfScore: wsjf,
      dependencies: deps,
      riskNote: row.risk_note ?? "",
    });
  }

  const roster = DISCIPLINES.map((d) => rosterMap.get(d) );
  const totalHeadcount = roster.reduce((acc, r) => acc + r.headcount, 0);

  const rankedBacklog = [...features].sort(
    (a, b) => b.wsjfScore - a.wsjfScore || a.id.localeCompare(b.id),
  );

  // Sprints 1-5 + Sprint 6 (IP Sprint)
  const sprintMatrix                          = [];
  const bottlenecks                          = [];
  const ipSprintViolations = features.filter((f) => f.sprint === 6);

  for (let sprint = 1; sprint <= 6; sprint += 1) {
    const sprintFeatures = features.filter((f) => f.sprint === sprint);
    for (const d of DISCIPLINES) {
      const assigned = Number(
        sprintFeatures.reduce((acc, f) => acc + f.points[d], 0).toFixed(1),
      );
      const rosterRow = rosterMap.get(d) ;
      const capacity = sprint === 6 ? 0 : rosterRow.netSprintCapacity;
      const utilizationPct =
        sprint === 6
          ? assigned > 0
            ? 100
            : 0
          : capacity > 0
            ? Number(((assigned / capacity) * 100).toFixed(1))
            : assigned > 0
              ? 100
              : 0;

      let status                                  = "healthy";
      if (sprint === 6 && assigned > 0) status = "critical";
      else if (utilizationPct > 100) status = "critical";
      else if (utilizationPct > 85) status = "overloaded";
      else if (utilizationPct > 80) status = "caution";

      const cell                        = {
        sprint,
        discipline: d,
        assigned,
        capacity,
        utilizationPct,
        status,
      };
      sprintMatrix.push(cell);
      if (status === "overloaded" || status === "critical") {
        bottlenecks.push(cell);
      }
    }
  }

  // Generate structured ROAM Risk Board
  const roamBoard                 = [];
  let rIdx = 1;

  for (const b of bottlenecks) {
    const sprintLabel = b.sprint === 6 ? "IP Sprint (Sprint 6)" : `Sprint ${b.sprint}`;
    roamBoard.push({
      id: `RSK-${String(rIdx++).padStart(2, "0")}`,
      statement:
        b.sprint === 6
          ? `IP Sprint protection violated: ${b.discipline} has ${b.assigned} feature pts assigned in Sprint 6.`
          : `${b.discipline} capacity bottleneck in ${sprintLabel}: ${b.utilizationPct}% utilization (${b.assigned}/${b.capacity} net pts, threshold <=85%).`,
      category: "Capacity",
      severity: b.status === "critical" ? "High" : "Medium",
      roamStatus: "Owned",
      owner: b.discipline === "Dev" ? "Engineering Manager & Dev Lead" : `${b.discipline} Lead & Engineering Manager`,
      mitigation:
        b.sprint >= 4 && (b.discipline === "QA" || b.discipline === "Sec")
          ? `Shift ${b.discipline} validation left to Sprints 2-3, pair Dev on automated WCAG/SAST triage, or move lowest-WSJF feature to stretch.`
          : `Rebalance sprint sequencing or descope lower-WSJF features to stay <=85% capacity.`,
      targetSprint: `Sprint ${Math.max(1, b.sprint - 1)}`,
    });
  }

  for (const feat of rankedBacklog) {
    if (feat.riskNote) {
      const lower = feat.riskNote.toLowerCase();
      const isCompliance =
        /(eol|ada|wcag|wla|govramp|ato|privacy|audit|freeze|pen-test|cert)/.test(
          lower,
        );
      roamBoard.push({
        id: `RSK-${String(rIdx++).padStart(2, "0")}`,
        statement: `${feat.id}: ${feat.riskNote}`,
        category: isCompliance ? "Compliance" : "Delivery",
        severity: feat.timeCriticality >= 13 || feat.riskReduction >= 13 ? "High" : "Medium",
        roamStatus: feat.dependencies.length > 0 ? "Owned" : "Mitigated",
        owner: `${feat.leadDiscipline} Lead`,
        mitigation: `Track ${feat.id} (WSJF ${feat.wsjfScore}) weekly; enforce automated scanner & release gate exit proof.`,
        targetSprint: `Sprint ${feat.sprint}`,
      });
    }
    if (feat.dependencies.length >= 2) {
      roamBoard.push({
        id: `RSK-${String(rIdx++).padStart(2, "0")}`,
        statement: `${feat.id} carries ${feat.dependencies.length} chained dependencies (${feat.dependencies.join(", ")}).`,
        category: "Dependency",
        severity: "Medium",
        roamStatus: "Owned",
        owner: "Engineering Manager",
        mitigation: `Lock contract stubs in Sprint ${Math.max(1, feat.sprint - 1)} and verify handoff dates at weekly Scrum-of-Scrums.`,
        targetSprint: `Sprint ${feat.sprint}`,
      });
    }
  }

  const hasCritical = bottlenecks.some((b) => b.status === "critical") || ipSprintViolations.length > 0;
  const healthStatus                            = hasCritical
    ? "RED"
    : bottlenecks.length > 0
      ? "AMBER"
      : "GREEN";

  // Build copy-ready Executive PI Objectives & Stakeholder Alignment Brief
  const topCommitted = rankedBacklog.slice(0, 6);
  const briefLines           = [
    `# Executive PI Objectives & Stakeholder Alignment Brief`,
    "",
    `- **Overall Capacity Health:** \`${healthStatus}\` (${totalHeadcount}-person cross-discipline team: ${roster.map((r) => `${r.discipline} ${r.headcount}`).join(" · ")})`,
    `- **Bottleneck Alerts (>85%):** ${bottlenecks.length} discipline-sprint alert(s) | **IP Sprint Feature Violations:** ${ipSprintViolations.length}`,
    "",
    `## Top WSJF-Ranked PI Objectives`,
    "",
    `| Rank | ID | Objective | WSJF | Sprint | Load (Dev/QA/Infra/Sec) |`,
    `|---|---|---|---|---|---|`,
    ...topCommitted.map(
      (f, idx) =>
        `| ${idx + 1} | \`${f.id}\` | ${f.title} | **${f.wsjfScore}** | S${f.sprint} | ${f.points.Dev}/${f.points.QA}/${f.points.Infra}/${f.points.Sec} |`,
    ),
    "",
    `## Cross-Discipline Sprint Utilization Matrix`,
    "",
    `| Discipline | Net Cap/Sprint | S1 | S2 | S3 | S4 | S5 | IP (S6) |`,
    `|---|---|---|---|---|---|---|---|`,
    ...DISCIPLINES.map((d) => {
      const cap = rosterMap.get(d)?.netSprintCapacity ?? 0;
      const cells = [1, 2, 3, 4, 5, 6].map((s) => {
        const c = sprintMatrix.find((x) => x.sprint === s && x.discipline === d);
        if (!c) return "0%";
        return c.status === "critical" || c.status === "overloaded"
          ? `**${c.utilizationPct}% (!)**`
          : `${c.utilizationPct}%`;
      });
      return `| ${d} | ${cap} pts | ${cells.join(" | ")} |`;
    }),
    "",
    `## ROAM Risk Summary (${roamBoard.length} Items)`,
    "",
    ...roamBoard
      .slice(0, 8)
      .map(
        (r) =>
          `- **${r.id} [${r.roamStatus} | ${r.severity}]** (${r.owner}, ${r.targetSprint}): ${r.statement} — *Action:* ${r.mitigation}`,
      ),
  ];

  return {
    roster,
    rankedBacklog,
    sprintMatrix,
    bottlenecks,
    ipSprintViolations,
    roamBoard,
    executiveBriefMarkdown: briefLines.join("\n"),
    totalHeadcount,
    healthStatus,
  };
}
