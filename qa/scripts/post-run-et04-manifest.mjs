import fs from "fs";
import path from "path";
import { execSync } from "child_process";
import { fileURLToPath } from "url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const root = path.resolve(__dirname, "../..");
const et04 = path.join(root, "Evidencias/ET-04");
const reportsDir = path.join(root, "qa/reports");

const CANONICAL_MAP = [
  ["paciente_mis_resultados.png", "01_paciente_mis_resultados.png"],
  ["medico_pacientes.png", "02_medico_pacientes.png"],
  ["medico_examenes.png", "03_medico_examenes.png"],
  ["admin_usuarios.png", "04_admin_usuarios.png"],
  ["admin_auditoria.png", "05_admin_auditoria.png"],
  ["paciente_bloqueado_usuarios.png", "06_paciente_ruta_usuarios.png"],
  ["logout_sin_revocacion.png", "07_despues_logout_cliente.png"],
  ["medico_alta_paciente.png", "08_medico_alta_paciente.png"],
  ["medico_edicion_paciente.png", "09_medico_edicion_paciente.png"],
  ["medico_alta_examen.png", "10_medico_alta_examen.png"],
  ["medico_edicion_examen.png", "11_medico_edicion_examen.png"],
  ["admin_edicion_paciente.png", "12_admin_edicion_paciente.png"],
  ["paciente_sin_alta_api.png", "13_paciente_pantalla_pacientes.png"],
];

function loadReport(name) {
  const p = path.join(reportsDir, name);
  if (!fs.existsSync(p)) return null;
  return JSON.parse(fs.readFileSync(p, "utf8"));
}

function countScenarios(report) {
  if (!report) return { total: 0, passed: 0 };
  let total = 0;
  let passed = 0;
  for (const feat of report) {
    for (const el of feat.elements || []) {
      if (el.type !== "scenario") continue;
      total++;
      const steps = el.steps || [];
      const ok = steps.every((s) => !s.result || s.result.status === "passed");
      if (ok) passed++;
    }
  }
  return { total, passed };
}

let gitSha = "local";
try {
  gitSha = execSync("git rev-parse --short HEAD", { cwd: root, encoding: "utf8" }).trim();
} catch {
  /* ignore */
}

// Renombra (no copia) la captura de Selenium a su nombre canónico: en Evidencias/ET-04 solo quedan los numerados.
const renamed = new Set();
for (const [src, dest] of CANONICAL_MAP) {
  const from = path.join(et04, src);
  const to = path.join(et04, dest);
  if (fs.existsSync(from)) {
    fs.renameSync(from, to);
    renamed.add(src);
  }
}

// Formularios en página completa: Selenium los guarda directo con su nombre final.
const FORMULARIOS = [
  "08a_medico_formulario_alta.png",
  "09a_medico_form_edicion.png",
  "10a_medico_form_nuevo_examen.png",
];
const inicioCorrida = Date.now() - 30 * 60 * 1000;
const formOk = (f) => {
  const p = path.join(et04, f);
  return fs.existsSync(p) && fs.statSync(p).mtimeMs >= inicioCorrida;
};

const ui = countScenarios(loadReport("cucumber-report-ui.json"));
const api = countScenarios(loadReport("cucumber-report-api.json"));
const pngPresent = CANONICAL_MAP.filter(([src]) => renamed.has(src));

const lines = [
  "# Corrida oficial ET-04 (Selenium + Cucumber)",
  "",
  `Fecha: ${new Date().toISOString()}`,
  `Commit: ${gitSha}`,
  `BASE_URL: ${process.env.BASE_URL || "http://localhost:3334"}`,
  `API_URL: ${process.env.API_URL || "http://localhost:4445"}`,
  "",
  "## Reportes Cucumber",
  "",
  "| Suite | Escenarios | Verdes | Archivo |",
  "|-------|------------|--------|---------|",
  `| UI (@ui) | ${ui.total} | ${ui.passed} | qa/reports/cucumber-report-ui.html |`,
  `| API (@api) | ${api.total} | ${api.passed} | qa/reports/cucumber-report-api.html |`,
  "",
  "## Capturas canónicas (Selenium)",
  "",
  `Presentes: ${pngPresent.length} / ${CANONICAL_MAP.length}`,
  "",
  "Cada captura de Selenium se guarda con su nombre de origen y luego se renombra al nombre canónico numerado; en esta carpeta solo quedan los numerados.",
  "",
  ...CANONICAL_MAP.map(([src, dest]) => {
    const ok = renamed.has(src);
    return `- ${ok ? "OK" : "FALTA"} \`${src}\` → \`${dest}\``;
  }),
  "",
  "## Formularios (Selenium, página completa)",
  "",
  ...FORMULARIOS.map((f) => `- ${formOk(f) ? "OK" : "FALTA"} \`${f}\``),
  "",
  "## ET-03 script",
  "",
  "Ver `Evidencias/ET-03/resultados_ET03.md` (incluye ET03-06a/b/c RF-2.7 y RF-2.8).",
  "",
];

fs.writeFileSync(path.join(et04, "CORRIDA_OFICIAL.md"), lines.join("\n"), "utf8");
console.log(`Manifiesto: ${path.join(et04, "CORRIDA_OFICIAL.md")}`);
console.log(`UI ${ui.passed}/${ui.total} · API ${api.passed}/${api.total} · PNG ${pngPresent.length}/${CANONICAL_MAP.length}`);