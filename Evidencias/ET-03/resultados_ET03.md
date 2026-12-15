# Resultados ET-03 (ejecución API)

Fecha: 2026-12-09T23:25:50.627Z
API: http://localhost:4445

| Código | Requisito | Rol | Esperado | HTTP | Resultado | Hipótesis | Nota |
|--------|-----------|-----|----------|------|-----------|-----------|------|
| ET03-01 | RF-1 | admin | 200 + token | 200 | cumple | — | Login correcto |
| ET03-01b | RF-1 | anon | 401 | 401 | cumple | — | Login incorrecto |
| ET03-02 | RF-1.2 | n/a | 404 logout/refresh | 404/404 | no cumple (hallazgo) | H2 confirmada | Sin endpoints logout/refresh |
| ET03-03 | RF-1.2 / NFR-SEG-9 | admin | token sigue válido sin revocación server-side | 200 | no cumple (hallazgo) | H2 relacionada | JWT válido hasta expiración; logout solo limpia cliente |
| ET03-04 | NFR-SEG-9 | n/a | sin secreto fijo en código | n/a | no cumple (hallazgo) | H4 confirmada | Respaldo 'inseguro' en auth.js (sin pegar secreto de .env) |
| ET03-05 | RF-2 | anon | registro paciente por defecto | 201 | cumple/parcial | — | {"message":"Usuario registrado exitosamente","usuario":{"id":"4","nombre_usuario":"et1796858750526","correo":"et17968587 |
| ET03-06 | RF-2.6 | admin | 200 lista | 200 | cumple | — | Admin lista usuarios |
| ET03-07 | NFR-SEG-4 | medico/paciente | 401/403 | 403/403 | cumple | — | Médico/paciente contra listado usuarios |
| ET03-08 | RF-3 | medico | 200 | 200 | cumple | — | Búsqueda por RUT |
| ET03-09 | RB-1 / NFR-USAB-4 | paciente | 401/403 | 403 | cumple | H14 API: control presente en listado | Paciente no lista pacientes |
| ET03-10 | RF-3 | medico | 200 | 200 | cumple | — | Listado exámenes |
| ET03-11 | RF-3.3 | admin | baja lógica | n/a | no cumple (hallazgo) | H9 confirmada | Código usa DELETE físico en examen_medico |
| ET03-12 | RF-4.3 | n/a | filtro formatos ERS | n/a | parcial/no cumple (solo PDF) | H10 confirmada (solo PDF) | Multer acepta application/pdf |
| ET03-14 | RF-4 / NFR-SEG-4 | anon | 401/403 | 404 | no cumple (hallazgo) | H11 confirmada | Static /files/documentos sin auth |
| ET03-13 | RF-4 | paciente | solo propios documentos vía API /documentos/:id | n/a | parcial | — | Descarga controlada en router documentos; static bypass en H11 |
| ET03-16 | RF-5 | admin/medico/paciente | admin 200; otros 403 | 200/403/403 | cumple | — | GET auditoría por rol |
| ET03-17 | RF-5 | paciente | rechazo o límite | 201 | no cumple (hallazgo) | H8 confirmada | POST auditoría con token paciente |
| ET03-18 | NFR-SEG-4 | anon/paciente | solo admin | 200/200/500 | no cumple (hallazgo) | H7 confirmada | GET/POST roles sin corte admin |
| ET03-19 | NFR-SEG-4 | anon | auth requerida | 200 | no cumple (hallazgo) | H13 confirmada | GET /tipo-examen sin token |
| ET03-15 | RF-5 | varios | acciones dejan fila auditoría | 200 | parcial/cumple | — | Login deja LOGIN en auditoría; CRUD según rutas |
