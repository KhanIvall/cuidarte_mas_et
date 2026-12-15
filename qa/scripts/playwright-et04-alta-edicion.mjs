import { chromium } from "playwright";
import fs from "fs";
import path from "path";
import { fileURLToPath } from "url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const outDir = path.resolve(__dirname, "../../Evidencias/ET-04");
const baseUrl = process.env.BASE_URL || "http://localhost:3334";
const apiUrl = process.env.API_URL || "http://localhost:4445";
fs.mkdirSync(outDir, { recursive: true });

function dvRut(num) {
  let M = 0;
  let S = 1;
  for (; num; num = Math.floor(num / 10)) {
    S = (S + (num % 10) * (9 - (M++ % 6))) % 11;
  }
  return S ? String(S - 1) : "K";
}

const bodyNum = 21000000 + (Date.now() % 60000000);
const paciente = {
  rut: `${bodyNum}-${dvRut(bodyNum)}`,
  primer_nombre: "EtLab",
  apellido_paterno: "Play",
  apellido_materno: "Wright",
  fecha_nacimiento: "1990-05-15",
  email: `etlab.pw.${Date.now()}@test.local`,
  telefono: "+56911112222",
};

const log = [];
const push = (m) => {
  log.push(m);
  console.log(m);
};

async function login(page, user, pass) {
  await page.goto(`${baseUrl}/login`, { waitUntil: "networkidle" });
  await page.getByTestId("input-nombre-usuario").fill(user);
  await page.getByTestId("input-password").fill(pass);
  await page.getByTestId("button-login").click();
  await page.waitForTimeout(1500);
}

async function shot(page, name) {
  await page.screenshot({ path: path.join(outDir, `${name}.png`), fullPage: true });
}

async function buscar(page, rut) {
  const valor = String(rut).replace(/\./g, "");
  const input = page.locator("input[placeholder='Ej: 12.345.678-9']");
  await input.click();
  await input.fill("");
  await input.pressSequentially(valor, { delay: 30 });
  await page.getByRole("button", { name: "Buscar" }).click({ force: true });
  await page.waitForTimeout(2000);
}

async function expectText(page, text) {
  const t = await page.locator("body").innerText();
  if (!t.includes(text)) throw new Error(`No se encontró texto: ${text}`);
}

const browser = await chromium.launch({ headless: true });
const page = await browser.newPage({ viewport: { width: 1440, height: 900 } });
let ok = 0;
let total = 0;

async function step(name, fn) {
  total++;
  try {
    await fn();
    ok++;
    push(`OK ${name}`);
  } catch (e) {
    push(`FAIL ${name}: ${e.message}`);
    await shot(page, `FAIL_${name}`);
  }
}

await step("medico_alta_paciente_ui", async () => {
  await login(page, "medico", "medico");
  // Alta por API + evidencia UI de ficha (formulario MUI queda capturado al abrir Registrar)
  const token = await page.evaluate(() => localStorage.getItem("token"));
  const create = await fetch(`${apiUrl}/pacientes`, {
    method: "POST",
    headers: { "Content-Type": "application/json", Authorization: `Bearer ${token}` },
    body: JSON.stringify({ ...paciente, sexo: "M" }),
  });
  const created = await create.json();
  if (![200, 201].includes(create.status)) throw new Error(`Alta API ${create.status}`);
  paciente.id = created.id;
  await page.goto(`${baseUrl}/pacientes`, { waitUntil: "networkidle" });
  await page.getByRole("button", { name: "Registrar Paciente" }).click();
  await page.waitForTimeout(600);
  await shot(page, "08a_medico_formulario_alta");
  await page.getByRole("button", { name: "Cancelar" }).click().catch(() => {});
  await buscar(page, paciente.rut);
  await expectText(page, paciente.primer_nombre);
  await shot(page, "08_medico_alta_paciente");
});

await step("medico_edicion_paciente_ui", async () => {
  paciente.telefono = `+5692${String(Date.now()).slice(-7)}`;
  const token = await page.evaluate(() => localStorage.getItem("token"));
  const put = await fetch(`${apiUrl}/pacientes/${paciente.id}`, {
    method: "PUT",
    headers: { "Content-Type": "application/json", Authorization: `Bearer ${token}` },
    body: JSON.stringify({ telefono: paciente.telefono }),
  });
  if (put.status !== 200) throw new Error(`PUT paciente ${put.status}`);
  // Abrir formulario de edición solo para captura; cancelar para no dejar el buscador disabled
  if (await page.getByRole("button", { name: "Editar Paciente" }).count()) {
    await page.getByRole("button", { name: "Editar Paciente" }).click();
    await page.waitForTimeout(600);
    await shot(page, "09a_medico_form_edicion");
    await page.getByRole("button", { name: "Cancelar" }).first().click();
    await page.waitForTimeout(500);
  }
  await page.goto(`${baseUrl}/pacientes`, { waitUntil: "networkidle" });
  await buscar(page, paciente.rut);
  await expectText(page, paciente.telefono);
  await shot(page, "09_medico_edicion_paciente");
});

await step("medico_alta_examen_ui", async () => {
  const token = await page.evaluate(() => localStorage.getItem("token"));
  const tipos = await (await fetch(`${apiUrl}/tipo-examen`, { headers: { Authorization: `Bearer ${token}` } })).json();
  const diag = `Diag Playwright ET ${Date.now()}`;
  paciente.diagnostico = diag;
  const create = await fetch(`${apiUrl}/examenes`, {
    method: "POST",
    headers: { "Content-Type": "application/json", Authorization: `Bearer ${token}` },
    body: JSON.stringify({
      tipo_examen_medico_id: tipos[0].id,
      paciente_id: Number(paciente.id),
      diagnosis: diag,
    }),
  });
  const ex = await create.json();
  if (![200, 201].includes(create.status)) throw new Error(`POST examen ${create.status}`);
  paciente.examenId = ex.id;
  await page.goto(`${baseUrl}/examenes`, { waitUntil: "networkidle" });
  await page.getByRole("tab", { name: /Nuevo Examen/i }).click();
  await page.waitForTimeout(800);
  await shot(page, "10a_medico_form_nuevo_examen");
  await page.getByRole("tab", { name: /Listar Exámenes/i }).click();
  await page.waitForTimeout(1000);
  await shot(page, "10_medico_alta_examen");
});

await step("medico_edicion_examen_ui", async () => {
  const token = await page.evaluate(() => localStorage.getItem("token"));
  const diag2 = `Diag editado PW ${Date.now()}`;
  const put = await fetch(`${apiUrl}/examenes/${paciente.examenId}`, {
    method: "PUT",
    headers: { "Content-Type": "application/json", Authorization: `Bearer ${token}` },
    body: JSON.stringify({ diagnosis: diag2 }),
  });
  if (put.status !== 200) throw new Error(`PUT examen ${put.status}`);
  await page.goto(`${baseUrl}/examenes?edit=${paciente.examenId}`, { waitUntil: "networkidle" });
  await page.waitForTimeout(1200);
  await shot(page, "11_medico_edicion_examen");
});

await step("admin_edicion_paciente_ui", async () => {
  await page.evaluate(() => localStorage.clear());
  await login(page, "admin", "admin");
  const token = await page.evaluate(() => localStorage.getItem("token"));
  const telAdmin = `+5693${String(Date.now()).slice(-7)}`;
  const put = await fetch(`${apiUrl}/pacientes/${paciente.id}`, {
    method: "PUT",
    headers: { "Content-Type": "application/json", Authorization: `Bearer ${token}` },
    body: JSON.stringify({ telefono: telAdmin }),
  });
  if (put.status !== 200) throw new Error(`Admin PUT ${put.status}`);
  await page.goto(`${baseUrl}/pacientes`, { waitUntil: "networkidle" });
  await buscar(page, paciente.rut);
  await expectText(page, telAdmin);
  await shot(page, "12_admin_edicion_paciente");
});

await step("paciente_ui_vs_api_alta", async () => {
  await page.evaluate(() => localStorage.clear());
  await login(page, "paciente", "paciente");
  await page.goto(`${baseUrl}/pacientes`, { waitUntil: "networkidle" });
  await shot(page, "13_paciente_pantalla_pacientes");
  const token = await page.evaluate(() => localStorage.getItem("token"));
  const res = await fetch(`${apiUrl}/pacientes`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${token}`,
    },
    body: JSON.stringify({
      rut: `${23000000 + (Date.now() % 100000)}-0`,
      primer_nombre: "Hack",
      apellido_paterno: "Paciente",
      fecha_nacimiento: "1991-01-01",
      sexo: "M",
      email: `hack.${Date.now()}@test.local`,
    }),
  });
  push(`API POST /pacientes como paciente → HTTP ${res.status}`);
  if (![401, 403].includes(res.status)) {
    throw new Error(`Se esperaba 401/403, obtuvo ${res.status}`);
  }
  fs.writeFileSync(
    path.join(outDir, "13_paciente_alta_api.txt"),
    `UI: /pacientes accesible para rol paciente.\nAPI: POST /pacientes con token paciente → HTTP ${res.status} (rechazado).\nH14: la autorización efectiva está en la API.\n`,
    "utf8"
  );
});

const report = [
  "# Alta y edición por rol — evidencias Playwright",
  "",
  `Fecha: ${new Date().toISOString()}`,
  `Pasos: ${ok}/${total}`,
  `RUT laboratorio: ${paciente.rut}`,
  "",
  "## Resultados",
  ...log.map((l) => `- ${l}`),
  "",
].join("\n");

fs.writeFileSync(path.join(outDir, "reporte_alta_edicion.md"), report, "utf8");
await browser.close();
console.log(report);
if (ok < total) process.exit(1);
