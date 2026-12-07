import fs from "node:fs";
import os from "node:os";
import path from "node:path";

export const SKILL_PACK_IDS = [
  "modern-gov-digital-guidance",
  "gov-eng-leadership-and-pi-planning",
  "gov-sitecore-and-app-engineering",
  "gov-qa-accessibility-and-release",
  "gov-cloud-infra-and-sre",
  "gov-appsec-wla-and-nist-compliance",
]         ;

export const AGENT_TARGET_DIRS                         = {
  claude: path.join(".claude", "skills"),
  cursor: path.join(".cursor", "skills"),
  copilot: path.join(".github", "skills"),
  gemini: path.join(".gemini", "skills"),
  codex: path.join(".codex", "skills"),
  kimi: path.join(".kimi", "skills"),
  grok: path.join(".grok", "skills"),
  pi: path.join(".pi", "skills"),
  agents: path.join(".agents", "skills"),
};

function copyDirectoryRecursive(src        , dest        )         {
  fs.mkdirSync(dest, { recursive: true });
  let filesCopied = 0;
  const entries = fs.readdirSync(src, { withFileTypes: true });
  for (const entry of entries) {
    const srcPath = path.join(src, entry.name);
    const destPath = path.join(dest, entry.name);
    if (entry.isDirectory()) {
      filesCopied += copyDirectoryRecursive(srcPath, destPath);
    } else if (entry.isFile()) {
      fs.copyFileSync(srcPath, destPath);
      filesCopied += 1;
    }
  }
  return filesCopied;
}

                                
                   
                            
                         
                      
                  
 

export function installAgentSkills(options   
                     
                
               
                   
                   
 )                {
  const baseDir = options.baseDir
    ? path.resolve(options.baseDir)
    : os.homedir();
  const aliasMap                         = {
    vscode: "copilot",
    "vs-code": "copilot",
    "github-copilot": "copilot",
  };
  const targetAgents =
    options.agent === "all"
      ? Object.keys(AGENT_TARGET_DIRS)
      : [
          ...new Set(
            options.agent
              .split(",")
              .map((a) => {
                const norm = a.trim().toLowerCase();
                return aliasMap[norm] ?? norm;
              })
              .filter((a) => a in AGENT_TARGET_DIRS),
          ),
        ];

  const selectedSkills = options.all
    ? [...SKILL_PACK_IDS]
    : [SKILL_PACK_IDS[0]];

  const destinations           = [];
  let filesCopied = 0;

  for (const agentKey of targetAgents) {
    const relDir = AGENT_TARGET_DIRS[agentKey];
    if (!relDir) continue;
    for (const skillId of selectedSkills) {
      const srcDir = path.join(options.skillsRoot, skillId);
      if (!fs.existsSync(srcDir)) continue;
      const destDir = path.join(baseDir, relDir, skillId);
      destinations.push(destDir);
      if (!options.dryRun) {
        filesCopied += copyDirectoryRecursive(srcDir, destDir);
      }
    }
  }

  return {
    agents: targetAgents,
    skillsInstalled: selectedSkills,
    destinations,
    filesCopied,
    dryRun: Boolean(options.dryRun),
  };
}
