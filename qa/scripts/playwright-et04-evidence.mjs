import { chromium } from "playwright";
import fs from "fs";
import path from "path";
import { fileURLToPath } from "url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const outDir = path.resolve(__dirname, "../../Evidencias/ET-04");
const baseUrl = process.env.BASE_URL || "http://localhost:3334";
fs.mkdirSync(outDir, { recursive: true });

const browser = await chromium.launch({ headless: true });
const page = await browser.newPage({ viewport: { width: 1440, height: 900 } });
const consoleDump = [];
page.on("console", (m) => consoleDump.push(`[${m.type()}] ${m.text()}`));

async function login(user, pass) {
  await page.goto(`${baseUrl}/login`, { waitUntil: "networkidle" });
  await page.getByTestId("input-nombre-usuario").fill(user);
  await page.getByTestId("input-password").fill(pass);
  await page.getByTestId("button-login").click();
  await page.waitForTimeout(1500);
}

async function shot(name) {
  await page.screenshot({ path: path.join(outDir, `${name}.png`), fullPage: true });
}

const started = Date.now();
let pasos = 0;
let ok = 0;

async function step(name, fn) {
  pasos++;
  try {
    await fn();
    ok++;
    console.log(`OK ${name}`);
  } catch (e) {
    console.error(`FAIL ${name}: ${e.message}`);
    await shot(`FAIL_${name}`);
  }
}

await step("paciente_resultados", async () => {
  await login("paciente", "paciente");
  await page.goto(`${baseUrl}/mis-resultados`, { waitUntil: "networkidle" });
  await shot("01_paciente_mis_resultados");
});

await step("medico_pacientes_examenes", async () => {
  await page.evaluate(() => localStorage.clear());
  await login("medico", "medico");
  await page.goto(`${baseUrl}/pacientes`, { waitUntil: "networkidle" });
  await shot("02_medico_pacientes");
  await page.goto(`${baseUrl}/examenes`, { waitUntil: "networkidle" });
  await shot("03_medico_examenes");
});

await step("admin_usuarios_auditoria", async () => {
  await page.evaluate(() => localStorage.clear());
  await login("admin", "admin");
  await page.goto(`${baseUrl}/usuarios`, { waitUntil: "networkidle" });
  await shot("04_admin_usuarios");
  await page.goto(`${baseUrl}/auditoria`, { waitUntil: "networkidle" });
  await shot("05_admin_auditoria");
});

await step("paciente_negativo_admin", async () => {
  await page.evaluate(() => localStorage.clear());
  await login("paciente", "paciente");
  await page.goto(`${baseUrl}/usuarios`, { waitUntil: "networkidle" });
  await shot("06_paciente_ruta_usuarios");
});

await step("logout_sin_revocacion", async () => {
  await page.evaluate(() => localStorage.clear());
  await login("admin", "admin");
  const token = await page.evaluate(() => localStorage.getItem("token"));
  await page.evaluate(() => {
    localStorage.removeItem("token");
    localStorage.removeItem("user");
  });
  await page.goto(`${baseUrl}/login`, { waitUntil: "networkidle" });
  await shot("07_despues_logout_cliente");
  const apiUrl = process.env.API_URL || "http://localhost:4445";
  const res = await fetch(`${apiUrl}/auditoria`, {
    headers: { Authorization: `Bearer ${token}` },
  });
  fs.writeFileSync(
    path.join(outDir, "07_token_post_logout.txt"),
    `Tras limpiar storage (logout cliente), GET /auditoria con JWT previo → HTTP ${res.status}\n(H2: sin revocación server-side)\n`,
    "utf8"
  );
});

const durationSec = ((Date.now() - started) / 1000).toFixed(1);
const report = [
  `# Reporte evidencias ET-04 (Playwright complementario a Selenium/Cucumber)`,
  ``,
  `Fecha: ${new Date().toISOString()}`,
  `Pasos: ${ok}/${pasos} verdes`,
  `Duración: ${durationSec}s`,
  `Capturas en este directorio.`,
  ``,
].join("\n");
fs.writeFileSync(path.join(outDir, "reporte_playwright.md"), report, "utf8");
fs.writeFileSync(path.join(outDir, "consola_browser.txt"), consoleDump.join("\n"), "utf8");
await browser.close();
console.log(report);
