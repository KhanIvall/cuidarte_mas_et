import webdriver from "selenium-webdriver";
import chrome from "selenium-webdriver/chrome.js";
import logging from "selenium-webdriver/lib/logging.js";
import fs from "fs";
import path from "path";
import { fileURLToPath } from "url";

const { Builder, By, until } = webdriver;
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
const consoleLines = [];

async function loginApi(user, pass) {
  const res = await fetch(apiUrl + "/autenticacion/login", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ nombre_usuario: user, password: pass }),
  });
  const json = await res.json();
  return { status: res.status, token: json.token };
}

// Captura de página completa con el protocolo de Chrome (equivale a fullPage).
async function shotFull(driver, file) {
  const m = await driver.sendAndGetDevToolsCommand("Page.getLayoutMetrics", {});
  const size = m.cssContentSize || m.contentSize;
  const { data } = await driver.sendAndGetDevToolsCommand("Page.captureScreenshot", {
    format: "png",
    captureBeyondViewport: true,
    clip: { x: 0, y: 0, width: Math.ceil(size.width), height: Math.ceil(size.height), scale: 1 },
  });
  fs.writeFileSync(file, data, "base64");
}

async function collectConsole(driver) {
  try {
    const entries = await driver.manage().logs().get(logging.Type.BROWSER);
    for (const e of entries) consoleLines.push("[" + e.level.name.toLowerCase() + "] " + e.message);
  } catch {
    /* sin logs */
  }
}

const options = new chrome.Options();
options.addArguments("--headless=new", "--window-size=1440,900", "--disable-gpu", "--no-sandbox", "--disable-dev-shm-usage");
const prefs = new logging.Preferences();
prefs.setLevel(logging.Type.BROWSER, logging.Level.ALL);
options.setLoggingPrefs(prefs);
// Un navegador nuevo por rol, como en los escenarios de Cucumber.
for (const r of roles) {
  const driver = await new Builder().forBrowser("chrome").setChromeOptions(options).build();
  try {
    const api = await loginApi(r.user, r.pass);
    log.push("API login " + r.rol + ": HTTP " + api.status + " token=" + (api.token ? "sí" : "no"));
    await driver.get(baseUrl + "/login");
    const u = await driver.wait(until.elementLocated(By.css("[data-testid='input-nombre-usuario']")), 20000);
    const userInput = (await u.getTagName()) === "input" ? u : await u.findElement(By.css("input"));
    await userInput.clear();
    await userInput.sendKeys(r.user);
    const pw = await driver.findElement(By.css("[data-testid='input-password']"));
    const passInput = (await pw.getTagName()) === "input" ? pw : await pw.findElement(By.css("input"));
    await passInput.clear();
    await passInput.sendKeys(r.pass);
    await driver.findElement(By.css("[data-testid='button-login']")).click();
    await driver.wait(async () => {
      const url = await driver.getCurrentUrl();
      return url.includes("/home") || url.endsWith("/");
    }, 20000);
    await driver.sleep(800);
    await shotFull(driver, path.join(outDir, "01_login_" + r.rol + ".png"));
    for (const ruta of r.rutas) {
      await driver.get(baseUrl + ruta);
      await driver.sleep(1500);
      const safe = ruta.replace(/\//g, "_");
      await shotFull(driver, path.join(outDir, "02_" + r.rol + safe + ".png"));
    }
    await collectConsole(driver);
  } finally {
    await driver.quit();
  }
}

fs.writeFileSync(path.join(outDir, "humo_consola.txt"), consoleLines.join("\n"), "utf8");
fs.writeFileSync(path.join(outDir, "humo_api.txt"), log.join("\n"), "utf8");
fs.writeFileSync(
  path.join(outDir, "README.txt"),
  "ET-00 humo " + new Date().toISOString() + "\nFrontend " + baseUrl + "\nAPI " + apiUrl +
    "\nCapturas Selenium por rol (login + pantallas).\nClaves de laboratorio no se incluyen en este archivo.\n",
  "utf8"
);
console.log("ET-00 evidencias en " + outDir);
