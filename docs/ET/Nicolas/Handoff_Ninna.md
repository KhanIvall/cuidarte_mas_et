# Handoff Nicolás → Ninna

**Ítem:** ET-00, ET-03, ET-04, ET-05, ET-06  
**Fecha:** 2026-12-09  
**Ambiente:** frontend `http://localhost:3334` · API `http://localhost:4445`  
**Suite:** `qa/` (Gherkin + Cucumber + Selenium; evidencias UI con Playwright)

---

## 1. Resumen ejecutivo

| Ítem | Estado | Resultado para el informe |
|------|--------|---------------------------|
| ET-00 | Hecho | Docker usable; humo 3 roles OK |
| ET-03 | Hecho | Matriz casos + hallazgos de acceso |
| ET-04 | Hecho | Cucumber UI base 5/5 + alta/edición por rol 5/5; Playwright evidencias (flujos + alta/edición 6/6) |
| ET-05 | Hecho | SQLMap level 1 boolean: login y RUT no inyectables en el alcance ejecutado (NFR-SEG-5) |
| ET-06 | Hecho | HTTP en claro: clave y JWT viajan sin TLS |

---

## 2. Tabla de casos ET-03 (resultado)

Fuente completa: [`Evidencias/ET-03/resultados_ET03.md`](../../../Evidencias/ET-03/resultados_ET03.md)

| Código | Requisito | Resultado | Hipótesis |
|--------|-----------|-----------|-----------|
| ET03-01 / 01b | RF-1 | cumple | — |
| ET03-02 / 03 | RF-1.2 | no cumple | **H2 confirmada** |
| ET03-04 | NFR-SEG-9 | no cumple | **H4 confirmada** |
| ET03-05 | RF-2 | cumple/parcial | — |
| ET03-06 / 07 | RF-2.6 / NFR-SEG-4 | cumple | — |
| ET03-08 / 10 | RF-3 | cumple | — |
| ET03-09 | RB-1 | cumple (listado) | **H14 API:** control en GET /pacientes |
| ET03-11 | RF-3.3 | no cumple | **H9 confirmada** |
| ET03-12 | RF-4.3 | parcial | **H10 confirmada** (solo PDF) |
| ET03-13 / 14 | RF-4 | parcial / no cumple | **H11 confirmada** (static sin auth) |
| ET03-15 / 16 | RF-5 | parcial / cumple | — |
| ET03-17 | RF-5 | no cumple | **H8 confirmada** |
| ET03-18 | NFR-SEG-4 | no cumple | **H7 confirmada** |
| ET03-19 | NFR-SEG-4 | no cumple | **H13 confirmada** |

**H1 (compartida con Ari):** login compara contraseña en claro; dump de laboratorio guarda claves en texto plano → **confirmada** en código (`auth.js` igualdad directa) + dump.  
**H14 (pantalla):** API corta listado; el menú React no es autorización (Ninna valida UI).

---

## 3. Hipótesis cerradas

| ID | Estado | Evidencia |
|----|--------|-----------|
| H1 | Confirmada | Comparación en claro + almacenamiento dump |
| H2 | Confirmada | Sin logout/refresh; JWT sigue válido post-logout UI |
| H4 | Confirmada | Fallback `\|\| "inseguro"` en rutas |
| H7 | Confirmada | GET/POST `/roles` sin corte admin |
| H8 | Confirmada | POST `/auditoria` con token paciente → 201 |
| H9 | Confirmada | `DELETE` físico en exámenes (y patrón similar) |
| H10 | Confirmada | Filtro multer solo PDF |
| H11 | Confirmada | `/files/documentos` static sin auth |
| H13 | Confirmada | GET `/tipo-examen` sin token → 200 |
| H14 | Parcial | API lista pacientes protegida; recorrer pantalla con Ninna |

---

## 4. Rutas de evidencia

| Ítem | Ruta |
|------|------|
| ET-00 | `Evidencias/ET-00/` (capturas login ×3 + pantallas, `humo_api.txt`) |
| ET-03 | `Evidencias/ET-03/resultados_ET03.md` · diseño `docs/ET/Nicolas/Casos_ET03.md` |
| ET-04 | `Evidencias/ET-04/` · reporte Cucumber `qa/reports/cucumber-report.html` |
| ET-05 | `Evidencias/ET-05/conclusion.md` + salidas sqlmap_*.txt |
| ET-06 | `Evidencias/ET-06/hallazgo.txt` (pcap fuera de git) |
| Bitácora | `docs/ET/Nicolas/Bitacora_Ejecucion.md` |
| Features | `qa/features/*.feature` |

---

## 5. Propuestas breves (apartado 7)

1. **H2:** implementar logout/refresh con lista negra o tokens de corta vida; invalidar servidor.  
2. **H4:** quitar fallback de secreto; fallar el boot si falta `JWT_SECRET`.  
3. **H7 / H13:** exigir rol admin (roles) y autenticación (tipo-examen).  
4. **H8:** restringir POST auditoría a roles internos o solo escritura automática desde servicios.  
5. **H9:** reemplazar DELETE físico por baja lógica + confirmación UI (ERS).  
6. **H10:** alinear whitelist con formatos del ERS o documentar desviación.  
7. **H11:** no exponer `express.static` de documentos; servir solo vía endpoint con auth y ownership.  
8. **H1:** hash (bcrypt/argon2) + política de contraseñas (cruzar con Ari ET-10).  
9. **ET-06 / NFR-SEG-1:** TLS terminado (reverse proxy) en despliegue; no HTTP claro con PHI.  
10. **ET-05 / NFR-SEG-5:** mantener consultas parametrizadas; documentar re-test SQLMap con mayor level/risk en defensa si la sede lo pide.

---

## 6. Insumos IE6 / IE8 (guion 4:00–6:30)

**IE6 — tipos aplicados**

- Funcional API (Swagger/curl/script ET-03)  
- Funcional UI (Cucumber + Selenium; evidencia Playwright)  
- Seguridad dinámica: SQLMap (ET-05), tráfico HTTP (ET-06)  
- Trazabilidad a ISO 29119 / 25010 / 27001 según hallazgo  

**IE8 — trazabilidad (ejemplo a mostrar)**

| Requisito | Caso | Resultado | Evidencia |
|-----------|------|-----------|-----------|
| RF-1 | ET03-01 | cumple | ET-03 + login UI |
| RF-1.2 | ET03-02 | no cumple | H2 |
| NFR-SEG-4 | ET03-18/19 | no cumple | H7/H13 |
| NFR-SEG-5 | ET-05 | ver conclusion.md | SQLMap |
| NFR-SEG-1 | ET-06 | no cumple (HTTP claro) | hallazgo.txt |
| RB-1 | ET03-09 + ET-04 negativo | API cumple / UI bloquea ruta admin | capturas ET-04 |

**Suite UI (avisar tasa):**  
- Cucumber `@ui` flujos críticos: **5/5**  
- Cucumber `@alta-edicion` (alta/edición por rol): **5/5** (API con sesión UI + verificación/captura de pantallas)  
- Playwright evidencias flujos: **5/5**; alta/edición: **6/6** (`Evidencias/ET-04/reporte_alta_edicion.md`)

**Alta y edición por rol (para lámina):** médico alta/edita paciente y examen; admin edita paciente; paciente **no** crea pacientes por API (HTTP 403) aunque la ruta `/pacientes` sea visible (H14).

---

## 7. Limitaciones

- Credenciales de laboratorio no se documentan en markdown públicos.  
- tshark/Wireshark no estaba en PATH; evidencia de tráfico vía cliente HTTP al puerto real (equivalente loopback HTTP).  
- SQLMap con `--level=1 --risk=1 --technique=B` (ventana corta); profundizar si el docente exige mayor cobertura.  
- En `@alta-edicion`, la escritura de paciente/examen se ejecuta por API autenticada desde la sesión UI (más estable con MUI); las capturas Playwright/Selenium muestran formularios y fichas.
