# Handoff — Ari Araya a Ninna

Fecha: 2026-12-08. Ambiente: Docker de esta ET, frontend `http://localhost:3334`, API `http://localhost:4445`. Nada de esto reutiliza cifras de `cuidarte-mas`.

## Resultados para el apartado 6

| Ítem | Requisito | Resultado | Evidencia |
|------|-----------|-----------|-----------|
| ET-10 | NFR-SEG-2 | No cumple. Las contraseñas de laboratorio se guardan en texto plano. El registro rechaza 5 caracteres y acepta 6, y también acepta 12 sin mayúscula, número ni símbolo | `Evidencias/ET-10/resultado.txt` |
| ET-11 | Seguridad / fuerza bruta | No hay bloqueo. Ocho login fallidos siguen en 401 y el login correcto inmediato responde 200 | `Evidencias/ET-11/resultado.txt` |
| ET-12 | NFR-SEG-5, NFR-COMPAT | CORS abierto (`Access-Control-Allow-Origin: *`, también para un origen ajeno). La respuesta de login no trae `X-Frame-Options` ni `nosniff`, y sí `X-Powered-By`. Chrome 158 y Edge 158 muestran el login. En 390 px el layout no pasa a una columna. Firefox y Safari no ejecutados | `Evidencias/ET-12/` |
| ET-08 | RF-4 | Cumple el tope de 10 s en un usuario: subida 0,039 s y descarga 0,029 s para un PDF de 248009 bytes | `Evidencias/ET-08/resultado.txt` |
| ET-07 | NFR-PERF-1, 2 y 3 | Cumple en la corrida con pausa de 300 ms. A 200 usuarios, error 0 %. p95 de `GET /pacientes` 52 ms (umbral 300 ms). p95 de la portada 4 ms (umbral 2 s) | `Evidencias/ET-07/resumen-corrida.txt` |
| Wireshark | NFR-SEG-1 | El tráfico del escalón de 200 es HTTP, sin TLS. Retransmisiones TCP: 0. El pcap se borró porque el cuerpo del login lleva el token | `Evidencias/ET-07/wireshark-200.txt` |
| ET-09 ZAP | NFR-SEG-5 | No ejecutado. `docker pull` de `ghcr.io/zaproxy/zaproxy:stable` terminó con error de E/S y el disco quedó sin espacio | — |
| John | NFR-SEG-2 | No aplica. No hay hashes que cargar | ET-10 |

## Lectura de los gráficos

- G4: en 20, 50, 100 y 200 usuarios el p95 de `GET /pacientes` fue 24, 35, 19 y 52 ms. La línea de 300 ms no se cruza.
- La portada se mantiene en unos pocos milisegundos hasta 200 usuarios.
- Una primera corrida, sin pausa entre peticiones, se cayó por `java.net.BindException` en el propio JMeter (puertos efímeros de Windows), no por un 500 de la API. Esos `.jtl` están en `Evidencias/ET-07/primera-sin-pausa/`. La corrida que vale para el criterio es la segunda.

## Propuestas para el apartado 7

1. Guardar la contraseña con bcrypt y exigir 12 caracteres con mayúscula, minúscula, número y símbolo (NFR-SEG-2, Ley 19.628).
2. Bloquear el login tras varios fallos consecutivos (ISO/IEC 25010, seguridad).
3. Restringir CORS al origen del frontend y agregar `X-Content-Type-Options`, `X-Frame-Options` y una CSP en las respuestas normales. Quitar `X-Powered-By` (ISO/IEC 27001, hardening).
4. Servir la API por TLS. Hoy Wireshark ve el JSON en claro (NFR-SEG-1). El cruce con la ficha de Skarlett queda pendiente de que ella pegue su ET-14.
5. En el ancho de 390 px, apilar el login en una sola columna (NFR-COMPAT-2).

## Limitaciones

- ZAP no corrió.
- John no corrió porque el hallazgo es la ausencia de hash.
- Un solo usuario en la medición de subida y descarga. La concurrencia medida es login, `GET /pacientes` y la portada.
- Firefox, Safari y la segunda versión de cada navegador no están en este equipo.
