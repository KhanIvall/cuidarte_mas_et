# Contexto académico y de proyecto — Cuidarte+

**Para:** el equipo y las IA que trabajen en este repositorio.  
**Asignatura:** ISY1102 Seguridad y calidad en el desarrollo de software.  
**Institución:** Duoc UC, Escuela de Informática y Telecomunicaciones.  
**Sección de trabajo del semestre:** 001V.  
**Docente en la portada de EV1:** Jose Sergio Collio Huennun. Confirmar sección, docente y número de grupo en la portada de esta ET.  
**Equipo:** Ari Araya · Nicolás Barra · Giannina Guerrero (Ninna) · Skarlett Tropan.  
**Producto:** Cuidarte+, de CreaLab Spa. Caso de trabajo del equipo: **caso B**.  
**Este repositorio:** https://github.com/KhanIvall/cuidarte_mas_et.git — código de `CodigoFuenteETB`, ERS v2.0 del 24-06-2026.  
**Repositorio del semestre (no está en este git):** `C:\Users\Admin\Desktop\Proyectos IDE\Duoc\Cuidarte Mas`, en el equipo de Giannina.  
**Redactado:** 7 de diciembre de 2026, a partir de los markdown de alineación de ese proyecto y del paquete `docs/ET/` de este.  
**Este archivo no es evidencia.** Si choca con el ERS v2.0 o con [`../ET/00_Analisis_Encargo.md`](../ET/00_Analisis_Encargo.md), mandan esos dos.

---

## 0. Ficha de una página

Cuidarte+ es una plataforma web de ficha clínica: médicos registran pacientes y exámenes, pacientes ven y descargan lo suyo, administradores auditan y administran usuarios, y el visitante solo se registra. Trata datos de salud. Por eso el ramo pide calidad, seguridad y cumplimiento legal en el mismo plan de pruebas, no en tres informes separados.

El semestre usó un código (el de `Cuidarte Mas`). Esta ET usa otro código, entregado por el docente para el caso B, con el mismo tipo de sistema y el mismo equipo. Se heredan el oficio, los roles y las normas. No se heredan los incidentes, los tiempos ni el dictamen.

| | Semestre (`Cuidarte Mas`) | Esta ET (`cuidarte_mas_et`) |
|--|---------------------------|-----------------------------|
| Fase | Descubrir (EV1–EV2) y después mitigar (EV3, EV5–6) | Evaluar esta versión y proponer mejoras |
| Código | El que el equipo fue corrigiendo | Árbol nuevo. Las hipótesis H1…H15 se confirman o se descartan aquí |
| Carga pedida en clase | Hasta 5000 usuarios concurrentes | ERS v2.0: 200 concurrentes, CRUD simple bajo 300 ms, portada bajo 2 s |
| Informe | 6 apartados en el examen de mitigación | 9 apartados |
| Puertos de laboratorio | 3333 / 4444 / 15442 | Con el `.env` de este paquete: 3334 / 4445 / 15443 |
| Dictamen de trabajo | Partió en **No certificado** | No se arrastra. Sale de las pruebas de esta versión |

El README de la raíz de este clon dice “Caso A”. El paquete del equipo y el archivo de especificación son del **caso B**: `docs/material-docente/1. ETF_Estudiante_ERS_B.pdf`. La fuente de trabajo de esta ET está descrita en `docs/ET/00_Analisis_Encargo.md`.

---

## 1. Análisis de contexto

### 1.1 Dos proyectos, un mismo encargo de fondo

Hay dos carpetas locales:

1. `Cuidarte Mas` — el proyecto del semestre. Ahí están el código que el equipo mitigó, las evidencias EV1 a EV5-6 y las guías de estudio.
2. `Cuidarte Mas - ET` — este repositorio. Es la Evaluación Final Transversal. El docente entregó otra base (`CodigoFuenteETB`) y un ERS v2.0. El enunciado habla de funcionalidades nuevas, correcciones respecto de la versión anterior y un control de acceso más estricto por roles. Eso es un relato que hay que comprobar contra el ERS y contra este código. No se da por cierto.

El equipo es el mismo de cuatro personas. En EV1 la portada dejó escrito que el docente autorizó el equipo de cuatro. La pauta de esta ET dice máximo tres. Hay que confirmarlo antes de la defensa. Mientras tanto el trabajo sigue repartido entre los cuatro, y los cuatro hablan en la presentación.

### 1.2 Qué se mantiene

- El producto y los cuatro perfiles: administrador, médico, paciente, visitante.
- La especialidad de cada integrante (sección 4).
- La cadena de trabajo: requisito del ERS, caso de prueba, ejecución, evidencia, norma si el hallazgo es de seguridad o de ley, propuesta, y handoff a Ninna.
- El ambiente Docker: frontend, API Express, PostgreSQL.
- Las normas que el equipo ya sabe citar: ISO/IEC 25010, ISO/IEC 27001 como marco de controles, ISO/IEC/IEEE 29119, Ley 20.584, Ley 19.628, Decreto Supremo 41. La Ley 21.719 solo como horizonte, no como norma ya exigible si el caso no la pide.
- La forma de archivar: carpeta de evidencia con fecha, bitácora de una página, aviso a Ninna con ruta, código de requisito y resultado (cumple, parcial, no cumple, no ejecutado).

### 1.3 Qué no se copia

- Números INC-01…INC-17. En esta ET las lecturas de código son H1…H15. Pasan a hallazgo solo con evidencia de este árbol.
- Tiempos de JMeter, capturas, salidas de SQLMap, reportes de ZAP, cifras de SonarQube y el dictamen del otro repositorio.
- La matriz de unas 40 filas del semestre. El alcance de esta ET sale del ERS v2.0, no de esa matriz.
- Parches como obligación. El apartado 7 del informe de la ET pide propuestas. Un cambio de código entra al informe solo si quedó retesteado y etiquetado como cambio aplicado.
- Secretos. Los `.env` no se suben. Las credenciales de laboratorio se leen del dump local y no se pegan en markdown ni en un informe público.

### 1.4 Por qué existe esta carpeta

El otro repositorio no viaja con este git. Ari, Nicolás, Skarlett y cualquier IA que abra solo `cuidarte_mas_et` no ven las evaluaciones anteriores. Este archivo les deja el contexto necesario para no tratar la ET como un proyecto nuevo sin historia, y para no pegar la historia como si fuera el resultado de esta versión.

---

## 2. La asignatura

### 2.1 Qué estudia

ISY1102 estudia cómo planificar, diseñar, ejecutar y automatizar pruebas que demuestren, con evidencia, que un producto es útil, resiste amenazas y cumple las normas que le aplican. Calidad, seguridad y cumplimiento van juntos: un software puede funcionar y ser inseguro, ser seguro y quedar fuera de la ley, o cumplir la ley y no servirle a quien lo usa. La asignatura pide ese equilibrio con pruebas, no con una definición suelta.

La guía de estudio del equipo (Duoc UC, unidades 1, 2 y 3) lo ordena así:

| Unidad | Evaluación de aprendizaje en la guía | Pregunta que responde |
|--------|--------------------------------------|------------------------|
| 1. Calidad, seguridad y cumplimiento | EA1 | Qué se protege y qué se mide, con qué normas, y cómo eso se vuelve un plan de pruebas |
| 2. Diseño, ejecución y certificación de pruebas | EA2 | Cómo se diseñan casos, se consigue evidencia y se decide si el software se certifica |
| 3. Automatización, DevSecOps y aseguramiento continuo | EA3 | Cómo se automatizan pruebas y controles en un pipeline, y cómo se sostiene la calidad bajo carga |

La Unidad 1 fija el vocabulario y el mapa normativo. La Unidad 2 lo opera sobre el software real en Docker. La Unidad 3 lo escala: pentesting ético, SAST y DAST, Selenium, JMeter y mantenimiento.

El resultado de aprendizaje de la Unidad 2, copiado del resumen de estudio del equipo (versión 2.0, 19-10-2026), dice: evaluar la calidad y seguridad del software mediante pruebas funcionales y no funcionales, con metodologías y herramientas que permitan detectar defectos, documentar hallazgos y comunicar resultados de manera ética y profesional.

### 2.2 La cadena que cruza todas las entregas

```text
Requisito (ERS) → riesgo → estrategia → caso de prueba → ejecución → evidencia
    → incidente o hallazgo (severidad) → norma afectada → recomendación o propuesta → dictamen
```

Un informe sirve si se puede recorrer esa cadena en los dos sentidos: del requisito al resultado, y del hallazgo al requisito y a la norma. Eso es la trazabilidad. En esta ET la sostiene Ninna en la matriz (ET-01) y en el plan (ET-02), con los handoffs de cada dueño.

### 2.3 Vocabulario que la rúbrica trata como distinto

| Término | Qué es |
|---------|--------|
| Error | Equivocación humana que deja un resultado incorrecto |
| Defecto | Imperfección en código, diseño o documentación |
| Falla | Comportamiento observable distinto del esperado al ejecutar |
| Incidente o hallazgo | Registro de una desviación vista en las pruebas, con severidad y evidencia |
| Verificación | ¿Se construyó según la especificación? |
| Validación | ¿Sirve a la necesidad de quien lo usa? |
| Estrategia | El enfoque general del ciclo de pruebas |
| Nivel | En qué etapa se prueba (unidad, integración, sistema, aceptación) |
| Tipo | Qué cualidad se prueba (funcional, seguridad, rendimiento, usabilidad, compatibilidad) |
| Técnica | Cómo se diseñan los casos (caja negra, caja blanca, basadas en experiencia) |

Una prueba estática encuentra defectos sin ejecutar el sistema. Una prueba dinámica provoca fallas y las registra. El guard de React no reemplaza la prueba de la API: una ruta escondida en el menú puede seguir viva en el backend.

ISO/IEC 25010 mide la calidad del producto. ISO/IEC 27001 orienta controles de seguridad de la información. No se intercambian en el texto.

### 2.4 Normas que el equipo ya usa

| Norma | Para qué se cita | Cuándo no alcanza |
|-------|------------------|-------------------|
| ISO/IEC 25010 | Adecuación funcional, desempeño, seguridad, usabilidad, compatibilidad, fiabilidad | No reemplaza una ley chilena |
| ISO/IEC 27001 | Controles: acceso, criptografía, registro, respaldo | No es un certificado del producto |
| ISO/IEC/IEEE 29119 | Diseño, ejecución y evidencia de la prueba | No describe el defecto clínico |
| Ley 20.584 | Derechos del paciente y ficha clínica | No cubre sola el secreto de la clave |
| Ley 19.628 | Datos personales; cuidado de la clave y de la ficha | No fija el formato del examen |
| DS 41 | Ficha clínica electrónica: conservación, seguridad, registro | No sustituye la prueba de rendimiento |
| Ley 21.719 | Horizonte de protección de datos | No se presenta como norma ya exigible si el ERS no la pide |

Regla del equipo: una cita por hallazgo, ligada al resultado. Sin relleno.

### 2.5 Principios de prueba que ya aparecen en los informes

El material de la unidad pide priorizar por riesgo, porque probar todo no es posible. Las pruebas muestran defectos; no demuestran que el sistema esté limpio. Repetir siempre los mismos casos deja de encontrar fallas nuevas. Un sistema de salud no se juzga como un sitio informativo. Un producto sin defectos que no le sirve al paciente sigue siendo un mal producto.

En dos semanas de ET no es realista el estudio con cinco adultos mayores que menciona el ERS. Ninna documenta una revisión heurística y escribe, como limitación, que no sustituye ese estudio. No se inventan usuarios ni puntajes.

### 2.6 Herramientas del semestre, y quién las sostiene

| Prueba | Herramienta | Dueño en el semestre y en esta ET |
|--------|-------------|-----------------------------------|
| Funcional de interfaz | Selenium | Nicolás |
| Funcional de API | Swagger, curl o Postman | Nicolás |
| Inyección SQL | SQLMap sobre login y búsqueda | Nicolás |
| Carga | JMeter | Ari |
| Análisis dinámico | OWASP ZAP | Ari |
| Almacenamiento de claves | John the Ripper, solo sobre copia de laboratorio | Ari |
| Fuerza bruta de login | Script acotado al contenedor local | Ari |
| Análisis estático | SonarQube en frontend y backend | Skarlett |
| Tráfico | Wireshark en localhost | Nicolás (una sesión) y Ari (durante la carga) |
| Usabilidad | Pauta heurística | Ninna |
| Matriz, plan, informe, guion | — | Ninna |

“Estrés” o “DDoS” en el pizarrón de clase significa prueba de carga controlada con JMeter sobre Docker local. No es un ataque a terceros.

---

## 3. El producto

### 3.1 Qué hace Cuidarte+

Plataforma web para centros de salud. Gestiona pacientes, exámenes médicos y documentos clínicos.

| Perfil | Qué puede hacer |
|--------|-----------------|
| Visitante | Solo el registro. No ve información clínica |
| Paciente | Ve y descarga lo suyo |
| Médico | Registra pacientes y exámenes. Ve la ficha de los pacientes |
| Administrador | Supervisa, audita y administra usuarios y datos |

El sistema trata datos sensibles de salud: alergias, enfermedades, diagnósticos, tratamientos. Un fallo de acceso, de conservación o de secreto no es solo un bug de interfaz. En el semestre el equipo subió la severidad cuando el dato afectado era la ficha (Ley 20.584 y DS 41). Ese criterio sigue vigente para clasificar lo que se confirme en esta ET.

### 3.2 Cómo está construido

Aplicación en tres piezas, las dos carpetas locales:

| Capa | Tecnología |
|------|------------|
| Frontend | React (SPA), Vite, MUI, React Router |
| API | Node.js, Express, JWT, Swagger |
| Datos | PostgreSQL. Documentos clínicos referidos desde la base; el ERS pide storage interno |

Se levanta con Docker Compose. En este paquete, con `.env` cargado:

| Servicio | Dónde |
|----------|--------|
| Frontend | http://localhost:3334 |
| API | http://localhost:4445 |
| Swagger | http://localhost:4445/docs |
| PostgreSQL | `localhost:15443`, base `cuidarteplus` |

Si el `.env` no se carga, Compose puede caer a otros puertos. El README del docente de la raíz menciona 3333. En la bitácora se anota el puerto que quedó publicado de verdad. Cada integrante arma su `.env` en local a partir de `.env.example`.

### 3.3 Requisitos que mandan el plan de esta ET

Fuente de trabajo: el resumen ya hecho en `docs/ET/00_Analisis_Encargo.md`, sección 3, leído del ERS v2.0. Alcance: pacientes, exámenes, documentos clínicos y auditoría.

Funcionales a cubrir:

- **RF-1** login con `nombre_usuario` y contraseña; logout que revoque el token.
- **RF-2** registro como paciente; búsqueda, alta, edición y lectura de pacientes (médico o admin); listado, edición de roles y baja de usuarios (admin).
- **RF-3** alta, edición y baja de exámenes por el médico. La baja debe ser lógica y pedir confirmación.
- **RF-4** el paciente ve y descarga lo suyo; tipos PDF, DOC, PPT, JPG y PNG; archivo en storage interno referenciado en la base. Subida y descarga en no más de 10 s.
- **RF-5** auditoría de altas, ediciones, bajas, subidas y descargas.

No funcionales que fijan aceptación:

- **NFR-SEG-1 a 9:** TLS, bcrypt, cifrado en reposo, autorización en backend, protección ante CSRF, XSS y SQLi, logs seguros, respaldo, protección de datos personales, JWT.
- **NFR-PERF-1 a 3:** CRUD bajo 300 ms, portada bajo 2 s, 200 concurrentes.
- **NFR-USAB-1 a 4:** lectura para adultos mayores, flujos claros, ayuda, y entrar al paciente antes de ver sus exámenes.
- **NFR-DIS-1 y 2:** 99,5 % mensual y ventana de mantenimiento.
- **NFR-COMPAT-1 y 2:** últimas dos versiones de Chrome, Firefox, Safari y Edge; layout de móvil y tablet.
- Política de clave del ERS: 12 caracteres, con mayúscula, minúscula, número y símbolo.
- Reglas de negocio: el paciente solo lee (RB-1); el admin escribe (RB-2); el médico ve la ficha de cualquier paciente (RB-3).

Hay una tensión dentro del ERS: la sección 2.2 pide varios archivos por examen y RF-4.3 habla de un documento por registro. El caso de prueba deja esa ambigüedad escrita.

---

## 4. Equipo y continuidad de roles

El rol de cada persona no cambió cuando cambió el encargo. Cambió el entregable.

| Integrante | Sigue a cargo de | En el semestre entregó | En esta ET entrega |
|------------|------------------|------------------------|--------------------|
| **Nicolás** | Auth, sesión, RBAC, auditoría, Selenium, SQLMap, tráfico de una sesión | Fixes de acceso y suite de interfaz; retest de inyección | Casos y ejecución funcional; suite UI; inyección; captura de sesión |
| **Ari** | Rendimiento, ZAP, hashes, cabeceras, fuerza bruta, compatibilidad, tráfico bajo carga | JMeter, ZAP, John, quitar el delay artificial | JMeter contra el umbral del ERS (200); ZAP; John; CORS y headers; tiempos de archivo |
| **Skarlett** | SonarQube, logs, TLS, respaldo, lectura normativa, mantenimiento | SAST, errores 500, diagrama de controles, plan de mantenimiento | Informe SAST de esta versión; ficha TLS, reposo y backup; plan de mantenimiento; diagrama |
| **Ninna** | Matriz, plan, informe, dictamen o conclusiones, guion | Planillas, KPIs, informe y guion de defensa | Clasificación del ERS, plan de pruebas, usabilidad heurística, PDF de 9 apartados y PPT de 10 min |

Ramas sugeridas en esta ET: `nicolas/et-funcional` · `ari/et-nofuncional` · `skarlett/et-sast` · `ninna/et-informe`.

Ítems de Ninna en el tablero: ET-01 matriz, ET-02 plan, ET-16 usabilidad, ET-17 informe, ET-18 guion. ET-19 (propuestas) lo escribe cada dueño y Ninna lo integra. El paso a paso está en `docs/ET/Ninna/BACKLOG.md`.

Definición de hecho de cualquier ítem operativo de esta ET:

1. Evidencia en una carpeta propia (`Evidencias/ET-xx`), con fecha.
2. Bitácora de una página: qué se probó, qué salió, qué hipótesis quedó confirmada o descartada.
3. Aviso a Ninna con la ruta, el código de requisito y el resultado.
4. Si el hallazgo es de seguridad o de norma, una línea de las normas de la sección 2.4.
5. No subir `.env`, capturas con claves ni dumps de hashes.

Calendario de trabajo escrito el 5 de diciembre de 2026, para una entrega en las semanas 17 y 18:

| Ventana | Foco |
|---------|------|
| 5–7 dic | ET-00 (baseline; coordina Nicolás) y esqueleto de ET-01 |
| 8–11 dic | Diseño y ejecución: ET-03 a ET-14 y ET-16 |
| 12–14 dic | Cierre de evidencias, ET-15 y handoff a Ninna |
| 15–16 dic | ET-17 y ensayo de ET-18 |

IE7 (plan escrito) e IE8 (trazabilidad en la defensa) pesan 24 %. No se dejan para el final. El detalle de la rúbrica está en `docs/ET/00_Analisis_Encargo.md`, sección 1.3.

---

## 5. Entregas anteriores

Los nombres EP se repiten. EV3 y EV5-6 hablaron las dos de “EP5 / EP6”. Para no mezclar informes, se cita el ciclo (EV1, EV2, EV3, EV5-6), no solo el número EP.

### 5.1 Mapa del semestre

| Ciclo | Qué pidió el ramo | Qué hizo el equipo | Peso que consta en sus papeles |
|-------|-------------------|--------------------|--------------------------------|
| **EV1** | Evaluación Parcial Nº 1. Título de trabajo: diseñar un plan de pruebas seguro, legal y normativo | Plan, casos CP-01…CP-06, primera lectura de ZAP y de JMeter, hallazgos tempranos HALL-01…HALL-05 | 17 % en la portada de ese informe |
| **EV2** | EA2: ejecutar, evidenciar y dictaminar. Informe EP3 y presentación EP4 | Incidentes INC-01…INC-17, bitácoras, dictamen **No certificado** | El resumen de Unidad 2 anota EP3 grupal 12 % y EP4 individual 28 % |
| **EV3** | Ciclo intermedio. Formato preliminar de informe EP5 | Empezar a remediar lo que el dictamen pidió, y retestear. Selenium pasa a obligatorio. JMeter apunta a 5000 usuarios | La rúbrica oficial de ese ciclo llegó como preliminar |
| **EV5-6** | Examen de mitigación. Informe EP5 (6 apartados) y defensa EP6 | Corregir, retestear y documentar before/after. Mínimo 5 incidentes, al menos 1 crítico | Rúbrica de ese examen: IE1 30 %, IE3 14 %, IE5 24 %, IE7 20 %, IE9 12 % |
| **ET (este repo)** | Evaluación Final Transversal, caso B | Evaluar el código nuevo y proponer mejoras. Informe de 9 apartados y defensa de 10 min | Encargo 8 % grupal. Presentación 32 % individual |

En EV1 el reparto de la portada era otro: Skarlett armaba normativa y cobertura, Nicolás la estrategia y los casos, Ari apoyaba el plan, Giannina apoyaba norma y revisión. Desde EV2 el reparto de la sección 4 es el que sigue vigente.

### 5.2 EV1 — el plan

Entregable: informe de plan de pruebas, formato Arial 12 en títulos y Arial 11 en el cuerpo, interlineado 1,5, justificado. El equipo diseñó la estrategia antes de cerrar un dictamen. El alcance de esa evaluación dejaba fuera un pentest certificado, una certificación WCAG formal, una auditoría legal externa y una medición larga del 99,5 % de disponibilidad.

Dejó la línea base que EV2 después formalizó: ambiente Docker, casos funcionales y de seguridad, un escaneo ZAP y una corrida JMeter con un delay artificial de 5 segundos en la API. Ese delay más tarde fue INC-04.

### 5.3 EV2 — descubrir y evidenciar

Objetivo: detectar, guardar evidencia y dictaminar. El código, en general, no se corregía dentro del ciclo de prueba.

Dictamen de esa etapa: **No certificado** mientras INC-01 siguiera abierto. El camino que el equipo escribió hacia “Certificado con reservas” era cerrar INC-01, INC-02 e INC-07, y dejar fecha para el resto de los graves.

Severidad usada: Crítico, Grave, Moderado, Leve. El criterio del equipo: la severidad sube si el dato afectado es la ficha clínica.

Inventario de trabajo de EV2. INC-08 e INC-12 quedaron sin título cerrado en la tabla de criticidad; no se inventa el texto aquí.

| ID | Título en los papeles del equipo | Severidad de trabajo | Dueño principal en el ciclo de mitigación |
|----|----------------------------------|----------------------|------------------------------------------|
| INC-01 | Contraseñas en texto plano | Crítico | Nicolás (código), Ari (retest de hashes) |
| INC-02 | Secreto JWT en el repositorio, con un respaldo fijo en código | Grave | Nicolás |
| INC-03 | El logout no invalida el JWT | Grave | Nicolás |
| INC-04 | `delayMiddleware(5000)` en la API | Grave | Ari |
| INC-05 | CORS abierto y cabeceras de seguridad ausentes | Moderado | Ari |
| INC-06 | Errores 500 que devuelven el mensaje interno en `glosa` | Moderado en EV2; el inventario posterior lo trata como Grave | Skarlett |
| INC-07 | `/roles` sin exigir un administrador autenticado | Grave | Nicolás |
| INC-09 | Borrado físico de usuario y de examen, no baja lógica | Grave (subido por DS 41 y Ley 20.584) | Nicolás en el seguimiento de bajas |
| INC-10 | Política de clave débil y semillas triviales de laboratorio | Grave, leído junto a INC-01 | Ari |
| INC-11 | Dependencias vulnerables (`npm audit`) | Moderado | Skarlett, si había cifra de Sonar |
| INC-13 | Descarga de documentos sin auditoría | Grave | Nicolás |
| INC-14 | `POST /auditoria` inserta sin una política clara de quién puede escribir | Grave | Nicolás |
| INC-15 | DOC y PPT rechazados, contra el ERS de entonces | Moderado | Nicolás |
| INC-16 | Documentos guardados de una forma distinta al storage que pedía el ERS | Moderado | Nicolás |
| INC-17 | Disponibilidad NFR-DIS-1 y 2 no demostrable en el laboratorio | Moderado | Ari |

Controles que en EV2 el equipo informó como que sí respondían: el backend rechazaba escrituras del paciente, el acceso a exámenes o pacientes ajenos, y las peticiones sin token.

### 5.4 EV3 — el puente hacia la mitigación

EV3 no reemplazó a EV2. Tomó el dictamen “No certificado” y lo convirtió en un plan de corrección. El informe preliminar ya pedía seis apartados: introducción, criterios de calidad, plan, diseño de casos, ejecución y propuesta de mejora. En ese ciclo la propuesta de mejora significaba remediación aplicada y retest, no solo una idea.

Prioridad P0 acordada: INC-01, INC-02, INC-03, INC-04, INC-07, INC-13, INC-14.  
P1: CORS y cabeceras, no exponer el error interno, intento de TLS o evidencia de tráfico en claro con la limitación escrita, cifrado en reposo o un plan con fecha.  
P2: el resto, documentado como pendiente, sin bloquear el primer cierre.

Selenium pasó a obligatorio. JMeter dejó la corrida corta con delay y pasó a un intento documentado de 5000 usuarios. Wireshark entró donde aportara evidencia de tráfico.

### 5.5 EV5-6 — mitigar

Fase escrita en el análisis del equipo: **mitigar**. Mínimo cinco defectos corregidos y retesteados, uno de ellos crítico (INC-01). Selenium obligatorio. JMeter hasta 5000 usuarios concurrentes, sobre el laboratorio local. ZAP, SonarQube, SQLMap, fuerza bruta y Wireshark según el caso.

Mínimo de ese examen:

| INC | Acción acordada | Dueño |
|-----|------------------|-------|
| INC-01 | bcrypt y política de clave | Nicolás |
| INC-02 | Secreto JWT solo en el entorno | Nicolás |
| INC-03 | Logout que revoque el token | Nicolás |
| INC-04 | Quitar el delay de 5 segundos | Ari |
| INC-07 | `/roles` exige JWT y rol admin | Nicolás |

Meta recomendada, además: auditar descargas (INC-13), restringir `POST /auditoria` (INC-14), acotar CORS (INC-05) y no devolver `err.message` al cliente (INC-06).

Lo que los handoffs de ese ciclo dejan escrito, y que no hay que convertir en dictamen de esta ET:

- INC-01 e INC-02 quedaron marcados **Verificado** en el handoff de Skarlett (bcrypt en las rutas de usuario, secreto JWT fuera del repo, PR #14). El retest de John de Ari, de fines de noviembre, vio hashes bcrypt.
- INC-06 quedó **Verificado** en ese mismo handoff: el cliente deja de recibir el error de PostgreSQL.
- INC-07 quedó **mitigado**.
- El mismo handoff mantiene el dictamen de trabajo en **No certificado** por restos: secreto de Postgres todavía leído en `db.js` en el corte de Sonar, `GET /files/documentos` público en ese corte, y laboratorio sin TLS.
- El guion de Skarlett de esa defensa dice “Certificado con reservas”, no certificación plena, por el secreto de la base y porque un Quality Gate verde no equivale a un producto seguro.

Esas dos frases conviven en los papeles de EV5-6. Este archivo no elige una. La ET no hereda ninguna de las dos.

El informe de EV5-6 tenía seis apartados. El apartado 6 eran correcciones hechas y retesteadas. El informe de esta ET tiene nueve apartados, y el apartado 7 son propuestas.

---

## 6. Esta ET, leída desde el semestre

La ET es una iteración nueva de control de calidad, seguridad, normativa y legal sobre Cuidarte+, después de los cambios que el enunciado describe. Hay que comprobar ese relato.

### 6.1 Qué se entrega

| Pieza | Peso | Formato |
|-------|------|---------|
| Encargo (informe) | 8 % grupal | PDF en AVA. Nombre por confirmar: `ET_SECCION_GRUPO_X.pdf` |
| Presentación | 32 % individual | 10 minutos de grupo y 5 de preguntas |

El informe tiene nueve apartados: introducción y contexto; clasificación de requerimientos; ajustes del plan de pruebas; diseño de casos; ejecución; resultados y evidencias; propuesta de mejora; conclusiones; anexos.

La presentación tiene seis bloques: introducción; reajustes de la estrategia; reajustes de las pruebas; incidentes funcionales, no funcionales, normativos y legales; resumen de propuestas; conclusión de calidad, seguridad y cumplimiento. La nota es individual: cada persona responde el bloque que ejecutó.

Formato escrito en el análisis de la ET: títulos Arial 14, cuerpo Arial 11, interlineado 1,5, márgenes normales, portada con nombre completo, carrera, sección, docente y fecha. Redacción formal.

### 6.2 Hipótesis de este código

Son lecturas del 5 de diciembre de 2026 sobre **esta** carpeta. No son incidentes. El detalle y el dueño están en `docs/ET/00_Analisis_Encargo.md`, sección 4. Resumen para no buscar el número INC equivalente:

| ID | Lectura corta | Se parece a un INC del semestre, y aun así se prueba de nuevo |
|----|---------------|----------------------------------------------------------------|
| H1 | La contraseña se compara y se guarda en claro | INC-01 |
| H2 | No hay logout ni refresh | INC-03 |
| H3 | La clave pide 6 caracteres, no 12 con complejidad | INC-10 |
| H4 | El JWT tiene respaldo fijo y el valor aparece en archivos del paquete | INC-02 |
| H5 | CORS abierto a cualquier origen | INC-05 |
| H6 | Varios 500 devuelven el mensaje interno | INC-06 |
| H7 | `/roles` no corta si falta un admin | INC-07 |
| H8 | `POST /auditoria` inserta con un token válido, sin limitar el texto | INC-14 |
| H9 | Las bajas son `DELETE` físico | INC-09 |
| H10 | La carga acepta solo PDF | INC-15 |
| H11 | `/files/documentos` publica el storage sin revisar rol | El resto de archivos públicos del handoff de EV5-6 |
| H12 | HTTP en Compose; no se ve cifrado en reposo ni una política de respaldo distinta del dump | TLS y reposo, que en el semestre quedaron abiertos |
| H13 | `/tipo-examen` responde sin autenticación | Control de acceso en backend |
| H14 | Pacientes y exámenes no están guardados por rol en el router | RB-1 |
| H15 | El umbral de esta ET es 200 usuarios y 300 ms | No es el ensayo de 5000 |

La columna del medio es solo una ayuda de memoria. En el informe de la ET se escribe H, o el identificador de hallazgo que el equipo abra con evidencia de este repositorio. No se escribe INC-01 como si el defecto ya estuviera cerrado o ya estuviera confirmado.

### 6.3 Cómo se cuenta el resultado

Cada caso termina en uno de estos estados: cumple, parcial, no cumple, no ejecutado. Una hipótesis termina confirmada o descartada. Si falta el handoff, la sección del informe queda en pendiente de evidencia. No se rellena con el resultado del semestre.

---

## 7. Reglas para las personas y para las IA

Quien redacte, pruebe o responda en este repositorio sigue estas reglas.

1. **Separar los dos códigos.** Una afirmación sobre “el sistema” dice si habla del semestre o de esta ET. Si no lo dice, se entiende que habla de esta ET.
2. **No traer cifras.** Un tiempo, un porcentaje de Sonar, un pass rate de Selenium o un dictamen solo entra si la evidencia está en este repositorio, con ruta y fecha.
3. **No renumerar.** H1…H15 se mantienen hasta que el dueño abra un hallazgo con evidencia. El parecido con un INC se puede mencionar como antecedente del semestre, en una frase, y después se muestra la prueba de esta versión.
4. **No completar huecos.** Si un handoff no llegó, se escribe pendiente. No se inventan usuarios, puntajes de usabilidad ni un estudio con adultos mayores.
5. **No subir secretos.** Nada de `.env`, claves de laboratorio, capturas donde se lea una contraseña, ni dumps de hashes.
6. **Citar la norma que corresponde al hecho.** 25010 para la cualidad del producto. 27001 para el control. 29119 para la prueba. 20.584, 19.628 o DS 41 cuando el dato es clínico o personal.
7. **El apartado 7 son propuestas.** No se describe un parche como hecho si no hubo retest en este árbol.
8. **Fuente vigente de la ET.** Ante una duda de alcance, umbral, dueño o formato, se abre `docs/ET/00_Analisis_Encargo.md`, el backlog de la persona y el ERS v2.0. Este archivo da el contexto; no los reemplaza.
9. **El README raíz no define el caso.** Ignorar la frase “Caso A” de ese README mientras el paquete del equipo y el ERS digan caso B.
10. **Laboratorio local.** Las pruebas de carga, de fuerza bruta y de análisis dinámico corren contra el Docker de este proyecto. No contra un sistema de terceros.

### Handoff hacia Ninna

Al cerrar un ítem, un markdown corto con: ID y fecha, requisito del ERS, resultado, hipótesis confirmada o descartada, ruta de la evidencia, propuesta de una o dos frases para el apartado 7, y la limitación si la hubo.

---

## 8. Dónde está cada cosa

### En este repositorio

| Ruta | Qué es |
|------|--------|
| `docs/contexto/` | Este contexto. Empezar por el `README.md` de la carpeta |
| `docs/contexto/entregables/` | Informes, presentaciones, guiones, matrices y planillas de EV1, EV2 y EV5-6. Índice en `entregables/README.md` |
| `docs/contexto/respaldo/` | Guías de ISY1102 y markdown de trabajo del semestre. Índice en `respaldo/README.md` |
| `docs/ET/00_Analisis_Encargo.md` | Encargo, rúbrica, requisitos, hipótesis, roles, ambiente |
| `docs/ET/00_Backlog_Equipo.md` | Tablero ET-00…ET-19, dependencias, calendario |
| `docs/ET/Ninna/BACKLOG.md` | Matriz, plan, usabilidad, informe y guion |
| `docs/ET/Nicolas/BACKLOG.md` | Funcional, Selenium, SQLMap, sesión |
| `docs/ET/Ari/BACKLOG.md` | Carga, ZAP, claves, CORS, compatibilidad |
| `docs/ET/Skarlett/BACKLOG.md` | Sonar, TLS, logs, respaldo, mantenimiento |
| `FRONTEND/`, `BACKEND/`, `docker-compose.yml` | El código que se evalúa |
| `.env.example` | Variables. El `.env` real no se versiona |

### En el proyecto del semestre (solo en el equipo de Giannina)

No forma parte de este git. Sirve si hay que recordar cómo se evidenció algo. No sirve como resultado de la ET.

| Ruta relativa a `Cuidarte Mas` | Qué es |
|--------------------------------|--------|
| `docs/Contenido Academico/` | Guía unificada y resumen de la Unidad 2 |
| `docs/Evaluaciones/EV1/` | Plan de pruebas y línea base |
| `docs/Evaluaciones/EV2/` | Descubrimiento, incidentes, dictamen No certificado |
| `docs/Evaluaciones/EV3/` | Plan de remediación intermedio |
| `docs/Evaluaciones/EV5-6/` | Mitigación, retests, informe y defensa de ese examen |
| `README.md` | Cómo se levantaba ese laboratorio (puertos 3333 / 4444 / 15442) |

---

## 9. Fuentes de este texto

No se releyeron los PDF del docente para redactar esta ficha. Se usaron los markdown que el equipo ya había alineado.

- `Cuidarte Mas/docs/Evaluaciones/EV1/EV1 Entrega/README.md` y la portada de `Informe_Plan_Pruebas_CuidartePlus.md`.
- `Cuidarte Mas/docs/Evaluaciones/EV2/EV2 Entrega/Ari/05_3_Criticidad_Incidentes.md`.
- `Cuidarte Mas/docs/Evaluaciones/EV3/EV3 Entrega/00_Analisis_Encargo_EP5.md` y `README.md`.
- `Cuidarte Mas/docs/Evaluaciones/EV5-6/EV5-6 Entrega/00_Analisis_Encargo_Final.md`, `README.md`, `Skarlett/HANDOFF_SKARLETT.md` y `Skarlett/Guion/EV56-25-Guion-Skarlett.md`.
- `Cuidarte Mas/docs/Contenido Academico/Guia-Unificada-Seguridad-y-Calidad.md` (presentación de la asignatura) y `Resumen-Unidad-2-ISY1102.md` (RA2 y pesos de EP3/EP4).
- `Cuidarte Mas/README.md` (stack y puertos del semestre).
- Este repositorio: `docs/ET/00_Analisis_Encargo.md`, `docs/ET/00_Backlog_Equipo.md`, `docs/ET/README.md`, `docs/ET/Ninna/BACKLOG.md`, `README.md` de la raíz.

Pendiente de confirmar con el documento oficial, no con este archivo: sección y docente en la portada de la ET, autorización vigente del equipo de cuatro, y el texto literal del ERS v2.0 allí donde el análisis del equipo lo resumió.
