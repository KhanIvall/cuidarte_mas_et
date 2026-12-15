# BACKLOG — Ari Araya (ET)

**Rol:** rendimiento, análisis dinámico, almacenamiento de claves, cabeceras, fuerza bruta, compatibilidad y tráfico bajo carga.  
**Tablero:** [`../00_Backlog_Equipo.md`](../00_Backlog_Equipo.md)  
**Análisis:** [`../00_Analisis_Encargo.md`](../00_Analisis_Encargo.md)  
**Rama:** `ari/et-nofuncional`

Estándares: ISO/IEC 25010 (desempeño, seguridad, compatibilidad) e ISO/IEC 27001 (criptografía y hardening).

El criterio de carga de esta ET sale del ERS v2.0: **200 usuarios concurrentes**, CRUD simple bajo 300 ms, portada bajo 2 s, subida y descarga bajo 10 s. El ensayo de 5000 usuarios pertenece al examen anterior y no es el umbral de aceptación aquí.

---

## Checklist

- [x] ET-07 JMeter hasta 200 *(2026-12-08 lectura con pausa de 300 ms; 15-12-2026 escritura bajo carga y portada en red móvil emulada)*
- [x] ET-08 Subida y descarga *(2026-12-08)*
- [x] ET-09 ZAP *(15-12-2026: 4 pasadas, anónimo, médico y paciente; el 08-12 el pull había fallado por disco lleno)*
- [x] ET-10 Política de clave y almacenamiento *(2026-12-08; John no aplica, no hay hash)*
- [x] ET-11 Fuerza bruta *(2026-12-08)*
- [x] ET-12 CORS, cabeceras y compatibilidad *(2026-12-08 Chrome y Edge 158; 15-12-2026 Chromium 160, Firefox 162 y WebKit 27.2 con Playwright)*
- [x] Wireshark durante el escalón de 200 *(2026-12-08; pcap borrado por tokens)*
- [x] Handoff a Ninna

---

## ET-07 — Rendimiento

Esperar el aviso de Nicolás de que ET-00 está arriba. No hace falta quitar un retardo artificial: en esta versión hay que medir primero y registrar si aparece alguno.

1. Plan JMeter no gráfico: login y un GET de lectura (pacientes o exámenes), más la portada del frontend.
2. Rampa 20 → 50 → 100 → 200 usuarios.
3. Por escalón: muestras, promedio, p95, porcentaje de error y throughput.
4. Dashboard HTML desde el `.jtl`.
5. Leer p95 contra 300 ms (NFR-PERF-1) y la portada contra 2 s (NFR-PERF-2). El punto de 200 usuarios es el de aceptación (NFR-PERF-3).
6. Si la máquina aguanta un escalón extra, va como observación, no como criterio del ERS.

Evidencia en `Evidencias/ET-07/`.

**Listo cuando:** la tabla y los gráficos permiten una frase de cumple o no cumple para cada umbral.

---

## ET-08 — Documentos

1. Medir subida de un PDF representativo y su descarga, con el API local.
2. Comparar contra 10 s (criterio de RF-4).
3. Coordinar con Nicolás el caso de tipos no PDF: tú aportas el tiempo; él aporta el control de acceso y el filtro de formato.

**Listo cuando:** hay tiempos fechados y el archivo usado está descrito (peso y tipo), no necesariamente versionado.

---

## ET-09 — ZAP

1. Baseline anónimo sobre frontend y API locales.
2. Segunda pasada con sesión de médico y otra con paciente, si el contexto de ZAP lo permite. Si no, dejar escrito que la pasada autenticada no corrió.
3. Exportar HTML.
4. Tabla: alerta, severidad, requisito ERS, estado. No reutilizar el conteo del otro repositorio.

Evidencia en `Evidencias/ET-09/`.

**Listo cuando:** el reporte es de esta versión y hay al menos una lectura ligada a NFR-SEG-5.

---

## ET-10 — Claves (H1 y H3)

1. Ver en `BACKEND/src/routes/auth.js` y en `validations/auth.js` cómo se compara y cómo se valida la contraseña. Confirmar con un registro de laboratorio y una lectura de la columna en la base.
2. La hipótesis es comparación en claro y mínimo de 6 caracteres. El ERS pide bcrypt y 12 caracteres con mayúscula, minúscula, número y símbolo.
3. Si el valor en base es un hash, correr John sobre una copia local y borrar el archivo de hashes después. Si es texto plano, John no aplica: el hallazgo es la ausencia de hash, y así se informa.
4. No subir hashes ni claves.

Evidencia en `Evidencias/ET-10/` (salida recortada, sin secretos).

**Listo cuando:** H1 y H3 quedaron confirmadas o descartadas, con el requisito NFR-SEG-2 citado.

---

## ET-11 — Fuerza bruta

1. Sobre el login local, una serie corta de claves incorrectas del mismo usuario.
2. Anotar si la API sigue respondiendo 401 sin bloqueo, o si aparece un límite.
3. Relacionar el resultado con la ficha de claves de ET-10.

**Listo cuando:** el conteo está archivado y hay una propuesta (por ejemplo, bloqueo temporal) para el apartado 7.

---

## ET-12 — CORS, cabeceras y compatibilidad

1. Revisar `cors()` en `BACKEND/src/app.js` (H5) y comprobar con dos orígenes: el del frontend y uno ajeno.
2. Anotar presencia o ausencia de `X-Content-Type-Options`, `X-Frame-Options`, `Content-Security-Policy` y de `X-Powered-By`.
3. Matriz corta de compatibilidad: últimas dos versiones disponibles de Chrome y Firefox en este equipo, más un ancho de móvil y uno de tablet. Safari y Edge se ejecutan si están instalados; si no, quedan como no ejecutados con justificación (NFR-COMPAT).

**Listo cuando:** el curl y las capturas responsive están en `Evidencias/ET-12/`.

---

## Wireshark bajo carga

Durante el escalón de 200, una captura en el puerto de la API. Guardar el pcap fuera del git si es pesado o trae tokens. Dejar en `Evidencias/ET-07/` un párrafo: volumen, errores TCP y si el tráfico va en claro. Cruce con Skarlett (TLS).

---

## Handoff a Ninna

Tabla de umbrales, rutas de ZAP, John, headers y JMeter, y una frase de lectura por gráfico. Esos gráficos van al apartado 6.

## Orden

| Bloque | Foco |
|--------|------|
| 1 | ET-10 y ET-12 (no dependen de la rampa) |
| 2 | ET-08 y ET-09 |
| 3 | ET-07, Wireshark del escalón 200 y ET-11 |
| 4 | Handoff |

---

## Cierre de pendientes (2026-12-15)

- **ET-09 ZAP:** hecho. ZAP 2.17.0 (la imagen ya estaba descargada). 4 pasadas: frontend anónimo, API anónima, API con médico y API con paciente (token por replacer de Authorization, sin guardarlo). 0 altas; frontend 3 medias y 7 bajas; API 1 media y 3 bajas por pasada. Lectura ligada a NFR-SEG-5. Ver `Evidencias/ET-09/resultado.txt`.
- **Escritura bajo carga (NFR-PERF-1):** hecho. Plan `Evidencias/ET-07/escritura/ET-07-escritura.jmx` con login, alta, edición, subida de PDF y bajas, 20 → 200 usuarios con pausa de 300 ms. A 200: 0 % de error, p95 577 a 618 ms. No cumple 300 ms para escritura (sí hasta 50 usuarios). La subida cumple los 10 s.
- **Compatibilidad (NFR-COMPAT):** hecho con Playwright: Chromium 160, Firefox 162 y WebKit 27.2 (motor de Safari, en contenedor Linux), anchos 1440, 768 y 390, login y portada. Safari real no se puede en Windows.
- **Red móvil (NFR-PERF-2):** hecho como emulación (Lighthouse móvil, Slow 4G): FCP/LCP 5,0 a 5,3 s. No cumple 2 s en red móvil emulada. Ver `Evidencias/ET-07/red-movil/resultado.txt`.
- Handoff a Ninna actualizado con las cifras nuevas.
