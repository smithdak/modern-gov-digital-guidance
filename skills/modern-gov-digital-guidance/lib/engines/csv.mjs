                            
                    
                                      
 

export function parseCsvText(rawInput        )            {
  const input = rawInput.replace(/^\uFEFF/, "").trim();
  if (!input) return { headers: [], rows: [] };

  const records             = [];
  let row           = [];
  let field = "";
  let inQuotes = false;

  for (let i = 0; i < input.length; i += 1) {
    const ch = input[i] ?? "";
    const next = input[i + 1] ?? "";

    if (inQuotes) {
      if (ch === "\"" && next === "\"") {
        field += "\"";
        i += 1;
      } else if (ch === "\"") {
        inQuotes = false;
      } else {
        field += ch;
      }
    } else if (ch === "\"") {
      inQuotes = true;
    } else if (ch === ",") {
      row.push(field.trim());
      field = "";
    } else if (ch === "\r" && next === "\n") {
      row.push(field.trim());
      records.push(row);
      row = [];
      field = "";
      i += 1;
    } else if (ch === "\n" || ch === "\r") {
      row.push(field.trim());
      records.push(row);
      row = [];
      field = "";
    } else {
      field += ch;
    }
  }
  row.push(field.trim());
  if (row.some((cell) => cell.length > 0)) {
    records.push(row);
  }

  if (records.length === 0) return { headers: [], rows: [] };
  const headers = (records[0] ?? []).map((h) =>
    h.toLowerCase().replace(/[^a-z0-9_]+/g, "_").replace(/^_|_$/g, ""),
  );

  const rows                                = [];
  for (let r = 1; r < records.length; r += 1) {
    const cells = records[r] ?? [];
    if (cells.every((c) => c.length === 0)) continue;
    const obj                         = {};
    for (let c = 0; c < headers.length; c += 1) {
      const key = headers[c];
      if (key) obj[key] = cells[c] ?? "";
    }
    rows.push(obj);
  }

  return { headers, rows };
}

export function parseCsvNumber(val                    , fallback         = 0)         {
  if (!val) return fallback;
  const cleaned = val.replace(/[%,$\s]/g, "");
  const n = Number(cleaned);
  return Number.isFinite(n) ? n : fallback;
}

export function parseCsvBoolean(val                    )          {
  const norm = (val ?? "").trim().toLowerCase();
  return norm === "true" || norm === "yes" || norm === "1" || norm === "y";
}
