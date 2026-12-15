# Diseño de casos ET-03 — Nicolás (borrador para Ninna)

Columnas mínimas del playbook. Los resultados de ejecución viven en `Evidencias/ET-03/resultados_ET03.md` y se consolidan en `Handoff_Ninna.md`.

Fecha diseño: 2026-12-09 · Ambiente: API `http://localhost:4445`

| Código | Requisito | Rol | Entrada | Esperado | Obtenido | Evidencia |
|--------|-----------|-----|---------|----------|----------|-----------|
| ET03-01 | RF-1 | admin | POST /autenticacion/login credenciales válidas | 200 + JWT | (ejecución) | Evidencias/ET-03 |
| ET03-01b | RF-1 | anon | Login clave incorrecta | 401 | (ejecución) | Evidencias/ET-03 |
| ET03-02 | RF-1.2 | n/a | POST logout y refresh | 404 o revocación | (ejecución) | H2 |
| ET03-03 | RF-1.2 | admin | GET con token tras logout UI | 401 si revoca | (ejecución) | H2 |
| ET03-04 | NFR-SEG-9 | n/a | Revisión JWT_SECRET en código | sin fallback fijo | (ejecución) | H4 |
| ET03-05 | RF-2 | anon | POST /autenticacion/registro | paciente por defecto | (ejecución) | Evidencias/ET-03 |
| ET03-06a | RF-2.6 | admin | GET /usuarios | 200 lista | (ejecución) | Evidencias/ET-03 |
| ET03-06b | RF-2.7 | admin/médico | PUT usuario laboratorio | admin 200; médico 403 | (ejecución) | Evidencias/ET-03 |
| ET03-06c | RF-2.8 | admin | DELETE usuario laboratorio | baja (física = hallazgo H9) | (ejecución) | Evidencias/ET-03 |
| ET03-07 | NFR-SEG-4 | médico/paciente | mismas rutas usuarios | 401/403 | (ejecución) | Evidencias/ET-03 |
| ET03-08 | RF-3 | médico | buscar RUT, CRUD paciente | 200 operaciones válidas | (ejecución) | Evidencias/ET-03 |
| ET03-09 | RB-1, NFR-USAB-4 | paciente | GET /pacientes | 401/403 | (ejecución) | H14 |
| ET03-10 | RF-3 | médico | crear/listar examen | flujo tras paciente | (ejecución) | Evidencias/ET-03 |
| ET03-11 | RF-3.3 | admin | DELETE examen/paciente/doc/usuario | baja lógica | (ejecución) | H9 |
| ET03-12 | RF-4.3 | médico | subir PDF y no-PDF | solo formatos ERS | (ejecución) | H10 |
| ET03-13 | RF-4 | paciente | descarga propia vs ajena | solo propia | (ejecución) | Evidencias/ET-03 |
| ET03-14 | RF-4, NFR-SEG-4 | anon | GET /files/documentos | 401/403 | (ejecución) | H11 |
| ET03-15 | RF-5 | varios | CRUD deja fila auditoría | registros presentes | (ejecución) | Evidencias/ET-03 |
| ET03-16 | RF-5 | admin/médico/paciente | GET /auditoria | solo admin | (ejecución) | Evidencias/ET-03 |
| ET03-17 | RF-5 | paciente | POST /auditoria texto arbitrario | rechazo o límite | (ejecución) | H8 |
| ET03-18 | NFR-SEG-4 | anon/paciente | GET/POST /roles | solo admin | (ejecución) | H7 |
| ET03-19 | NFR-SEG-4 | anon | GET /tipo-examen | auth requerida | (ejecución) | H13 |

**Nota:** la prueba de rol se hace contra la API; el `RoleGuard` de React no cuenta como autorización.
