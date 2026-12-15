# BACKLOG — Nicolás Barra (ET)

**Rol:** autenticación, sesión, RBAC, auditoría, Selenium, SQLMap y tráfico de una sesión.  
**Tablero:** [`../00_Backlog_Equipo.md`](../00_Backlog_Equipo.md)  
**Análisis:** [`../00_Analisis_Encargo.md`](../00_Analisis_Encargo.md)  
**Rama:** `nicolas/et-funcional`

Estándares: ISO/IEC 25010, ISO/IEC 27001 (acceso y registro), ISO/IEC/IEEE 29119. Leyes 20.584, 19.628 y DS 41 cuando el caso toque la ficha o la clave.

El guard de React no cuenta como autorización. La prueba de rol se hace contra la API.

---

## Checklist

- [x] ET-00 Baseline y humo por rol
- [x] ET-03 Casos funcionales y de acceso
- [x] ET-04 Selenium
- [x] ET-05 SQLMap
- [x] ET-06 Wireshark de sesión
- [x] Handoff a Ninna
- [x] ET-19 Propuestas apartado 7 — [`ET-19-Propuestas.md`](./ET-19-Propuestas.md)
- [x] ET-20 RF-2.7 y RF-2.8 por API — corrida oficial 15-12 (`Evidencias/ET-03/resultados_ET03.md`, ET03-06b/c)

---

## ET-00 — Baseline

1. `docker compose up -d --build` en la raíz de este proyecto.
2. Anotar los puertos reales. Con el `.env` local deben ser frontend `3334`, API `4445` y Postgres `15443`.
3. Abrir `http://localhost:4445/docs` y contrastar la colección con las rutas de `BACKEND/src/routes`.
4. Sacar del dump, en local, un usuario admin, uno médico y uno paciente. No pegar las claves en este archivo ni en el remoto.
5. Humo: login de los tres roles, una pantalla de pacientes y una de exámenes. Guardar tres capturas en `Evidencias/ET-00/`.
6. Abrir `Bitacora_Ejecucion.md` en esta carpeta el día que empieces.

**Listo cuando:** el ambiente queda usable para Ari y Skarlett, y las credenciales de laboratorio están solo en tu máquina.

---

## ET-03 — Funcional y control de acceso

Diseña el caso antes de ejecutarlo. Columnas mínimas: código, requisito, rol, entrada, esperado, obtenido, evidencia.

### Auth y sesión (RF-1, NFR-SEG-9)

1. Login correcto e incorrecto (`POST /autenticacion/login`).
2. Buscar logout y refresh. La lectura del 5-dic solo muestra login y registro en `BACKEND/src/routes/auth.js`. Confirmar H2 con una petición, no con el recuerdo del otro proyecto.
3. Después de un supuesto cierre de sesión en la interfaz, repetir un `GET` con el token guardado. Anotar si sigue válido.
4. Revisar vigencia del token y el respaldo de secreto en código (H4). Evidencia: fragmento de código y una respuesta, sin copiar el secreto al informe.

### Registro y usuarios (RF-2)

5. Registro público y rol resultante (el ERS pide paciente por defecto).
6. Admin: listar, editar rol y eliminar usuario (RF-2.6 a RF-2.8).
7. Médico y paciente contra las mismas rutas: esperado 401 o 403.

### Pacientes y exámenes (RF-2.2 a RF-2.5, RF-3, RB-1 a RB-3, NFR-USAB-4)

8. Médico o admin: buscar por RUT, crear, editar y leer un paciente.
9. Paciente: no debe listar ni editar pacientes ajenos. Probar la API aunque el menú esconda la pantalla (H14).
10. Crear un examen solo después de abrir al paciente, como pide el flujo del ERS.
11. Editar examen. Borrar examen, documento, paciente y usuario: el ERS pide baja lógica y confirmación. La lectura del código muestra `DELETE` físico (H9). Confirmar en API y en la pantalla.

### Documentos (RF-4)

12. Subir PDF y un archivo que no sea PDF (DOC, JPG u otro de la lista del ERS). H10: el filtro leído solo nombra PDF.
13. Descarga del paciente sobre su documento, y de otro paciente sobre el mismo id.
14. Pedir el archivo por `/files/documentos` sin token (H11).

### Auditoría y catálogos (RF-5, NFR-SEG-4)

15. Comprobar si crear, editar, borrar, subir y descargar dejan fila en auditoría.
16. `GET /auditoria` como admin, médico y paciente.
17. `POST /auditoria` con un token de paciente y un texto arbitrario (H8).
18. `GET` y `POST /roles` sin token y con token de paciente (H7).
19. `GET /tipo-examen` sin token (H13).

**Listo cuando:** cada caso tiene resultado y las hipótesis de esta lista quedaron confirmadas o descartadas en la bitácora.

---

## ET-04 — Selenium

Automatiza solo flujos ya descritos en ET-03. Mínimo sugerido:

1. Login de paciente y llegada a sus resultados.
2. Login de médico, alta de paciente y alta de examen de ese paciente.
3. Login de admin y apertura de usuarios y de auditoría.
4. Un caso negativo de rol (paciente abre una ruta de admin y no opera).
5. Si el logout existe y revoca, un caso de token rechazado. Si no existe, el escenario queda como hallazgo y no se fuerza un paso que la API no tiene.

Guardar reporte y capturas en `Evidencias/ET-04/`. Avisar a Ninna la tasa de pasos verdes y la duración.

**Listo cuando:** la suite corre de punta a punta contra el Docker de esta ET.

---

## ET-05 — SQLMap

1. Objetivo local: login y la búsqueda de paciente por RUT. No apuntar a otro host.
2. Guardar la salida en `Evidencias/ET-05/`.
3. Conclusión de una frase: explotable, no explotable, o no concluyente, y el requisito NFR-SEG-5.

**Listo cuando:** la salida y la conclusión están archivadas.

---

## ET-06 — Wireshark de una sesión

1. Captura en el puerto real de la API durante un login y un `GET` de exámenes.
2. Mirar si la contraseña y el token viajan en HTTP.
3. Guardar la captura fuera del git si contiene credenciales. En el repo solo deja un txt con el hallazgo, sin el secreto.

**Listo cuando:** Ninna puede citar si el tráfico de esta versión cumple NFR-SEG-1, cruzado con la ficha de Skarlett.

---

## Handoff a Ninna

Un archivo `Handoff_Ninna.md` con la tabla de casos, las hipótesis cerradas, las rutas de evidencia y una propuesta breve por cada no cumplimiento. Esos textos alimentan los apartados 4, 5, 6 y 7.

## Orden

| Bloque | Foco |
|--------|------|
| 1 | ET-00 y aviso al equipo de que el ambiente está arriba |
| 2 | Diseño de ET-03 (aunque sea en una tabla) para destrabar la matriz de Ninna |
| 3 | Ejecución ET-03, SQLMap y Wireshark |
| 4 | Selenium y handoff |
