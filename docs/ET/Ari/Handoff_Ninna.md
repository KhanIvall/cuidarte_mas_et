# Handoff — Ari Araya a Ninna

Fechas: 2026-12-08 (primera ronda) y 2026-12-15 (cierre de pendientes). Ambiente: Docker de esta ET, frontend `http://localhost:3334`, API `http://localhost:4445`. Nada de esto reutiliza cifras de `cuidarte-mas`.

## Resultados para el apartado 6

| Ítem | Requisito | Resultado | Evidencia |
|------|-----------|-----------|-----------|
| ET-10 | NFR-SEG-2 | No cumple. Las contraseñas de laboratorio se guardan en texto plano. El registro rechaza 5 caracteres y acepta 6, y también acepta 12 sin mayúscula, número ni símbolo | `Evidencias/ET-10/resultado.txt` |
| ET-11 | Seguridad / fuerza bruta | No hay bloqueo. Ocho login fallidos siguen en 401 y el login correcto inmediato responde 200 | `Evidencias/ET-11/resultado.txt` |
| ET-09 ZAP | NFR-SEG-5 | No cumple. ZAP 2.17.0, 4 pasadas el 15-12: frontend anónimo, API anónima, API con sesión de médico y API con sesión de paciente. 0 alertas altas y 0 inyecciones (SQLi y XSS en PASS). Frontend: 3 medias (sin CSP, sin anti-clickjacking, sin SRI) y 7 bajas. API: 1 media (CORS `*`) y 3 bajas (X-Powered-By, sin nosniff, Content-Type inesperado) en las tres pasadas | `Evidencias/ET-09/resultado.txt` y los HTML |
| ET-12 | NFR-SEG-5, NFR-COMPAT | CORS abierto (`Access-Control-Allow-Origin: *`, también para un origen ajeno). La respuesta de login no trae `X-Frame-Options` ni `nosniff`, y sí `X-Powered-By`. Compatibilidad: Chrome 158, Edge 158, Chromium 160, Firefox 162 y WebKit 27.2 (motor de Safari) muestran el login y entran a la portada. Sin scroll horizontal. En 390 px el login no pasa a una columna y las tarjetas de la portada quedan apretadas | `Evidencias/ET-12/` |
| ET-08 | RF-4 | Cumple el tope de 10 s en un usuario: subida 0,039 s y descarga 0,029 s para un PDF de 248009 bytes | `Evidencias/ET-08/resultado.txt` |
| ET-07 lectura | NFR-PERF-1, 2 y 3 | Cumple en la corrida con pausa de 300 ms. A 200 usuarios, error 0 %. p95 de `GET /pacientes` 52 ms (umbral 300 ms). p95 de la portada 4 ms (umbral 2 s) | `Evidencias/ET-07/resumen-corrida.txt` |
| ET-07 escritura | NFR-PERF-1, RF-4, NFR-PERF-3 | A 200 usuarios: 0 % de error, pero p95 de 577 a 608 ms en alta, edición y bajas (umbral 300 ms): no cumple. Cumple con 20 y 50 usuarios (p95 24 a 35 ms); a 100 ya pasa los 300 ms. Subida de PDF a 200 usuarios: p95 618 ms, cumple los 10 s | `Evidencias/ET-07/escritura/resultado.txt` y `dashboard-200/` |
| ET-07 red móvil | NFR-PERF-2 | En red celular emulada (Lighthouse, Slow 4G, móvil) la portada muestra contenido a los 5,0 a 5,3 s (FCP/LCP) y carga a los 4,5 s: no cumple los 2 s. En red local sí cumple | `Evidencias/ET-07/red-movil/resultado.txt` |
| Wireshark | NFR-SEG-1 | El tráfico del escalón de 200 es HTTP, sin TLS. Retransmisiones TCP: 0. El pcap se borró porque el cuerpo del login lleva el token | `Evidencias/ET-07/wireshark-200.txt` |
| John | NFR-SEG-2 | No aplica. No hay hashes que cargar | ET-10 |

## Lectura de los gráficos

- G4: en 20, 50, 100 y 200 usuarios el p95 de `GET /pacientes` fue 24, 35, 19 y 52 ms. La línea de 300 ms no se cruza.
- La portada se mantiene en unos pocos milisegundos hasta 200 usuarios en red local.
- Escritura: el p95 de alta (POST) fue 24, 34, 388 y 597 ms en 20, 50, 100 y 200 usuarios. La línea de 300 ms se cruza entre 50 y 100 usuarios. No hay errores en ningún escalón, solo más lentitud. El dashboard HTML del escalón 200 está en `Evidencias/ET-07/escritura/dashboard-200/index.html`.
- Una primera corrida de lectura, sin pausa entre peticiones, se cayó por `java.net.BindException` en el propio JMeter (puertos efímeros de Windows), no por un 500 de la API. Esos `.jtl` están en `Evidencias/ET-07/primera-sin-pausa/`. La corrida que vale para el criterio es la segunda.

## Propuestas para el apartado 7

1. Guardar la contraseña con bcrypt y exigir 12 caracteres con mayúscula, minúscula, número y símbolo (NFR-SEG-2, Ley 19.628).
2. Bloquear el login tras varios fallos consecutivos (ISO/IEC 25010, seguridad).
3. Restringir CORS al origen del frontend y agregar `X-Content-Type-Options`, `X-Frame-Options` y una CSP en las respuestas normales (por ejemplo con helmet en Express y cabeceras en el servidor del frontend). Quitar `X-Powered-By` y la versión en `Server` (ISO/IEC 27001, hardening). ZAP lo confirma.
4. Servir la API por TLS. Hoy Wireshark ve el JSON en claro (NFR-SEG-1). La ficha de Skarlett (ET-14) llega a la misma conclusión: el laboratorio se publica por HTTP.
5. En 390 px, apilar el login en una sola columna y pasar las tarjetas de la portada a 2 columnas o 1 (NFR-COMPAT-2).
6. Para la escritura bajo carga: revisar las consultas de roles y auditoría que se repiten en cada POST/PUT/DELETE (cada petición consulta los roles en la base) y el tamaño del pool de conexiones de Postgres (NFR-PERF-1).
7. Para la red móvil: dividir el bundle (lazy loading), comprimir con gzip/brotli y achicar la imagen del login (NFR-PERF-2).

## Limitaciones

- ZAP no prueba control de acceso entre roles; solo cabeceras, CORS e inyecciones. El ambiente es http local, así que ZAP no evalúa TLS.
- La red móvil es una emulación de Lighthouse (Slow 4G), no una red celular real.
- Safari real no existe para Windows: se probó WebKit (su motor) en el contenedor oficial de Playwright, porque WebKit para Windows no partió en este equipo (falta lcms2-2.dll).
- La "segunda versión" de Chrome/Edge es Chromium 160 de Playwright; no se instalaron versiones antiguas de Chrome ni de Edge.
- JMeter, la API, la base y el frontend corren en el mismo equipo, así que comparten CPU.
- John no corrió porque el hallazgo es la ausencia de hash.
