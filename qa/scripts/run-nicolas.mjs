import { spawnSync } from "child_process";
import path from "path";
import { fileURLToPath } from "url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const qaDir = path.resolve(__dirname, "..");

function run(label, command, args) {
  console.log(`\n=== ${label} ===\n`);
  const r = spawnSync(command, args, {
    cwd: qaDir,
    stdio: "inherit",
    shell: process.platform === "win32",
  });
  if (r.status !== 0) {
    console.error(`\nFalló: ${label} (código ${r.status})`);
    process.exit(r.status ?? 1);
  }
}

async function checkApi() {
  const url = process.env.API_URL || "http://localhost:4445";
  try {
    const res = await fetch(`${url}/docs`);
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    console.log(`API OK: ${url}`);
  } catch (e) {
    console.error(`Levanta Docker antes de correr (API ${url}): ${e.message}`);
    process.exit(1);
  }
}

await checkApi();
run("ET-03 script API", "node", ["scripts/run-et03-api.mjs"]);
run("Cucumber API", "npx", ["cucumber-js", "--profile", "api", "--tags", "@api"]);
run("Cucumber UI Selenium", "npx", ["cucumber-js", "--profile", "ui", "--tags", "@ui"]);
run("Manifiesto ET-04", "node", ["scripts/post-run-et04-manifest.mjs"]);
console.log("\nCorrida Nicolás completada.\n");