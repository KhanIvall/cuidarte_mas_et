import { chromium } from "playwright";
import fs from "fs";
import path from "path";
import { fileURLToPath } from "url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const outDir = path.resolve(__dirname, "../../Evidencias/ET-00");
const baseUrl = process.env.BASE_URL || "http://localhost:3334";
const apiUrl = process.env.API_URL || "http://localhost:4445";

fs.mkdirSync(outDir, { recursive: true });

const roles = [
  { rol: "admin", user: "admin", pass: "admin", rutas: ["/pacientes", "/examenes"] },
  { rol: "medico", user: "medico", pass: "medico", rutas: ["/pacientes", "/examenes"] },
  { rol: "paciente", user: "paciente", pass: "paciente", rutas: ["/mis-resultados"] },
];

const log = [];

async function loginApi(user, pass) {
  const res = await fetch(`${apiUrl}/autenticacion/login`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ nombre_usuario: user, password: pass }),
  });
  const json = await res.json();
  return { status: res.status, token: json.token };
}

const browser = await chromium.launch({ headless: true });
const context = await browser.newContext({ viewport: { width: 1440, height: 900 } });
const page = await context.newPage();
const consoleLines = [];
page.on("console", (msg) => consoleLines.push(`[${msg.type()}] ${msg.text()}`));

for (const r of roles) {
  const api = await loginApi(r.user, r.pass);
  log.push(`API login ${r.rol}: HTTP ${api.status} token=${api.token ? "sí" : "no"}`);
  await page.goto(`${baseUrl}/login`, { waitUntil: "networkidle" });
  await page.getByTestId("input-nombre-usuario").fill(r.user);
  await page.getByTestId("input-password").fill(r.pass);
  await page.getByTestId("button-login").click();
  await page.waitForURL(/\/(home)?$/, { timeout: 20000 }).catch(() => {});
  await page.waitForTimeout(800);
  await page.screenshot({
    path: path.join(outDir, `01_login_${r.rol}.png`),
    fullPage: true,
  });
  for (const ruta of r.rutas) {
    await page.goto(`${baseUrl}${ruta}`, { waitUntil: "networkidle" });
    await page.waitForTimeout(600);
    const safe = ruta.replace(/\//g, "_");
    await page.screenshot({
      path: path.join(outDir, `02_${r.rol}${safe}.png`),
      fullPage: true,
    });
  }
  await context.clearCookies();
  await page.evaluate(() => localStorage.clear());
}

fs.writeFileSync(path.join(outDir, "humo_consola.txt"), consoleLines.join("\n"), "utf8");
fs.writeFileSync(path.join(outDir, "humo_api.txt"), log.join("\n"), "utf8");
fs.writeFileSync(
  path.join(outDir, "README.txt"),
  `ET-00 humo ${new Date().toISOString()}\nFrontend ${baseUrl}\nAPI ${apiUrl}\nCapturas Playwright por rol (login + pantallas).\nClaves de laboratorio no se incluyen en este archivo.\n`,
  "utf8"
);

await browser.close();
console.log(`ET-00 evidencias en ${outDir}`);
