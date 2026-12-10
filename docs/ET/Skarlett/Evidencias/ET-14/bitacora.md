# Bitácora ET-14

**Fecha:** 9 de diciembre de 2026  
**Quién:** Skarlett Tropan  
**Ambiente:** Docker Compose de esta ET. API `http://localhost:4445` (HTTP 200 en `GET /`). Frontend `http://localhost:3334` (HTTP 200). Postgres saludable en `localhost:15443`.

## Qué se probó

1. Lectura de configuración: `docker-compose.yml`, Nginx, `app.js`, `db.js`, dump y `init-db.sh`.
2. Conteo de `glosa` que copia el mensaje de la excepción en `BACKEND/src`: 35.
3. `GET /tipo-examen/no-es-numero` y `GET /tipo-examen/999999`.
4. Arranque de un volumen nuevo, para ver si `init-db.sh` siembra la base. No se borró el volumen después.

## Qué salió

- El 500 devolvió `glosa` con `invalid input syntax for type bigint: "no-es-numero"`. El cliente recibe el detalle interno. H6 queda confirmada.
- El 404 de un id inexistente responde “No encontrado”, sin ese detalle.
- No hay TLS en los puertos publicados. H12 queda confirmada en la parte de tránsito.
- No hay cifrado de columna ni de disco. El PDF queda en `documentos_examen.documento` (`bytea`). Reposo: no cumple.
- `init-db.sh` corrió al crear el volumen y dejó 8 tablas. Es la semilla. No hay política de respaldo. Cumple parcial. La restauración no se ejecutó: rehacer el volumen solo repetiría la semilla y borraría los datos de las otras pruebas de esta máquina.

## Hipótesis

| ID | Estado |
|----|--------|
| H6 | Confirmada |
| H12 | Confirmada (HTTP, sin cifrado en reposo, respaldo solo como semilla) |

## Limitación

No hay captura de Wireshark en esta carpeta. Nicolás (ET-06) y Ari (carga) cierran la conclusión de tráfico del equipo. Esta ficha ya deja el resultado de configuración. No se pegaron credenciales ni filas de pacientes.
