# 00 — Backlog de equipo ET (caso B)

Tablero único. El paso a paso está en el `BACKLOG.md` de cada integrante.

**Análisis:** [`00_Analisis_Encargo.md`](./00_Analisis_Encargo.md)  
**Ambiente:** frontend `http://localhost:3334` · API `http://localhost:4445` · Swagger `/docs` · PostgreSQL `localhost:15443`  
**Ramas sugeridas:** `nicolas/et-funcional` · `ari/et-nofuncional` · `skarlett/et-sast` · `ninna/et-informe`

Estados: `Pendiente` · `En curso` · `Bloqueado` · `Hecho` · `Verificado`

---

## 1. Épicas

| ID | Épica | Objetivo |
|----|-------|----------|
| E0 | Baseline | Docker de esta ET y humo por rol |
| E1 | Requisitos y plan | Clasificación del ERS v2.0 y plan de pruebas |
| E2 | Funcional y acceso | RF-1 a RF-5, reglas de negocio y Selenium |
| E3 | No funcional de producto | Rendimiento, archivos, compatibilidad |
| E4 | Seguridad | ZAP, SQLMap, Sonar, claves, TLS, logs, respaldo |
| E5 | Cierre | Mantenimiento, informe de 9 apartados y defensa de 10 min |

---

## 2. Items

| ID | Título | Prioridad | Dueño | Depende de | Listo cuando |
|----|--------|-----------|-------|------------|--------------|
| ET-00 | Baseline Docker y humo por rol | P0 | Todos (coordina Nicolás) | — | Los tres contenedores arriba; login de admin, médico y paciente anotado |
| ET-01 | Clasificación del ERS y matriz requisito → caso | P0 | Ninna | ET-00 | Cada RF y NFR tiene tipo, norma si aplica, caso y dueño |
| ET-02 | Plan de pruebas (estrategia, tipos, aceptación, herramientas, cronograma) | P0 | Ninna (insumos de todos) | ET-01 | Borrador con los apartados que pide IE7 |
| ET-03 | Casos y ejecución funcional de auth, pacientes, usuarios, exámenes, documentos y auditoría | P0 | Nicolás | ET-00, ET-01 | Cada caso con entrada, esperado y resultado; H2, H7–H11 y H13 confirmadas o descartadas |
| ET-04 | Selenium de flujos críticos por rol | P0 | Nicolás | ET-03 | Reporte de la suite y capturas |
| ET-05 | SQLMap en login y búsqueda | P0 | Nicolás | ET-00 | Salida de la herramienta y conclusión |
| ET-06 | Wireshark de una sesión | P1 | Nicolás | ET-00 | Captura local y nota de qué viaja en claro |
| ET-07 | JMeter hasta 200 usuarios, contra 300 ms y 2 s | P0 | Ari | ET-00 | Tabla por escalón y lectura frente a NFR-PERF |
| ET-08 | Tiempo de subida y descarga de documentos | P0 | Ari | ET-00 | Medición contra el tope de 10 s |
| ET-09 | ZAP anónimo y autenticado | P0 | Ari | ET-00 | Reporte y tabla alerta → severidad → requisito |
| ET-10 | John y política de contraseñas | P0 | Ari | ET-00 | Evidencia de cómo está guardada la clave y del mínimo real (H1, H3) |
| ET-11 | Fuerza bruta de login en local | P1 | Ari | ET-10 | Conteo de intentos y si existe bloqueo |
| ET-12 | CORS, cabeceras, navegadores y responsive | P1 | Ari | ET-00 | Headers y matriz corta de compatibilidad (H5) |
| ET-13 | SonarQube frontend y backend | P0 | Skarlett | ET-00 | Capturas, bugs y vulnerabilidades, sin reusar cifras del otro repo |
| ET-14 | TLS, reposo, logs y respaldo | P0 | Skarlett | ET-00 | Ficha de H6 y H12 con propuesta, aunque el resultado sea no cumple |
| ET-15 | Plan de mantenimiento y diagrama de controles | P0 | Skarlett | ET-13, ET-14 | Texto para IE11/IE12 y un diagrama |
| ET-16 | Usabilidad y accesibilidad heurística | P1 | Ninna | ET-00 | Pauta aplicada al flujo paciente → examen; limitación del estudio con 5 adultos mayores escrita |
| ET-17 | Informe apartados 1 a 9 | P0 | Ninna | Handoffs de ET-03…ET-16 | PDF con formato del encargo |
| ET-18 | Guion y PPT de 10 minutos | P0 | Ninna (voces de los cuatro) | ET-17 en borrador | Guion con minutos y ensayo |
| ET-19 | Propuestas de mejora por hallazgo | P0 | Cada dueño; Ninna integra | ET-03…ET-16 | Cada hallazgo confirmado tiene una propuesta en el apartado 7 |

---

## 3. Dependencias

```text
ET-00 Baseline
  ├─ ET-01 Matriz ──► ET-02 Plan ──► ET-17 Informe ──► ET-18 Defensa
  ├─ ET-03 Funcional ──► ET-04 Selenium ───────────────┘
  ├─ ET-05 SQLMap
  ├─ ET-06 Wireshark sesión
  ├─ ET-07 JMeter 200
  ├─ ET-08 Archivos 10 s
  ├─ ET-09 ZAP
  ├─ ET-10 Claves ──► ET-11 Fuerza bruta
  ├─ ET-12 CORS y compatibilidad
  ├─ ET-13 Sonar ──┐
  ├─ ET-14 Config ─┴─► ET-15 Mantenimiento
  ├─ ET-16 Usabilidad
  └─ ET-19 Propuestas (al cerrar cada hallazgo)
```

Selenium de cierre espera los casos de ET-03 diseñados, para no automatizar un flujo que el ERS ya no pide. JMeter usa el umbral de **200** usuarios de este ERS.

---

## 4. Definición de hecho (cualquier ítem operativo)

1. Evidencia en una carpeta propia (`Evidencias/ET-xx`), con fecha.
2. Bitácora de una página: qué se probó, qué salió, qué hipótesis quedó confirmada o descartada.
3. Aviso a Ninna con la ruta, el código de requisito y el resultado (cumple, parcial, no cumple, no ejecutado).
4. Si el hallazgo es de seguridad o de norma, una línea de ISO 25010, ISO 27001, ISO 29119, Ley 20.584, Ley 19.628 o DS 41.
5. No subir `.env`, capturas con claves ni dumps de hashes al remoto.

---

## 5. Calendario de trabajo

La entrega formal es en las semanas 17 y 18, el día que fije la sede. Este calendario parte el sábado 5 de diciembre de 2026 y cabe en las dos semanas del encargo.

| Ventana | Foco |
|---------|------|
| 5–7 dic | ET-00, esqueleto de ET-01 y apertura de bitácoras |
| 8–11 dic | Diseño y ejecución: ET-03 a ET-14 y ET-16 |
| 12–14 dic | Cierre de evidencias, ET-15 y handoff a Ninna |
| 15–16 dic | ET-17 y ensayo de ET-18 |

Si la sede publica antes la hora de defensa, se corre este tablero hacia atrás. No se acorta ET-01 ni ET-02: son el 24% del encargo.

---

## 6. Handoff hacia Ninna

Al cerrar un ítem, un markdown corto con:

- ID del ítem y fecha
- Requisito ERS
- Resultado
- Hipótesis confirmada o descartada
- Ruta de la evidencia
- Propuesta de una o dos frases para el apartado 7
- Limitación, si la hubo

---

## 7. Playbooks

- [Nicolás](./Nicolas/BACKLOG.md)
- [Ari](./Ari/BACKLOG.md)
- [Skarlett](./Skarlett/BACKLOG.md)
- [Ninna](./Ninna/BACKLOG.md)


---

## 8. Registro de cambios

| Fecha | Cambio |
|-------|--------|
| 15-12-2026 | Informe final, versión de 51 páginas. Se consolidó el plan de pruebas con objetivos, alcance y criterios de entrada, salida, suspensión y reanudación. Se completaron las fichas de casos y se separaron CP-05 a CP-10 en casos individuales. Se agregaron a la tabla de tipos de prueba las pruebas unitarias, de integración y de accesibilidad según WCAG, con su estado. La Fig. 3 y la Fig. 5 se reemplazaron por capturas originales y el Anexo B incorporó las capturas originales de las Fig. 9 a 21. Se sumaron el Anexo D con los escenarios de Cucumber y el Anexo E con las salidas de SQLMap. Se aclaró que la suite de Cucumber se ejecutó en dos bloques, usando el material de Nicolás. El reporte del primer bloque se recuperó del historial de versiones (Fig. 21), con lo que el 10/10 queda respaldado. Se renumeraron las tablas: la 31 pasa a 40, la 25 a 34 y la 23 a 32. |
| 15-12-2026 | Corrida oficial de Nicolás integrada (ET-20): interfaz 10/10 y API 10/10, 13 capturas de Selenium, RF-2.7 cumple y RF-2.8 no cumple. Matriz 7 cumple, 21 parcial, 13 no cumple y 1 no ejecutado (41 de 42 medidos). Informe con evidencia E-18, figura 7 actualizada y figuras 22 a 24 en el Anexo B (53 páginas). Se quitó la mención a Playwright de informe, plan y presentación. |
| 15-12-2026 | Segunda ronda de ET-20: el paciente de prueba pasa a llamarse EtLab Paciente Prueba y la corrida se repitió con el mismo resultado (interfaz 10/10, API 10/10, 13 capturas). El humo de ET-00 y los formularios 08a, 09a y 10a se regeneraron con Selenium, y el informe actualizó las figuras 13 a 19 y 22 a 24. RF-2.7 cumple en la edición probada, con la asignación de roles abierta en HZ-11, y RF-2.8 queda registrado en HZ-16 en informe, matriz, guion y presentación. Se actualizaron las preguntas de Giannina y el PPTX quedó alineado con el HTML. |

## 9. Pendientes

| ID | Título | Estado | Dueño | Nota |
|----|--------|--------|-------|------|
| ET-20 | Pruebas de RF-2.7 (edición de usuarios) y RF-2.8 (baja de usuarios) | Hecho (15-12) | Nicolás | Ejecutadas por API en la corrida oficial del 15-12: RF-2.7 cumple (admin 200, médico 403) y RF-2.8 no cumple (HTTP 500, DELETE físico, HZ-16). Entregables actualizados: informe, matriz, plan, guion y presentación (E-18, figuras 22 a 24). Antes estaban declaradas y justificadas en el informe (5.11 y Anexo C). Si Nicolás las ejecuta o completa, debe actualizar los entregables (en el informe, las tablas de ejecución, el catálogo de casos, la matriz de trazabilidad, 5.11, el Anexo C y las conclusiones; y la presentación) y sus anexos de evidencia donde corresponda, y avisar al equipo. |
