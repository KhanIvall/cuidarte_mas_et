# Bitácora de ejecución — Nicolás Barra

**Proyecto:** Cuidarte+ ET (caso B)  
**Ambiente:** frontend `http://localhost:3334` · API `http://localhost:4445` · Postgres `localhost:15443`  
**Inicio / cierre operativo:** 2026-12-09  
**Herramientas:** Docker, API scripts, Cucumber + Gherkin + Selenium, SQLMap, tráfico HTTP

---

## ET-00 — Baseline (2026-12-09) — Hecho

| Qué | Resultado |
|-----|-----------|
| Docker | Contenedores arriba tras fix CRLF `init-db.sh` + `BACKEND/uploads/` |
| Puertos | 3334 / 4445 / 15443 |
| Swagger | OK · 8 tablas |
| Humo API + UI | Login admin/médico/paciente OK |
| Evidencias | `Evidencias/ET-00/` |

**Aviso equipo:** ambiente usable para Ari y Skarlett.

---

## ET-03 — Funcional / acceso — Hecho

Diseño: `Casos_ET03.md` · Resultados: `Evidencias/ET-03/` · Cucumber `@api` 9/9.

Hipótesis: H2, H4, H7, H8, H9, H10, H11, H13 confirmadas; H1 confirmada (claro); H14 API controlada en listado.

---

## ET-04 — Selenium / Cucumber — Hecho

Features Gherkin: `et04_flujos_ui.feature` + `et04_alta_edicion_rol.feature`.  
Corrida oficial: `cd qa && npm run run:nicolas` → `CORRIDA_OFICIAL.md` + reportes `cucumber-report-ui.html` / `cucumber-report-api.html`.

---

## ET-05 — SQLMap — Hecho

Salidas en `Evidencias/ET-05/`. Conclusión (level 1 boolean): **no explotable en el alcance ejecutado** (NFR-SEG-5).

---

## ET-06 — Tráfico sesión — Hecho

`Evidencias/ET-06/hallazgo.txt`: HTTP en claro; password y JWT visibles en tránsito de laboratorio. Cruzar con Skarlett ET-14.

---

## Handoff — Hecho

Archivo: `docs/ET/Nicolas/Handoff_Ninna.md` (tabla, hipótesis, rutas, propuestas apartado 7, IE6/IE8).

---

## Sincronización dev — 2026-12-15

- Merge fast-forward `origin/dev` (entregables Ninna + evidencia Skarlett ET-13…ET-15).
- ET-19 formalizado en `ET-19-Propuestas.md` para integración del apartado 7.
- PPT HTML lámina 8: barra de corrida y galerías apuntan a `Evidencias/ET-04/` de esta ET.

## Corrida evidencias — 2026-12-15

- Perfiles Cucumber UI/API separados (evita sobrescribir JSON con 5 escenarios).
- ET03-06 ampliado a 06a/b/c (RF-2.7 PUT 200/403 OK; RF-2.8 DELETE → HTTP 500 + DELETE físico en código).
- `npm run run:nicolas`: **UI 10/10**, **API 10/10**, manifiesto **13/13 PNG**.
- Gherkin nuevo `@RF27` en `et03_api_acceso.feature`.
