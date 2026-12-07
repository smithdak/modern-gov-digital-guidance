import fs from "node:fs";
import path from "node:path";
                                                              

const VALID_PROFILES                               = new Set([
  "high-surge-regulated-portal",
  "sitecore-modernization",
  "state-agency-portal",
  "govramp-cloud-service",
]);

export const DEFAULT_MGD_CONFIG            = {
  deliveryProfile: "high-surge-regulated-portal",
  telemetry: false,
  targetStandards: [
    "NIST-CSF-2.0",
    "NIST-800-53-R5",
    "GovRAMP",
    "WLA-SCS-2024",
    "ADA-Title-II-2027",
    "WCAG-2.2-AA",
  ],
  teamSize: 10,
  ignorePaths: ["node_modules/**", ".git/**", "dist/**", "build/**"],
};

export function findMgdConfigPath(startDir        )                {
  let current = path.resolve(startDir);
  for (let depth = 0; depth < 12; depth += 1) {
    const candidate = path.join(current, ".mgdrc");
    if (fs.existsSync(candidate) && fs.statSync(candidate).isFile()) {
      return candidate;
    }
    const parent = path.dirname(current);
    if (parent === current) break;
    current = parent;
  }
  return null;
}

export function loadMgdConfig(
  startDir         = process.cwd(),
  cliFlags                                            = {},
)            {
  const configPath = findMgdConfigPath(startDir);
  let parsed                          = {};
  if (configPath) {
    try {
      const raw = fs.readFileSync(configPath, "utf8");
      const json = JSON.parse(raw)           ;
      if (json && typeof json === "object" && !Array.isArray(json)) {
        parsed = json                           ;
      }
    } catch {
      parsed = {};
    }
  }

  const rawProfile =
    typeof cliFlags.profile === "string"
      ? cliFlags.profile
      : typeof parsed.deliveryProfile === "string"
        ? parsed.deliveryProfile
        : DEFAULT_MGD_CONFIG.deliveryProfile;

  const deliveryProfile                  = VALID_PROFILES.has(
    rawProfile                   ,
  )
    ? (rawProfile                   )
    : DEFAULT_MGD_CONFIG.deliveryProfile;

  const envTelemetryOff =
    process.env.DISABLE_TELEMETRY === "1" ||
    process.env.DISABLE_TELEMETRY === "true";

  // Hard architectural invariant: offline-first, telemetry strictly false.
  const telemetry =
    envTelemetryOff || cliFlags.telemetry === false || parsed.telemetry === false
      ? false
      : false;

  const targetStandards = Array.isArray(parsed.targetStandards)
    ? parsed.targetStandards.filter((s)              => typeof s === "string")
    : [...DEFAULT_MGD_CONFIG.targetStandards];

  const teamSize =
    typeof parsed.teamSize === "number" &&
    Number.isFinite(parsed.teamSize) &&
    parsed.teamSize > 0
      ? Math.round(parsed.teamSize)
      : DEFAULT_MGD_CONFIG.teamSize;

  const ignorePaths = Array.isArray(parsed.ignorePaths)
    ? parsed.ignorePaths.filter((s)              => typeof s === "string")
    : [...DEFAULT_MGD_CONFIG.ignorePaths];

  return {
    deliveryProfile,
    telemetry,
    targetStandards,
    teamSize,
    ignorePaths,
    ...(configPath ? { configPath } : {}),
  };
}

export function formatDeliveryProfileBanner(config           )         {
  const standards = config.targetStandards.join(" · ");
  const sourceLabel = config.configPath
    ? path.basename(config.configPath)
    : "default-policy";
  return [
    `[MGD Policy Banner | profile=${config.deliveryProfile} | team=${config.teamSize} | telemetry=off | source=${sourceLabel}]`,
    `[Active Standards: ${standards}]`,
    `[Scope Guard: Zero proprietary leakage · Zero ATO/freeze bypass · Zero attestation fabrication · Zero unredacted citizen PII]`,
  ].join("\n");
}
