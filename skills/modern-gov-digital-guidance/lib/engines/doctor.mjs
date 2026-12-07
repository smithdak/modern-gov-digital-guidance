import fs from "node:fs";
import path from "node:path";
                                                                 
import {
  analyzeWorkspaceFiles,
  DOCTOR_MAX_CONTENT_READ_BYTES,
  formatDoctorReport,
  shouldReadDoctorContent,
} from "./doctor-core.mjs";

export {
  analyzeWorkspaceFiles,
  DOCTOR_MAX_CONTENT_READ_BYTES,
  formatDoctorReport,
  shouldReadDoctorContent,
};

function collectWorkspaceFiles(rootDir        , maxFiles         = 400)           {
  const results           = [];
  const skip = new Set(["node_modules", ".git", ".tmp", "coverage"]);
  const resolved = path.resolve(rootDir);

  try {
    if (fs.statSync(resolved).isFile()) {
      return [resolved];
    }
  } catch {
    return results;
  }

  function walk(dir        )       {
    if (results.length >= maxFiles) return;
    let entries             ;
    try {
      entries = fs.readdirSync(dir, { withFileTypes: true });
    } catch {
      return;
    }
    entries.sort((a, b) => a.name.localeCompare(b.name));
    for (const entry of entries) {
      if (results.length >= maxFiles) return;
      if (entry.isDirectory() && skip.has(entry.name)) continue;
      const full = path.join(dir, entry.name);
      if (entry.isDirectory()) walk(full);
      else if (entry.isFile()) results.push(full);
    }
  }
  walk(resolved);
  return results;
}

export function collectDoctorFileInputs(
  workspaceDir        ,
  maxFiles         = 400,
)                    {
  const resolved = path.resolve(workspaceDir);
  const files = collectWorkspaceFiles(resolved, maxFiles);
  const inputs                    = [];

  for (const full of files) {
    const rel =
      full === resolved
        ? path.basename(full)
        : path.relative(resolved, full).replace(/\\/g, "/");
    if (shouldReadDoctorContent(rel)) {
      try {
        const stat = fs.statSync(full);
        if (stat.size <= DOCTOR_MAX_CONTENT_READ_BYTES) {
          inputs.push({ path: rel, content: fs.readFileSync(full, "utf8") });
          continue;
        }
      } catch {
        // ignore read error and fall back to path-only entry
      }
    }
    inputs.push({ path: rel });
  }

  return inputs;
}

export function runWorkspaceDoctor(workspaceDir        )               {
  const inputs = collectDoctorFileInputs(workspaceDir);
  return analyzeWorkspaceFiles(workspaceDir, inputs);
}
