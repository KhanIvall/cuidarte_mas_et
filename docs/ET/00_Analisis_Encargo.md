# 00 — Análisis del encargo ET (caso B)

**Asignatura:** ISY1102 Seguridad y calidad en el desarrollo de software  
**Integrantes:** Ari Araya · Nicolás Barra · Giannina Guerrero (Ninna) · Skarlett Tropan  
**Sistema:** Cuidarte+ (CreaLab), código de `CodigoFuenteETB`  
**ERS de esta iteración:** versión 2.0 del 24-06-2026  
**Repositorio de trabajo:** https://github.com/KhanIvall/cuidarte_mas_et.git

Este documento alinea al equipo. No reemplaza el informe ni la presentación.

---

## 1. Qué pide la evaluación

La ET es una **nueva iteración** de control de calidad, seguridad, normativa y legal sobre Cuidarte+, después de cambios que el enunciado describe así: funcionalidades nuevas, correcciones respecto de la versión anterior y un control de acceso más estricto por roles. Hay que comprobar ese relato contra el ERS v2.0 y contra este código, no darlo por cierto.

| Pieza | Peso | Quién la nota | Formato |
|-------|------|----------------|---------|
| Encargo (informe) | 8% grupal | Rúbrica IE1, IE3, IE5, IE7, IE9, IE11 | `ET_SECCION_GRUPO_X.pdf` en AVA |
| Presentación | 32% individual | Rúbrica IE2, IE4, IE6, IE8, IE10, IE12 | 10 min de grupo + 5 min de preguntas |

La pauta dice equipos de **máximo 3** personas. Este grupo sigue en **4**, como durante el semestre. Confirmar con el docente antes de la defensa. Mientras tanto el trabajo queda repartido entre los cuatro, y los cuatro hablan en la presentación.

### 1.1 Informe (9 apartados)

1. Introducción y contexto (empresa, objetivos, arquitectura).
2. Clasificación de requerimientos (funcionales, no funcionales, seguridad y normativos).
3. Ajustes del plan de pruebas (estrategia, tipos, criterios de aceptación, herramientas, recursos y cronograma).
4. Diseño de casos de prueba (entradas, salidas esperadas y resultado).
5. Ejecución de pruebas (manuales y automatizadas).
6. Resultados, evidencias y capturas, con análisis del hallazgo.
7. Propuesta de mejora (calidad, seguridad o cumplimiento). Son **propuestas**. Un parche solo entra al informe si quedó retesteado y etiquetado como cambio aplicado.
8. Conclusiones sobre calidad, seguridad y cumplimiento.
9. Anexos.

Formato: títulos Arial 14, cuerpo Arial 11, interlineado 1,5, márgenes normales, portada con nombre completo, carrera, sección, docente y fecha. Redacción formal. Confirmar sección y número de grupo para el nombre del PDF.

### 1.2 Presentación (6 bloques, 10 minutos)

1. Introducción.
2. Reajustes de la estrategia y del enfoque del plan.
3. Reajustes de las pruebas efectuadas.
4. Incidentes funcionales, no funcionales, normativos y legales.
5. Resumen de propuestas de mejora.
6. Conclusión de calidad, seguridad y cumplimiento.

La nota es individual: cada persona tiene que poder responder el bloque que ejecutó.

### 1.3 Rúbrica y quién la sostiene

| Indicador | Dónde | Peso | Qué hay que demostrar | Quién lo sostiene en la defensa |
|-----------|--------|------|------------------------|----------------------------------|
| IE1 | Encargo | 12% | Cumplimiento legal y normativo dentro del desarrollo, con ejemplos | Ninna, con la tabla de Skarlett |
| IE2 | Presentación | 12% | Rol de la calidad en el éxito del producto | Ninna |
| IE3 | Encargo | 14% | Importancia conjunta de calidad, seguridad y legalidad | Ninna |
| IE4 | Presentación | 14% | Estrategia de pruebas y por qué incluye seguridad y norma | Ari abre; Ninna cierra el vínculo con el plan |
| IE5 | Encargo | 19% | Clasificar tipos de prueba y su propósito | Ninna redacta; cada dueño aporta sus tipos |
| IE6 | Presentación | 19% | Tipos aplicados, origen e impacto | Nicolás |
| IE7 | Encargo | 24% | Plan de pruebas completo y trazable a requisitos y normas | Ninna |
| IE8 | Presentación | 24% | Ejecución ordenada y trazabilidad requisito → caso → resultado | Nicolás |
| IE9 | Encargo | 19% | Enfoques y herramientas de seguridad y para qué sirven | Ari, Nicolás y Skarlett |
| IE10 | Presentación | 19% | Exponer esas herramientas con un ejemplo real de esta versión | Ari (ZAP) y Skarlett (Sonar) |
| IE11 | Encargo | 12% | Plan de mantenimiento y continuidad de calidad, seguridad y norma | Skarlett |
| IE12 | Presentación | 12% | Comunicar ese plan con estándares o buenas prácticas | Skarlett |

IE7 e IE8 pesan 24%. El plan escrito y la historia de trazabilidad no pueden quedar para el final.

---

## 2. Qué cambia respecto del semestre

| En `cuidarte-mas` | En esta ET |
|-------------------|------------|
| Ciclos de descubrir y después mitigar | Evaluar **esta** entrega y proponer mejoras |
| Umbral de estrés pedido en clase: 5000 usuarios | El ERS v2.0 fija **200 concurrentes**, CRUD simple &lt; 300 ms y portada &lt; 2 s |
| Incidentes INC-01… con evidencias ya cerradas | Hipótesis H1…H15 de **este** árbol. Se confirman o se descartan con una prueba |
| Informe de 6 apartados del examen parcial | Informe de **9** apartados de la ET |
| Puertos 3333 / 4444 / 15442 | Con el `.env` de este paquete: **3334 / 4445 / 15443** |

Se mantiene la forma de trabajar: evidencia archivada, bitácora, una línea de norma por hallazgo de seguridad, y handoff a Ninna con rutas de archivos.

---

## 3. Requisitos que mandan el plan

Fuente: ERS v2.0. El alcance es pacientes, exámenes, documentos clínicos y auditoría. Roles: administrador, médico, paciente y visitante (solo registro).

Funcionales a cubrir en casos de prueba:

- **RF-1** login con `nombre_usuario` y contraseña; logout que revoque el token.
- **RF-2** registro como paciente; búsqueda, alta, edición y lectura de pacientes (médico o admin); listado, edición de roles y baja de usuarios (admin).
- **RF-3** alta, edición y baja de exámenes por el médico. La baja debe ser lógica y pedir confirmación.
- **RF-4** el paciente ve y descarga lo suyo; tipos PDF, DOC, PPT, JPG y PNG; archivo en storage interno referenciado en la base. Subida y descarga en no más de 10 s.
- **RF-5** auditoría de altas, ediciones, bajas, subidas y descargas.

No funcionales que fijan el criterio de aceptación:

- **NFR-SEG-1 a 9:** TLS, bcrypt, cifrado en reposo, autorización en backend, protección ante CSRF/XSS/SQLi, logs seguros, respaldo, protección de datos personales, JWT.
- **NFR-PERF-1 a 3:** CRUD &lt; 300 ms, portada &lt; 2 s, 200 concurrentes.
- **NFR-USAB-1 a 4:** lectura para adultos mayores, flujos claros, ayuda, y entrar al paciente antes de ver sus exámenes.
- **NFR-DIS-1 y 2:** 99,5% mensual y ventana de mantenimiento.
- **NFR-COMPAT-1 y 2:** últimas dos versiones de Chrome, Firefox, Safari y Edge; layout de móvil y tablet.
- Política de clave del ERS: 12 caracteres, con mayúscula, minúscula, número y símbolo.
- Reglas de negocio: el paciente solo lee (RB-1); el admin escribe (RB-2); el médico ve la ficha de cualquier paciente (RB-3).

Hay una tensión dentro del propio ERS: la sección 2.2 pide varios archivos por examen y RF-4.3 habla de un documento por registro. El caso de prueba debe dejar esa ambigüedad escrita, no resolverla en silencio.

---

## 4. Hipótesis de lectura (5-dic-2026)

Son observaciones del código de esta carpeta. **No son incidentes** hasta que el dueño las reproduzca y guarde la evidencia. No usar números INC del otro repositorio.

| ID | Lectura | Requisito | Dueño de la comprobación |
|----|---------|-----------|---------------------------|
| H1 | Login compara la contraseña en claro y el registro la guarda tal cual | NFR-SEG-2 | Ari (almacenamiento) y Nicolás (flujo de login) |
| H2 | No hay endpoints de logout ni de refresh token | RF-1.2, interfaz 3.1.2 | Nicolás |
| H3 | El registro exige mínimo 6 caracteres, no 12 con complejidad | Restricción de clave | Ari |
| H4 | El JWT usa variable de entorno con respaldo fijo en código; el valor también está en archivos del paquete | NFR-SEG-9 | Nicolás |
| H5 | CORS queda abierto a cualquier origen | NFR-SEG-5 | Ari |
| H6 | Varios `500` devuelven `glosa` con el mensaje interno | NFR-SEG-6 | Skarlett |
| H7 | `POST` y `GET /roles` no cortan la petición si falta un admin | NFR-SEG-4 | Nicolás |
| H8 | `POST /auditoria` inserta si hay un token válido, sin limitar el texto | RF-5 | Nicolás |
| H9 | Las bajas de pacientes, exámenes, documentos y usuarios son `DELETE` físico | RF-3.3 | Nicolás |
| H10 | El filtro de carga acepta solo PDF | RF-4.3 | Nicolás |
| H11 | `/files/documentos` publica el storage sin revisar rol | RF-4, NFR-SEG-4 | Nicolás |
| H12 | Compose expone HTTP; no se ve cifrado en reposo ni una política de respaldo distinta del dump inicial | NFR-SEG-1, 3 y 7 | Skarlett |
| H13 | `/tipo-examen` responde sin autenticación | NFR-SEG-4 | Nicolás |
| H14 | En el router, pacientes y exámenes no están guardados por rol; auditoría y usuarios sí | RB-1, NFR-USAB-4 | Nicolás (API y rutas) y Ninna (recorrido de pantalla) |
| H15 | El criterio de carga de esta ET es 200 usuarios y 300 ms, no el ensayo de 5000 del examen anterior | NFR-PERF-3 | Ari |

El guard de React no sustituye la prueba de API. Una ruta escondida en el menú puede seguir existiendo en el backend.

---

## 5. Roles

Misma continuidad del semestre. Cambia el encargo, no la especialidad.

| Integrante | Sigue a cargo de | Entregable de esta ET |
|------------|------------------|------------------------|
| **Nicolás** | Auth, sesión, RBAC, auditoría, Selenium, SQLMap, tráfico de una sesión | Casos y ejecución funcional; suite UI; inyección; captura de sesión |
| **Ari** | Rendimiento, ZAP, hashes, cabeceras, fuerza bruta, compatibilidad, tráfico bajo carga | JMeter contra el umbral del ERS; ZAP; John; CORS/headers; tiempos de archivo |
| **Skarlett** | SonarQube, logs, TLS, respaldo, lectura normativa, mantenimiento | Informe SAST; ficha TLS/reposo/backup; plan de mantenimiento; diagrama de controles |
| **Ninna** | Matriz, plan, informe, guion | Clasificación del ERS, plan de pruebas, usabilidad heurística, PDF y PPT |

---

## 6. Herramientas

| Prueba | Herramienta | Dueño |
|--------|-------------|-------|
| Funcional de interfaz | Selenium (flujos críticos por rol) | Nicolás |
| Funcional de API | Swagger, curl o Postman | Nicolás |
| Inyección SQL | SQLMap sobre login y búsqueda | Nicolás |
| Carga | JMeter, rampa hasta 200 usuarios | Ari |
| Análisis dinámico | OWASP ZAP, anónimo y con sesión | Ari |
| Almacenamiento de claves | John the Ripper, solo sobre copia de laboratorio | Ari |
| Fuerza bruta de login | Script acotado al contenedor local | Ari |
| Análisis estático | SonarQube en frontend y backend | Skarlett |
| Tráfico | Wireshark en localhost | Nicolás (sesión) y Ari (durante JMeter) |
| Usabilidad y accesibilidad | Pauta heurística (teclado, contraste, tamaño, ARIA, orden paciente → examen) | Ninna |

El ERS pide una prueba con 5 adultos mayores. En dos semanas eso no es realista. Ninna documenta una **revisión heurística** y escribe, como limitación, que no sustituye ese estudio. No se inventan usuarios ni puntajes.

---

## 7. Normas para citar cuando el hallazgo lo merezca

- ISO/IEC 25010 (adecuación funcional, desempeño, seguridad, usabilidad, compatibilidad, fiabilidad).
- ISO/IEC 27001, como marco de controles (acceso, criptografía, registro, respaldo).
- ISO/IEC/IEEE 29119 (diseño, ejecución y evidencia de la prueba).
- Ley 20.584 (derechos del paciente y ficha clínica).
- Ley 19.628 (datos personales; el secreto de la clave y el acceso a la ficha).
- Decreto Supremo 41 (ficha clínica electrónica).
- Ley 21.719 como horizonte, no como norma ya exigible si el caso no la pide.

Una cita por hallazgo, ligada al resultado. Sin relleno.

---

## 8. Ambiente

Desde la raíz, con Docker en marcha:

```text
docker compose up -d --build
```

| Servicio | URL o conexión |
|----------|----------------|
| Frontend | http://localhost:3334 |
| API | http://localhost:4445 |
| Swagger | http://localhost:4445/docs |
| PostgreSQL | `localhost:15443`, base `cuidarteplus`, usuario `postgres` |

Esos puertos salen del `.env` de este paquete. Si ese archivo no se carga, Compose cae a 3333 / 4445 / 15443. El README del docente menciona 3333: anotar en la bitácora qué puerto quedó realmente publicado.

Los archivos `.env` no se suben al repositorio. Cada integrante los arma en local. No copiar secretos a los markdown.

---

## 9. Entrada y salida del ciclo

**Entrada:** Docker arriba, ERS v2.0 leído, este análisis y el backlog personal abiertos.

**Salida:**

- Matriz requisito → caso → resultado, sin filas huérfanas.
- Selenium ejecutado sobre los flujos críticos.
- JMeter con el punto de 200 usuarios y la comparación contra 300 ms.
- Evidencia de ZAP, SonarQube y SQLMap.
- Ficha de TLS, reposo y respaldo, aunque el resultado sea “no cumple”, con propuesta.
- Plan de mantenimiento.
- Informe de 9 apartados y presentación de 10 minutos ensayada por los cuatro.

---

## 10. Voces en los 10 minutos

| Min | Quién | Bloque |
|-----|-------|--------|
| 0:00–2:00 | Ninna | Introducción, rol de la calidad y marco legal |
| 2:00–4:00 | Ari | Estrategia reajustada, rendimiento y ZAP |
| 4:00–6:30 | Nicolás | Ejecución y trazabilidad requisito → caso → resultado |
| 6:30–8:30 | Skarlett | Sonar, configuración y plan de mantenimiento |
| 8:30–10:00 | Ninna | Propuestas y conclusión |

En las preguntas, responde quien ejecutó esa prueba.
