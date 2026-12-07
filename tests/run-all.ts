import { spawnSync } from "node:child_process";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const TESTS_DIR = path.dirname(fileURLToPath(import.meta.url));
const testFiles = fs
  .readdirSync(TESTS_DIR)
  .filter((f) => f.endsWith(".test.ts"))
  .sort((a, b) => a.localeCompare(b))
  .map((f) => path.join(TESTS_DIR, f));

const res = spawnSync(process.execPath, ["--test", ...testFiles], {
  stdio: "inherit",
});
process.exitCode = res.status ?? 1;
