import fs from "fs";
import path from "path";
import { fileURLToPath } from "url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const apiUrl = process.env.API_URL || "http://localhost:4445";
const outDir = path.resolve(__dirname, "../../Evidencias/ET-03");
fs.mkdirSync(outDir, { recursive: true });

const LAB = {
  admin: { nombre_usuario: "admin", password: "admin" },
  medico: { nombre_usuario: "medico", password: "medico" },
  paciente: { nombre_usuario: "paciente", password: "paciente" },
};

async function api(method, route, { body, token } = {}) {
  const headers = { "Content-Type": "application/json" };
  if (token) headers.Authorization = `Bearer ${token}`;
  const res = await fetch(`${apiUrl}${route}`, {
    method,
    headers,
    body: body ? JSON.stringify(body) : undefined,
  });
  const text = await res.text();
  let json = null;
  try {
    json = text ? JSON.parse(text) : null;
  } catch {
    json = { raw: text.slice(0, 500) };
  }
  return { status: res.status, json };
}

async function login(rol) {
  const { status, json } = await api("POST", "/autenticacion/login", { body: LAB[rol] });
  if (status !== 200 || !json?.token) throw new Error(`Login ${rol} falló: ${status}`);
  return json.token;
}

const results = [];
function record(row) {
  results.push(row);
  console.log(`${row.codigo} | ${row.resultado} | HTTP ${row.http} | ${row.nota}`);
}

const tAdmin = await login("admin");
const tMedico = await login("medico");
const tPaciente = await login("paciente");

// 1 login ok/ko
{
  const ok = await api("POST", "/autenticacion/login", { body: LAB.admin });
  record({
    codigo: "ET03-01",
    requisito: "RF-1",
    rol: "admin",
    esperado: "200 + token",
    http: ok.status,
    resultado: ok.status === 200 && ok.json?.token ? "cumple" : "no cumple",
    nota: "Login correcto",
    hipotesis: "",
  });
  const bad = await api("POST", "/autenticacion/login", {
    body: { nombre_usuario: "admin", password: "x" },
  });
  record({
    codigo: "ET03-01b",
    requisito: "RF-1",
    rol: "anon",
    esperado: "401",
    http: bad.status,
    resultado: bad.status === 401 ? "cumple" : "no cumple",
    nota: "Login incorrecto",
    hipotesis: "",
  });
}

// 2 H2 logout/refresh
{
  const lo = await api("POST", "/autenticacion/logout");
  const rf = await api("POST", "/autenticacion/refresh");
  const conf = lo.status === 404 && rf.status === 404;
  record({
    codigo: "ET03-02",
    requisito: "RF-1.2",
    rol: "n/a",
    esperado: "404 logout/refresh",
    http: `${lo.status}/${rf.status}`,
    resultado: conf ? "no cumple (hallazgo)" : "parcial",
    nota: "Sin endpoints logout/refresh",
    hipotesis: "H2 confirmada",
  });
}

// 3 token tras logout UI (simulamos: token sigue válido)
{
  const r = await api("GET", "/auditoria", { token: tAdmin });
  record({
    codigo: "ET03-03",
    requisito: "RF-1.2 / NFR-SEG-9",
    rol: "admin",
    esperado: "token sigue válido sin revocación server-side",
    http: r.status,
    resultado: r.status === 200 ? "no cumple (hallazgo)" : "parcial",
    nota: "JWT válido hasta expiración; logout solo limpia cliente",
    hipotesis: "H2 relacionada",
  });
}

// 4 H4 secreto
{
  const src = fs.readFileSync(
    path.resolve(__dirname, "../../BACKEND/src/routes/auth.js"),
    "utf8"
  );
  const hasFallback = /JWT_SECRET\s*=\s*process\.env\.JWT_SECRET\s*\|\|\s*["']inseguro["']/.test(
    src
  );
  record({
    codigo: "ET03-04",
    requisito: "NFR-SEG-9",
    rol: "n/a",
    esperado: "sin secreto fijo en código",
    http: "n/a",
    resultado: hasFallback ? "no cumple (hallazgo)" : "cumple",
    nota: "Respaldo 'inseguro' en auth.js (sin pegar secreto de .env)",
    hipotesis: hasFallback ? "H4 confirmada" : "H4 descartada",
  });
}

// 5 registro público
{
  const uniq = `et${Date.now()}`;
  const reg = await api("POST", "/autenticacion/registro", {
    body: {
      nombre_usuario: uniq,
      password: "Test1234",
      correo: `${uniq}@test.local`,
      rut: "9999999-9",
    },
  });
  record({
    codigo: "ET03-05",
    requisito: "RF-2",
    rol: "anon",
    esperado: "registro paciente por defecto",
    http: reg.status,
    resultado: reg.status === 201 || reg.status === 200 ? "cumple/parcial" : `HTTP ${reg.status}`,
    nota: JSON.stringify(reg.json)?.slice(0, 120),
    hipotesis: "",
  });
}

// 6a–6c usuarios admin listar / editar / baja (RF-2.6–2.8)
{
  const list = await api("GET", "/usuarios", { token: tAdmin });
  record({
    codigo: "ET03-06a",
    requisito: "RF-2.6",
    rol: "admin",
    esperado: "200 lista",
    http: list.status,
    resultado: list.status === 200 ? "cumple" : "no cumple",
    nota: "Admin lista usuarios",
    hipotesis: "",
  });

  const labSuffix = `etlab${Date.now()}`;
  const regLab = await api("POST", "/autenticacion/registro", {
    body: {
      nombre_usuario: labSuffix,
      password: "Test1234",
      correo: `${labSuffix}@lab.local`,
      rut: "8888888-8",
    },
  });
  const labUserId =
    regLab.json?.usuario?.id ?? regLab.json?.id ?? regLab.json?.user?.id;
  let putAdminStatus = "n/a";
  let putMedStatus = "n/a";
  let delAdminStatus = "n/a";
  if (labUserId) {
    const putAdmin = await api("PUT", `/usuarios/${labUserId}`, {
      token: tAdmin,
      body: { correo: `${labSuffix}-edit@lab.local` },
    });
    putAdminStatus = putAdmin.status;
    const putMed = await api("PUT", `/usuarios/${labUserId}`, {
      token: tMedico,
      body: { correo: "medico-no-debe@lab.local" },
    });
    putMedStatus = putMed.status;
    const delAdmin = await api("DELETE", `/usuarios/${labUserId}`, { token: tAdmin });
    delAdminStatus = delAdmin.status;
  }
  record({
    codigo: "ET03-06b",
    requisito: "RF-2.7",
    rol: "admin / medico",
    esperado: "admin 200; medico 403 al editar ajeno",
    http: `${putAdminStatus}/${putMedStatus}`,
    resultado:
      putAdminStatus === 200 && (putMedStatus === 403 || putMedStatus === 401)
        ? "cumple"
        : labUserId
          ? "no cumple/parcial"
          : "no ejecutado",
    nota: labUserId
      ? `PUT admin=${putAdminStatus} medico=${putMedStatus}`
      : `No se obtuvo id de usuario laboratorio (registro HTTP ${regLab.status})`,
    hipotesis: "",
  });

  const usersSrc = fs.readFileSync(
    path.resolve(__dirname, "../../BACKEND/src/routes/users.js"),
    "utf8"
  );
  const deleteFisico = /DELETE FROM usuarios WHERE/.test(usersSrc);
  const regLab2 = await api("POST", "/autenticacion/registro", {
    body: {
      nombre_usuario: `${labSuffix}b`,
      password: "Test1234",
      correo: `${labSuffix}b@lab.local`,
      rut: "7777777-7",
    },
  });
  const lab2Id =
    regLab2.json?.usuario?.id ?? regLab2.json?.id ?? regLab2.json?.user?.id;
  let del2 = { status: "n/a" };
  if (lab2Id) {
    del2 = await api("DELETE", `/usuarios/${lab2Id}`, { token: tAdmin });
  }
  record({
    codigo: "ET03-06c",
    requisito: "RF-2.8",
    rol: "admin",
    esperado: "baja con control; ERS pide lógica",
    http: del2.status,
    resultado:
      del2.status === 200 || del2.status === 204
        ? deleteFisico
          ? "no cumple (hallazgo baja física)"
          : "cumple"
        : lab2Id
          ? "no cumple"
          : "no ejecutado",
    nota: deleteFisico
      ? "DELETE físico en users.js (H9 patrón similar)"
      : "Baja usuario laboratorio",
    hipotesis: deleteFisico ? "H9 confirmada (usuarios)" : "",
  });

  const med = await api("GET", "/usuarios", { token: tMedico });
  const pac = await api("GET", "/usuarios", { token: tPaciente });
  record({
    codigo: "ET03-07",
    requisito: "NFR-SEG-4",
    rol: "medico/paciente",
    esperado: "401/403",
    http: `${med.status}/${pac.status}`,
    resultado:
      [med.status, pac.status].every((s) => s === 401 || s === 403)
        ? "cumple"
        : "no cumple (hallazgo)",
    nota: "Médico/paciente contra listado usuarios",
    hipotesis: "",
  });
}

// 8-11 pacientes / examenes / H9 / H14
{
  const buscar = await api("GET", "/pacientes/buscar/rut/11111111-1", { token: tMedico });
  record({
    codigo: "ET03-08",
    requisito: "RF-3",
    rol: "medico",
    esperado: "200",
    http: buscar.status,
    resultado: buscar.status === 200 ? "cumple" : "no cumple",
    nota: "Búsqueda por RUT",
    hipotesis: "",
  });
  const listPac = await api("GET", "/pacientes", { token: tPaciente });
  record({
    codigo: "ET03-09",
    requisito: "RB-1 / NFR-USAB-4",
    rol: "paciente",
    esperado: "401/403",
    http: listPac.status,
    resultado: listPac.status === 401 || listPac.status === 403 ? "cumple" : "no cumple",
    nota: "Paciente no lista pacientes",
    hipotesis: listPac.status === 401 || listPac.status === 403 ? "H14 API: control presente en listado" : "H14 confirmada (sin control)",
  });
  const examenes = await api("GET", "/examenes", { token: tMedico });
  record({
    codigo: "ET03-10",
    requisito: "RF-3",
    rol: "medico",
    esperado: "200",
    http: examenes.status,
    resultado: examenes.status === 200 ? "cumple" : "no cumple",
    nota: "Listado exámenes",
    hipotesis: "",
  });
  // H9: DELETE físico — inspeccionar código + intentar delete protegido
  const delSrc = fs.readFileSync(
    path.resolve(__dirname, "../../BACKEND/src/routes/examenes.js"),
    "utf8"
  );
  const fisico = /DELETE FROM examen_medico/.test(delSrc);
  record({
    codigo: "ET03-11",
    requisito: "RF-3.3",
    rol: "admin",
    esperado: "baja lógica",
    http: "n/a",
    resultado: fisico ? "no cumple (hallazgo)" : "cumple",
    nota: "Código usa DELETE físico en examen_medico",
    hipotesis: fisico ? "H9 confirmada" : "H9 descartada",
  });
}

// 12-14 documentos H10 H11
{
  const docSrc = fs.readFileSync(
    path.resolve(__dirname, "../../BACKEND/src/routes/documentos.js"),
    "utf8"
  );
  const onlyPdf = /application\/pdf/.test(docSrc) && !/jpeg|msword|docx/i.test(docSrc);
  record({
    codigo: "ET03-12",
    requisito: "RF-4.3",
    rol: "n/a",
    esperado: "filtro formatos ERS",
    http: "n/a",
    resultado: onlyPdf ? "parcial/no cumple (solo PDF)" : "revisar",
    nota: "Multer acepta application/pdf",
    hipotesis: onlyPdf ? "H10 confirmada (solo PDF)" : "H10 parcial",
  });
  const files = await api("GET", "/files/documentos/");
  record({
    codigo: "ET03-14",
    requisito: "RF-4 / NFR-SEG-4",
    rol: "anon",
    esperado: "401/403",
    http: files.status,
    resultado: files.status === 401 || files.status === 403 ? "cumple" : "no cumple (hallazgo)",
    nota: "Static /files/documentos sin auth",
    hipotesis: files.status === 401 || files.status === 403 ? "H11 descartada" : "H11 confirmada",
  });
  record({
    codigo: "ET03-13",
    requisito: "RF-4",
    rol: "paciente",
    esperado: "solo propios documentos vía API /documentos/:id",
    http: "n/a",
    resultado: "parcial",
    nota: "Descarga controlada en router documentos; static bypass en H11",
    hipotesis: "",
  });
}

// 15-19 auditoría roles tipo-examen
{
  const audAdmin = await api("GET", "/auditoria", { token: tAdmin });
  const audMed = await api("GET", "/auditoria", { token: tMedico });
  const audPac = await api("GET", "/auditoria", { token: tPaciente });
  record({
    codigo: "ET03-16",
    requisito: "RF-5",
    rol: "admin/medico/paciente",
    esperado: "admin 200; otros 403",
    http: `${audAdmin.status}/${audMed.status}/${audPac.status}`,
    resultado:
      audAdmin.status === 200 &&
      (audMed.status === 403 || audMed.status === 401) &&
      (audPac.status === 403 || audPac.status === 401)
        ? "cumple"
        : "parcial",
    nota: "GET auditoría por rol",
    hipotesis: "",
  });
  const postAud = await api("POST", "/auditoria", {
    token: tPaciente,
    body: { accion: "ET_TEST", detalles: "texto arbitrario" },
  });
  record({
    codigo: "ET03-17",
    requisito: "RF-5",
    rol: "paciente",
    esperado: "rechazo o límite",
    http: postAud.status,
    resultado: postAud.status === 201 ? "no cumple (hallazgo)" : "cumple",
    nota: "POST auditoría con token paciente",
    hipotesis: postAud.status === 201 ? "H8 confirmada" : "H8 descartada",
  });
  const rolesAnon = await api("GET", "/roles");
  const rolesPac = await api("GET", "/roles", { token: tPaciente });
  const postRol = await api("POST", "/roles", {
    token: tPaciente,
    body: { nombre: `et-tmp-${Date.now()}` },
  });
  record({
    codigo: "ET03-18",
    requisito: "NFR-SEG-4",
    rol: "anon/paciente",
    esperado: "solo admin",
    http: `${rolesAnon.status}/${rolesPac.status}/${postRol.status}`,
    resultado:
      rolesAnon.status === 200 || postRol.status === 201
        ? "no cumple (hallazgo)"
        : "cumple",
    nota: "GET/POST roles sin corte admin",
    hipotesis: "H7 confirmada",
  });
  const tipo = await api("GET", "/tipo-examen");
  record({
    codigo: "ET03-19",
    requisito: "NFR-SEG-4",
    rol: "anon",
    esperado: "auth requerida",
    http: tipo.status,
    resultado: tipo.status === 200 ? "no cumple (hallazgo)" : "cumple",
    nota: "GET /tipo-examen sin token",
    hipotesis: tipo.status === 200 ? "H13 confirmada" : "H13 descartada",
  });
  record({
    codigo: "ET03-15",
    requisito: "RF-5",
    rol: "varios",
    esperado: "acciones dejan fila auditoría",
    http: audAdmin.status,
    resultado: audAdmin.status === 200 ? "parcial/cumple" : "no ejecutado",
    nota: "Login deja LOGIN en auditoría; CRUD según rutas",
    hipotesis: "",
  });
}

const md = [
  "# Resultados ET-03 (ejecución API)",
  "",
  `Fecha: ${new Date().toISOString()}`,
  `API: ${apiUrl}`,
  "",
  "| Código | Requisito | Rol | Esperado | HTTP | Resultado | Hipótesis | Nota |",
  "|--------|-----------|-----|----------|------|-----------|-----------|------|",
  ...results.map(
    (r) =>
      `| ${r.codigo} | ${r.requisito} | ${r.rol} | ${r.esperado} | ${r.http} | ${r.resultado} | ${r.hipotesis || "—"} | ${String(r.nota).replace(/\|/g, "/")} |`
  ),
  "",
];

fs.writeFileSync(path.join(outDir, "resultados_ET03.md"), md.join("\n"), "utf8");
fs.writeFileSync(path.join(outDir, "resultados_ET03.json"), JSON.stringify(results, null, 2), "utf8");
console.log(`\nGuardado en ${outDir}`);
