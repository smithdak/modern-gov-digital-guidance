                                                                     
import { parseCsvBoolean, parseCsvText } from "./csv.mjs";

function normalizeStatus(raw                    )                             {
  const v = (raw ?? "").trim().toUpperCase();
  if (v === "PASS" || v === "PASSED" || v === "OK" || v === "GREEN") return "PASS";
  if (v === "WAIVED" || v === "WAIVE" || v === "CONDITIONAL") return "WAIVED";
  return "FAIL";
}

export function evaluateReleaseGateCsv(csvText        )                    {
  const parsed = parseCsvText(csvText);
  const rows                   = parsed.rows.map((r, idx) => ({
    gateId: r.gate_id || `RG-${String(idx + 1).padStart(2, "0")}`,
    discipline: r.discipline || "General",
    checkName: r.check_name || "Unnamed Release Check",
    status: normalizeStatus(r.status),
    blocking:
      r.blocking !== undefined && r.blocking !== ""
        ? parseCsvBoolean(r.blocking)
        : true,
    owner: r.owner || "Discipline Lead",
    evidence: r.evidence || "Pending",
    notes: r.notes || "",
  }));

  const blockingFailures                   = [];
  const nonBlockingItems                   = [];
  const byDiscipline                                                                     = {};

  let passedCount = 0;
  let failedCount = 0;
  let waivedCount = 0;

  for (const row of rows) {
    const bucket = byDiscipline[row.discipline] ?? {
      passed: 0,
      failed: 0,
      waived: 0,
    };
    if (row.status === "PASS") {
      passedCount += 1;
      bucket.passed += 1;
    } else if (row.status === "FAIL") {
      failedCount += 1;
      bucket.failed += 1;
      if (row.blocking) blockingFailures.push(row);
      else nonBlockingItems.push(row);
    } else {
      waivedCount += 1;
      bucket.waived += 1;
      if (row.blocking) {
        // A blocking gate marked WAIVED without passing triggers CONDITIONAL attention
        nonBlockingItems.push(row);
      } else {
        nonBlockingItems.push(row);
      }
    }
    byDiscipline[row.discipline] = bucket;
  }

  let verdict                                 = "GO";
  if (rows.length === 0 || blockingFailures.length > 0) {
    verdict = "NO-GO";
  } else if (failedCount > 0 || waivedCount > 0) {
    verdict = "CONDITIONAL";
  }

  const lines           = [
    `# Go/No-Go Production Release Gate Verdict: \`${verdict}\``,
    "",
    `- **Checks Evaluated:** ${rows.length} (PASS: ${passedCount} · FAIL: ${failedCount} · WAIVED: ${waivedCount})`,
    `- **Blocking Failures:** ${blockingFailures.length}`,
    "",
  ];

  if (blockingFailures.length > 0) {
    lines.push("## Blocking Items Preventing Production Cutover", "");
    lines.push("| Gate | Discipline | Owner | Check | Evidence / Notes |");
    lines.push("|---|---|---|---|---|");
    for (const bf of blockingFailures) {
      lines.push(
        `| \`${bf.gateId}\` | ${bf.discipline} | ${bf.owner} | ${bf.checkName} | ${bf.evidence}${bf.notes ? ` — ${bf.notes}` : ""} |`,
      );
    }
    lines.push("");
  }

  lines.push("## Discipline Breakdown", "");
  lines.push("| Discipline | Passed | Failed | Waived |");
  lines.push("|---|---|---|---|");
  for (const [disc, counts] of Object.entries(byDiscipline).sort(([a], [b]) =>
    a.localeCompare(b),
  )) {
    lines.push(`| ${disc} | ${counts.passed} | ${counts.failed} | ${counts.waived} |`);
  }

  return {
    verdict,
    totalChecks: rows.length,
    passedCount,
    failedCount,
    waivedCount,
    blockingFailures,
    nonBlockingItems,
    byDiscipline,
    markdownSummary: lines.join("\n"),
  };
}
