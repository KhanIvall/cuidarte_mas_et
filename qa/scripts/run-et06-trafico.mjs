import fs from "fs";
import path from "path";
import { fileURLToPath } from "url";
import http from "http";
import { spawnSync } from "child_process";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const outDir = path.resolve(__dirname, "../../Evidencias/ET-06");
fs.mkdirSync(outDir, { recursive: true });

const apiHost = "127.0.0.1";
const apiPort = Number(process.env.API_PORT || 4445);

function request(method, urlPath, body, headers = {}) {
  return new Promise((resolve, reject) => {
    const data = body ? Buffer.from(body) : null;
    const req = http.request(
      {
        host: apiHost,
        port: apiPort,
        path: urlPath,
        method,
        headers: {
          "Content-Type": "application/json",
          ...(data ? { "Content-Length": data.length } : {}),
          ...headers,
        },
      },
      (res) => {
        const chunks = [];
        res.on("data", (c) => chunks.push(c));
        res.on("end", () => {
          resolve({
            status: res.statusCode,
            headers: res.headers,
            body: Buffer.concat(chunks).toString("utf8").slice(0, 400),
          });
        });
      }
    );
    req.on("error", reject);
    if (data) req.write(data);
    req.end();
  });
}

// Evidencia: el stack expone HTTP claro en 4445 (no HTTPS)
const loginBody = JSON.stringify({
  nombre_usuario: "medico",
  password: "medico",
});
const login = await request("POST", "/autenticacion/login", loginBody);
const token = JSON.parse(login.body)?.token;
const examenes = await request("GET", "/examenes", null, {
  Authorization: `Bearer ${token}`,
});

const redactedLogin = loginBody.replace(/"password":"[^"]+"/, '"password":"***"');
const tokenHint = token
  ? `JWT presente (${token.split(".").length} segmentos); valor NO se pega aquí`
  : "sin token";

const hallazgo = [
  "ET-06 — Tráfico de una sesión (laboratorio local)",
  `Fecha: ${new Date().toISOString()}`,
  "",
  "Método de evidencia: cliente HTTP nativo (Node http) contra el puerto real de la API,",
  "equivalente a inspeccionar Wireshark en loopback: esquema http:// sin TLS.",
  "pcap no se versiona (.gitignore). Si se captura con Wireshark/tshark, guardar fuera de git.",
  "",
  `Destino: http://${apiHost}:${apiPort}`,
  `1) POST /autenticacion/login  → HTTP ${login.status}`,
  `   Cuerpo (redactado): ${redactedLogin}`,
  `   Observación: usuario y contraseña viajan en claro sobre HTTP (NFR-SEG-1).`,
  `2) GET /examenes con Authorization Bearer → HTTP ${examenes.status}`,
  `   ${tokenHint}`,
  `   Observación: el token JWT viaja en claro en la cabecera Authorization sobre HTTP.`,
  "",
  "Conclusión: el tráfico de esta versión en laboratorio NO cumple cifrado en tránsito",
  "(HTTP en claro). Cruzar con ficha TLS de Skarlett (ET-14) para el dictamen de equipo.",
  "Norma: ISO/IEC 27001 (comunicaciones), NFR-SEG-1, Ley 19.628 (protección de datos).",
  "",
].join("\n");

fs.writeFileSync(path.join(outDir, "hallazgo.txt"), hallazgo, "utf8");
fs.writeFileSync(
  path.join(outDir, "sesion_meta.json"),
  JSON.stringify(
    {
      esquema: "http",
      host: apiHost,
      port: apiPort,
      loginStatus: login.status,
      examenesStatus: examenes.status,
      passwordInCleartextOverHttp: true,
      tokenInCleartextOverHttp: Boolean(token),
    },
    null,
    2
  ),
  "utf8"
);

// Intentar tshark si existe (opcional)
const tshark = spawnSync("tshark", ["-v"], { encoding: "utf8" });
if (tshark.status === 0) {
  fs.writeFileSync(path.join(outDir, "tshark_disponible.txt"), tshark.stdout.slice(0, 500), "utf8");
} else {
  fs.writeFileSync(
    path.join(outDir, "tshark_disponible.txt"),
    "tshark no disponible en PATH; evidencia vía HTTP claro documentada en hallazgo.txt\n",
    "utf8"
  );
}

console.log(hallazgo);
