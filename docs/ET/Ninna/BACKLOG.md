# BACKLOG — Giannina Guerrero, Ninna (ET)

**Rol:** clasificación de requisitos, plan de pruebas, matriz de trazabilidad, usabilidad heurística, informe y guion.  
**Tablero:** [`../00_Backlog_Equipo.md`](../00_Backlog_Equipo.md)  
**Análisis:** [`../00_Analisis_Encargo.md`](../00_Analisis_Encargo.md)  
**Rama:** `ninna/et-informe`

Estándares a hilvanar en el relato: ISO/IEC 25010, ISO/IEC 27001, ISO/IEC/IEEE 29119, Ley 20.584, Ley 19.628, DS 41 y Ley 21.719 solo como horizonte.

El informe es grupal (8%). La presentación es individual (32%). Este backlog existe para que el texto y la defensa salgan de evidencia de esta versión, no de un informe anterior.

---

## Checklist

- [x] ET-01 Clasificación y matriz — borrador del 9 de diciembre, con NFR-USAB-1 a 4 en Parcial: [`Entregables/01-Matriz-y-plan/ET-01-Matriz-trazabilidad.docx`](./Entregables/01-Matriz-y-plan/ET-01-Matriz-trazabilidad.docx). El alta y la edición de paciente y examen y la restauración del 9 de diciembre ya están en la matriz. Siguen en Programado la edición de usuarios y la baja.
- [x] ET-02 Plan de pruebas — borrador del 9 de diciembre. CP-32 quedó en Parcial: [`Entregables/01-Matriz-y-plan/ET-02-Plan-de-pruebas.docx`](./Entregables/01-Matriz-y-plan/ET-02-Plan-de-pruebas.docx)
- [x] ET-16 Usabilidad heurística — 9 de diciembre: [`Evidencias/ET-16/resultado.txt`](./Evidencias/ET-16/resultado.txt). Limitación escrita: no hubo estudio con 5 adultos mayores.
- [ ] ET-19 Integrar propuestas — las cinco de Ari ya están en el apartado 7 del informe. Faltan las de Nicolás y Skarlett.
- [ ] ET-17 Informe apartados 1 a 9 — base: [`Entregables/02-Informe/ET-Informe-base.docx`](./Entregables/02-Informe/ET-Informe-base.docx). El PDF espera los handoffs.
- [ ] ET-18 Guion, PPT y ensayo — base: [`Entregables/03-Presentacion/`](./Entregables/03-Presentacion/), mazo HTML en `html/index.html`. Falta el ensayo.
- [ ] Confirmar con el docente el tope de 3 integrantes que marca la pauta

---

## ET-01 — Clasificación y matriz

Partir del ERS v2.0 ([`docs/material-docente/1. ETF_Estudiante_ERS_B.pdf`](../../material-docente/1.%20ETF_Estudiante_ERS_B.pdf)). La matriz de 40 filas del otro proyecto era de otro alcance.

Columnas: código ERS, descripción breve, tipo (funcional, no funcional, seguridad, normativo), caso de prueba, riesgo, módulo, quién ejecuta, resultado, ruta de evidencia.

Incluir al menos:

- RF-1.1, RF-1.2
- RF-2.1 a RF-2.8
- RF-3.1 a RF-3.3
- RF-4.1 a RF-4.4
- RF-5.1
- NFR-SEG-1 a NFR-SEG-9
- NFR-PERF-1 a NFR-PERF-3
- NFR-USAB-1 a NFR-USAB-4
- NFR-DIS-1, NFR-DIS-2
- NFR-COMPAT-1, NFR-COMPAT-2
- RB-1, RB-2, RB-3

Dejar escrito el choque entre “varios archivos por examen” (sección 2.2) y “un documento por registro” (RF-4.3).

Hasta que lleguen los handoffs, la columna de resultado puede decir “en ejecución”. No puede quedar un código sin dueño.

**Listo cuando:** la matriz existe y ET-02 puede citarla.

---

## ET-02 — Plan de pruebas

Apartados que la rúbrica IE7 trata como el plan. Peso 24% del encargo.

1. Introducción y alcance (esta versión, módulos del enunciado, lo que queda fuera: correo, estudio con 5 adultos mayores).
2. Objetivos.
3. Estrategia: qué se repite respecto del semestre y qué se reajusta por el ERS v2.0 (roles, documentos, 200 usuarios, baja lógica).
4. Tipos de prueba y propósito: funcional, regresión de interfaz, seguridad estática, seguridad dinámica, rendimiento, compatibilidad, usabilidad, respaldo.
5. Criterios de aceptación copiados del ERS (300 ms, 2 s, 200 usuarios, 10 s, sin hallazgos críticos en la línea de seguridad, baja lógica con confirmación).
6. Herramientas, ambiente y responsables. La tabla está en el análisis, sección 6.
7. Cronograma de [`../00_Backlog_Equipo.md`](../00_Backlog_Equipo.md).
8. Trazabilidad: la matriz de ET-01.

**Listo cuando:** un lector que no vio el código entiende qué se va a probar, con qué y contra qué umbral.

---

## ET-16 — Usabilidad y accesibilidad

Ejecución tuya, para poder defenderla. No es un estudio con usuarios reales.

Pauta heurística sobre el flujo de paciente y el de médico, en el frontend de esta ET:

1. Se llega al examen pasando por el paciente (NFR-USAB-4).
2. Hay textos de ayuda (`/ayuda`) y mensajes de error comprensibles (NFR-USAB-2 y 3).
3. Tamaño de fuente, contraste y área táctil en un ancho de móvil (NFR-USAB-1). El ERS menciona 12 px: comprobar qué quedó realmente y no asumir que 12 px es una meta de accesibilidad.
4. Etiquetas de formulario y recorrido por teclado.
5. Capturas en `Evidencias/ET-16/`.

En el informe, una limitación explícita: no se hicieron las pruebas con 5 adultos mayores que pide el criterio de aceptación del ERS.

Hecho el 9 de diciembre. Lectura y figuras en [`Evidencias/ET-16/`](./Evidencias/ET-16/). Las figuras 16 y 17 miden el login y el botón a 390 px. NFR-USAB-1 sigue en Parcial: el login no baja a una columna y los íconos del menú miden 37 px.

**Listo cuando:** la pauta está llena y la limitación está redactada.

---

## ET-17 — Informe

Base abierta, corte del 9 de diciembre: [`Entregables/02-Informe/ET-Informe-base.docx`](./Entregables/02-Informe/ET-Informe-base.docx). El PDF final lleva el formato del encargo: títulos Arial 14, cuerpo Arial 11, interlineado 1,5, márgenes normales, portada completa. Nombre final `ET_SECCION_GRUPO_X.pdf` cuando sección y grupo estén confirmados.

| Apartado | Fuente |
|----------|--------|
| 1. Introducción y contexto | ERS secciones 1, 2 y 4. Arquitectura React, Express y PostgreSQL. No describir el sistema del otro repositorio |
| 2. Clasificación | ET-01 |
| 3. Plan de pruebas | ET-02 |
| 4. Casos | Tablas de Nicolás, Ari, Skarlett y ET-16 |
| 5. Ejecución | Bitácoras y reportes de herramienta |
| 6. Resultados y capturas | Solo figuras de `Evidencias/` de esta ET. Cada figura con fecha y lectura |
| 7. Propuestas | ET-19. Sugerencias. Si alguien parchea algo, separarlo y mostrar el retest |
| 8. Conclusiones | Grado de cumplimiento por familia (funcional, seguridad, rendimiento, norma), con los huecos |
| 9. Anexos | Matriz, salidas largas, diagrama de Skarlett |

Gráficos mínimos, con datos de esta corrida:

| # | Gráfico | Dato |
|---|---------|------|
| G1 | Casos por resultado (cumple, parcial, no cumple, no ejecutado) | Matriz |
| G2 | Hallazgos confirmados por tipo | Handoffs |
| G3 | Selenium: pasos verdes y duración | Nicolás |
| G4 | JMeter: p95 contra la línea de 300 ms, hasta 200 usuarios | Ari |
| G5 | Sonar: vulnerabilidades y bugs de frontend y backend | Skarlett |

**Listo cuando:** el PDF se puede entregar sin abrir las carpetas de evidencia para entender un hallazgo.

---

## ET-18 — Defensa

Guion de 10 minutos, en [`../00_Analisis_Encargo.md`](../00_Analisis_Encargo.md) sección 10. Base del 9 de diciembre: [`Entregables/03-Presentacion/ET-Guion-base.docx`](./Entregables/03-Presentacion/ET-Guion-base.docx) y [`Entregables/03-Presentacion/ET-Presentacion-base.pptx`](./Entregables/03-Presentacion/ET-Presentacion-base.pptx). El formato visual sale de la presentación EP6, guardada en [`Referencia/EV5-6/`](./Referencia/EV5-6/). El texto es de esta ET.

- Tú abres (calidad y marco legal, IE2) y cierras (propuestas y conclusión).
- Ari sostiene estrategia, rendimiento y ZAP.
- Nicolás sostiene la trazabilidad (IE8, el indicador más pesado de la presentación).
- Skarlett sostiene Sonar, configuración y mantenimiento.

Cada persona ensaya su tramo con una captura propia a la vista. En las preguntas no se responde el bloque de otro.

**Listo cuando:** hay un ensayo completo cronometrado.

---

## ET-19 — Propuestas

No redactar mejoras genéricas. Por cada no cumplimiento confirmado:

- qué se observó
- qué requisito incumple
- qué cambio se propone
- qué caso habría que repetir después

Integrar las frases que ya vienen en los handoffs.

---

## Qué pedir si un handoff no llega

| Quién | Mínimo para no frenar el apartado 6 |
|-------|--------------------------------------|
| Nicolás | Tabla de ET-03, estado de Selenium, conclusión de SQLMap |
| Ari | Tabla de los cuatro escalones de JMeter, un resultado de ZAP, H1 y H3 |
| Skarlett | Ficha TLS/reposo/logs/backup, captura Sonar, borrador del plan |

Si falta un dato, el informe dice “no ejecutado” con el motivo. No se rellena con cifras del semestre.
