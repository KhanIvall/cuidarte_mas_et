# Bitácora ET-14

**Fecha:** 9 de diciembre de 2026  
**Quién:** Skarlett Tropan  
**Ambiente:** Docker Compose de esta ET. API `http://localhost:4445` (HTTP 200 en `GET /`). Frontend `http://localhost:3334` (HTTP 200). Postgres saludable en `localhost:15443`.

## Qué se probó

1. Lectura de configuración: `docker-compose.yml`, Nginx, `app.js`, `db.js`, dump y `init-db.sh`.
2. Conteo de `glosa` que copia el mensaje de la excepción en `BACKEND/src`: 35.
3. `GET /tipo-examen/no-es-numero` y `GET /tipo-examen/999999`.
4. Arranque de un volumen nuevo, para ver si `init-db.sh` siembra la base. No se borró el volumen después.
5. A las 22:32, `pg_dump` de la base en marcha y carga en un Postgres aparte (`cuidarteplus-restore-prueba`, puerto 15444). El volumen del laboratorio no se tocó.

## Qué salió

- El 500 devolvió `glosa` con `invalid input syntax for type bigint: "no-es-numero"`. El cliente recibe el detalle interno. H6 queda confirmada.
- A las 21:52 se repitió esa petición. Morgan en modo `dev` registró el 500, el `console.error` imprimió el error `22P02` y Postgres escribió la misma sentencia. Extracto en `logs-morgan-500.txt`.
- El 404 de un id inexistente responde “No encontrado”, sin ese detalle.
- No hay TLS en los puertos publicados. H12 queda confirmada en la parte de tránsito.
- No hay cifrado de columna ni de disco. El PDF queda en `documentos_examen.documento` (`bytea`). Reposo: no cumple.
- `init-db.sh` corrió al crear el volumen y dejó 8 tablas. Es la semilla. No hay política de respaldo. Cumple parcial.
- La restauración sí se ejecutó, en otro volumen. Origen y destino quedaron iguales: 8 tablas y las mismas filas (pacientes 20, tipo_examen_medico 86, usuarios 3, roles 3, usuario_roles 3, y tres tablas en 0). Copia de 21904 bytes en 649 ms; carga en 317 ms. Extracto en `restore-prueba.txt`. El contenedor de prueba se eliminó. Su volumen quedó aparte.

## Hipótesis

| ID | Estado |
|----|--------|
| H6 | Confirmada |
| H12 | Confirmada (HTTP, sin cifrado en reposo, sin política de respaldo). Una copia sí se restauró |

## Limitación

No hay pcap en esta carpeta. La conclusión única de tránsito quedó escrita en la ficha TLS el 9 de diciembre, cruzando esta configuración con `Evidencias/ET-06/hallazgo.txt` (Nicolás: clave y JWT en HTTP) y `docs/ET/Ari/Evidencias/ET-07/wireshark-200.txt` (carga de 200, sin TLS). Esas dos rutas están en esta rama. No se pegaron credenciales ni filas de pacientes. El `pg_dump` de la prueba tampoco se versionó: en la carpeta solo quedó el conteo.
