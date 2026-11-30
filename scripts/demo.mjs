import { spawnSync } from "node:child_process";
import { existsSync } from "node:fs";
import { join } from "node:path";

const vitest = join("node_modules", "vitest", "vitest.mjs");

if (!existsSync(vitest)) {
  console.error("vitest não encontrado. Rode `npm ci` antes de `npm run demo`.");
  process.exit(1);
}

const result = spawnSync(
  process.execPath,
  [vitest, "run", "src/lib/__tests__/demo-transcript.test.ts"],
  { stdio: "inherit", env: { ...process.env, SUPFY_PRINT_DEMO: "1" } },
);

process.exit(result.status ?? 1);
