# ET-09 — ZAP

Ejecutado el 2026-12-15 (14:54 a 15:09, hora de Chile) con OWASP ZAP 2.17.0 (imagen ghcr.io/zaproxy/zaproxy:stable, ya descargada en el equipo).

El 2026-12-08 no se pudo: el `docker pull` se cortó por falta de espacio en disco. Hoy la imagen ya estaba en el equipo y corrió sin problemas.

Archivos:
- `zap-anon-frontend.html/.json`: baseline anónimo del frontend (http://localhost:3334).
- `zap-anon-api.html/.json`: escaneo de API anónimo (OpenAPI, pasivo + activo).
- `zap-medico-api.html/.json`: lo mismo, pero con la sesión del usuario médico de laboratorio.
- `zap-paciente-api.html/.json`: lo mismo, pero con la sesión del usuario paciente de laboratorio.
- `openapi-zap.json`: copia de `BACKEND/src/openapi.json` con el server cambiado a host.docker.internal:4445.
- `resultado.txt`: comandos, conteos y tabla alerta | severidad | requisito ERS | estado.

Resultado corto: 0 altas en las 4 pasadas. Frontend: 3 medias y 7 bajas. API (anónimo, médico y paciente): 1 media (CORS *) y 3 bajas. Todo apunta a NFR-SEG-5 (cabeceras y CORS).
Los tokens no se guardaron en ningún archivo.
