# ET-19 — Propuestas de mejora (Nicolás Barra)

**Fecha:** 15 de diciembre de 2026  
**Origen:** ET-03, ET-04, ET-05 y ET-06 · hipótesis H1–H14 (cerradas en [`Handoff_Ninna.md`](./Handoff_Ninna.md))  
**Para:** integración de Ninna en el apartado 7 del informe  

Cada fila sigue el formato del backlog de equipo: observación, requisito, cambio propuesto y retest.

---

| ID | Qué se observó | Requisito / norma | Qué se propone | Caso a repetir |
|----|----------------|-------------------|----------------|----------------|
| H1 | Login compara contraseña en texto plano; el dump de laboratorio guarda claves sin hash | RF-1, NFR-SEG-2, NFR-SEG-9 · Ley 19.628 art. 11 | Hash bcrypt o Argon2 en registro y login; política alineada al ERS (12 caracteres, complejidad). Coordinar retest de hashes con Ari (ET-10) | ET03-01/01b, ET-10 de Ari, registro UI en suite `@ui` |
| H2 | No hay `POST` logout ni refresh; tras “cerrar sesión” en UI el mismo Bearer sigue respondiendo 200 | RF-1.2, NFR-SEG-9 · DS 41 art. 9 | Endpoint de logout con denylist o tokens de corta vida; revocación en servidor, no solo `localStorage` | ET03-02/03, escenario UI token tras cierre, `07_token_post_logout.txt` |
| H4 | `JWT_SECRET` con fallback fijo en código (`\|\| "inseguro"`) | NFR-SEG-9 · ISO/IEC 27001 | Fail-fast al arrancar si falta `JWT_SECRET`; sin valor por defecto en el repositorio | ET03-04, revisión estática de `auth.js` / módulo JWT |
| H7 | `GET` y `POST /roles` aceptan anónimo y paciente (200/500) | RF-1.2, NFR-SEG-4 · Ley 20.584 art. 13 | Middleware: JWT obligatorio y rol admin en toda la gestión de roles | ET03-18, matriz 401/403/200 por rol |
| H8 | `POST /auditoria` con token de paciente devuelve 201 | RF-5, NFR-SEG-4 · DS 41 art. 9 | Solo administrador o escritura automática desde servicios internos; rechazar eventos arbitrarios del cliente | ET03-17, CP-18 |
| H9 | Borrado de exámenes (y patrón similar) es `DELETE` físico | RF-3.3, RB-3 · Ley 20.584 | Baja lógica con `activo=false`, confirmación en UI y auditoría del evento | ET03-11, flujo de eliminación en UI si existe |
| H10 | Multer acepta solo `application/pdf`; el ERS menciona más formatos | RF-4.3 | Ampliar whitelist a DOC/DOCX/JPG/PNG del ERS o documentar desviación en el informe | ET03-12, subida UI y API |
| H11 | `express.static` en `/files/documentos` sin autenticación | RF-4, NFR-SEG-4 | Servir documentos solo vía `GET /documentos/:id` con ownership y auditoría de descarga | ET03-14, acceso anónimo a ruta estática |
| H13 | `GET /tipo-examen` responde 200 sin token | NFR-SEG-4 | Exigir JWT (y rol si aplica) en catálogos sensibles | ET03-19 |
| H14 | Menú React oculta rutas; la API ya corta listados en varios casos | RB-1, NFR-USAB-4 | Mantener autorización en API; en UI, no mostrar acciones que la API rechazará (coherencia paciente/admin) | ET03-09 + ET-04 escenario negativo + `13_paciente_alta_api.txt` |
| ET-05 | SQLMap nivel 1, técnica boolean: sin inyección en login ni búsqueda RUT | NFR-SEG-5 | Mantener consultas parametrizadas; opcional retest con `--level`/`--risk` mayores si el docente lo exige | ET-05 scripts y `conclusion.md` |
| ET-06 | Usuario, contraseña y JWT visibles en HTTP hacia `localhost:4445` | NFR-SEG-1 · Ley 19.628 | TLS en reverse proxy; no exponer PHI en claro. Cruzar con ficha TLS de Skarlett (`docs/ET/Skarlett/Evidencias/ET-14/`) | Nueva captura tras HTTPS + `hallazgo.txt` actualizado |

---

## Notas para el apartado 7

- Ninguna de estas propuestas está aplicada en el código de esta ET: son **mantenimiento correctivo** pendiente de retest.
- Las de contraseña y TLS se solapan con Ari y Skarlett; en el informe conviene una sola redacción por tema y citar las tres evidencias (ET-03/10, ET-06, ET-14).
- La suite Cucumber (`qa/`, tags `@ui` y `@alta-edicion`) es el retest de regresión de interfaz propuesto en el plan de Skarlett (ET-15).