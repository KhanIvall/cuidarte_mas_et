import { spawnSync } from "child_process";
import fs from "fs";
import path from "path";
import { fileURLToPath } from "url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const outDir = path.resolve(__dirname, "../../Evidencias/ET-05");
const apiUrl = process.env.API_URL || "http://localhost:4445";
fs.mkdirSync(outDir, { recursive: true });

const sqlmap =
  process.env.SQLMAP_BIN ||
  "C:\\Users\\Administrador\\AppData\\Local\\Python\\pythoncore-3.14-64\\Scripts\\sqlmap.exe";

function run(label, args) {
  const logFile = path.join(outDir, `${label}.txt`);
  console.log(`SQLMap ${label}...`);
  const r = spawnSync(sqlmap, args, {
    encoding: "utf8",
    maxBuffer: 20 * 1024 * 1024,
    timeout: 180000,
  });
  const out = `${r.stdout || ""}\n${r.stderr || ""}\nexit=${r.status}`;
  fs.writeFileSync(logFile, out, "utf8");
  return out;
}

// Login JSON body — batch, level/risk bajos, solo localhost
const loginOut = run("sqlmap_login", [
  "-u",
  `${apiUrl}/autenticacion/login`,
  "--data",
  '{"nombre_usuario":"*","password":"test"}',
  "--header",
  "Content-Type: application/json",
  "--batch",
  "--level=1",
  "--risk=1",
  "--technique=B",
  "--timeout=10",
  "--retries=1",
  "--answers",
  "crack=N,dict=N",
]);

const searchOut = run("sqlmap_busqueda_rut", [
  "-u",
  `${apiUrl}/pacientes/buscar/rut/11111111-1*`,
  "--header",
  "Authorization: Bearer PLACEHOLDER",
  "--batch",
  "--level=1",
  "--risk=1",
  "--technique=B",
  "--timeout=10",
  "--retries=1",
]);

// Obtener token real para búsqueda autenticada
const loginRes = await fetch(`${apiUrl}/autenticacion/login`, {
  method: "POST",
  headers: { "Content-Type": "application/json" },
  body: JSON.stringify({ nombre_usuario: "medico", password: "medico" }),
});
const { token } = await loginRes.json();
const searchAuthOut = run("sqlmap_busqueda_rut_auth", [
  "-u",
  `${apiUrl}/pacientes/buscar/rut/11111111-1*`,
  "--header",
  `Authorization: Bearer ${token}`,
  "--batch",
  "--level=1",
  "--risk=1",
  "--technique=B",
  "--timeout=10",
  "--retries=1",
]);

function conclude(text) {
  const lower = text.toLowerCase();
  if (lower.includes("is vulnerable") || lower.includes("injectable")) {
    return "explotable";
  }
  if (
    lower.includes("does not seem to be injectable") ||
    lower.includes("all tested parameters do not appear to be injectable")
  ) {
    return "no explotable";
  }
  return "no concluyente";
}

const cLogin = conclude(loginOut);
const cSearch = conclude(searchOut + searchAuthOut);

const conclusion = [
  `# ET-05 SQLMap — conclusión`,
  ``,
  `Fecha: ${new Date().toISOString()}`,
  `Objetivo: solo localhost ${apiUrl}`,
  ``,
  `| Objetivo | Conclusión | Requisito |`,
  `|----------|------------|-----------|`,
  `| POST /autenticacion/login (JSON) | ${cLogin} | NFR-SEG-5 |`,
  `| GET /pacientes/buscar/rut/:rut | ${cSearch} | NFR-SEG-5 |`,
  ``,
  `Frase: inyección SQL en login = **${cLogin}**; en búsqueda RUT = **${cSearch}** (NFR-SEG-5).`,
  ``,
  `Salidas crudas: sqlmap_login.txt, sqlmap_busqueda_rut.txt, sqlmap_busqueda_rut_auth.txt`,
  ``,
].join("\n");

fs.writeFileSync(path.join(outDir, "conclusion.md"), conclusion, "utf8");
console.log(conclusion);
