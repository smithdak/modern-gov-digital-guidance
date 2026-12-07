#!/usr/bin/env node
import { runCli } from "./lib/cli/main.mjs";

runCli(process.argv.slice(2))
  .then((code) => {
    process.exitCode = code;
  })
  .catch((err) => {
    process.stderr.write(`Fatal CLI error: ${err instanceof Error ? err.message : String(err)}\n`);
    process.exitCode = 1;
  });
