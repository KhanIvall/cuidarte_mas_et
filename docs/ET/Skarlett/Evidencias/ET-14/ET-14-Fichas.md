# ET-14 — Logs, TLS, cifrado en reposo y respaldo

**Sistema:** Cuidarte+ (caso B, ERS v2.0 del 24-06-2026)  
**Fecha de lectura:** 9 de diciembre de 2026  
**Ambiente:** frontend `http://localhost:3334`, API `http://localhost:4445`, Postgres `localhost:15443`  
**Hipótesis:** H6 (logs) y H12 (TLS, reposo y respaldo)  
**Código revisado:** esta copia del repositorio, sin reutilizar el dictamen de `cuidarte-mas`.

Estas fichas evalúan la versión entregada. La propuesta no está aplicada en el código.

El ERS escribe “TSL” en NFR-SEG-1. En estas fichas se lee como TLS.

---

## 1. Logs — NFR-SEG-6

**Resultado: no cumple.**

**Qué se revisó.** En `BACKEND/src` hay 35 asignaciones de `glosa` que copian el mensaje de la excepción (`err.message` o `error.message`) y lo envían en el JSON al cliente. Están en los `catch` de:

| Archivo | Cantidad |
|---------|----------|
| `routes/users.js` | 7 |
| `routes/pacientes.js` | 6 |
| `routes/examenes.js` | 6 |
| `routes/roles.js` | 5 |
| `routes/documentos.js` | 4 |
| `routes/auth.js` | 2 |
| `routes/audit.js` | 2 |
| `routes/tipo-examen.js` | 2 |
| `middleware/validate.js` | 1 |

Esos mismos `catch` hacen `console.error` con el objeto de error. En `BACKEND/src/app.js` Morgan está en modo `dev`, así que cada petición se escribe en la salida del contenedor, sin redacción y sin plazo de retención. No hay un manejador único de errores: cada ruta repite el mismo patrón.

En el 400 de validación la glosa es fija (“Los datos proporcionados no son válidos”), pero `detalles` igual incluye `err.message` de cada campo. Eso es aparte de las 35 glosas del 500.

**Ejecución local (9 de diciembre de 2026, API en `http://localhost:4445`).**

| Petición | HTTP | Cuerpo |
|----------|------|--------|
| `GET /` | 200 | `{"name":"cuidarteplus","status":"ok"}` |
| `GET /tipo-examen/no-es-numero` | 500 | `glosa`: `invalid input syntax for type bigint: "no-es-numero"` |
| `GET /tipo-examen/999999` | 404 | `{"error":"No encontrado"}` |

El id de `tipo_examen_medico` es `bigint`. Un valor que no es un número hace fallar la consulta y entra al `catch`. El 404 de un id numérico inexistente no lleva mensaje interno: el hallazgo está en el camino de la excepción. El cliente sí recibió el detalle interno. Respuestas archivadas en `logs-error-500.json` y `logs-404.json`.

**Log del servidor (misma noche, 21:52).** Se repitió `GET /tipo-examen/no-es-numero` contra el contenedor `cuidarteplus-backend-et`. Morgan, en modo `dev`, escribió `GET /tipo-examen/no-es-numero 500`. El `console.error` del `catch` imprimió el error de PostgreSQL (`22P02`, `pg_strtoint64`) y el stack apunta a `tipo-examen.js`. El contenedor de Postgres registró el mismo `ERROR` y la sentencia `SELECT * FROM tipo_examen_medico WHERE id = $1`. El texto de la `glosa` es el mismo de esos dos logs. Extracto en `logs-morgan-500.txt`. La respuesta también trae `X-Powered-By: Express`, que es la regla S5689 ya marcada en ET-13.

**Norma.** ISO/IEC 27001:2022, control A.8.15 (registro). ISO/IEC 25010, característica de seguridad (confidencialidad). Un log seguro no entrega al cliente el texto interno del servidor ni de la base.

**Propuesta.** Responder al cliente una glosa fija en los 500 y dejar `err.message` solo en el log del servidor, sin datos clínicos. Morgan en un ambiente real no debe quedar en modo `dev`.

**Qué repetir después.** La misma petición `GET /tipo-examen/no-es-numero`. La glosa esperada es un texto fijo, sin el mensaje del motor de la base.

---

## 2. TLS — NFR-SEG-1

**Resultado: no cumple.**

**Qué se revisó.** En `docker-compose.yml` los tres servicios publican HTTP:

- el frontend escucha en el puerto 80 de Nginx (`FRONTEND/nginx.conf`, `listen 80`) y se publica en el host;
- la API hace `app.listen` en claro (`BACKEND/src/app.js`);
- Postgres publica `15443:5432` sin TLS en el compose, y `BACKEND/src/db.js` arma el `Pool` con la URL, sin `ssl`.

La URL del API que queda horneada en el frontend es `http://localhost` más el puerto de la API (`VITE_API_URL` en el compose). No hay certificados ni un proxy HTTPS en este paquete.

**Conclusión de equipo.** En este laboratorio el tráfico va en claro. Tres lecturas coinciden y el resultado de NFR-SEG-1 queda en no cumple:

| Lectura | Fecha | Qué muestra |
|---------|-------|-------------|
| Esta ficha | 9 de diciembre de 2026 | Frontend, API y Postgres se publican por HTTP. No hay certificados ni `ssl` en el `Pool` |
| Nicolás, ET-06 | 9 de diciembre de 2026 | `POST /autenticacion/login` y el JWT de `GET /examenes` viajan en `http://127.0.0.1:4445`, sin TLS. Evidencia: `Evidencias/ET-06/hallazgo.txt` en `dev` |
| Ari, carga de 200 | 8 de diciembre de 2026 | tshark en loopback, puertos 4445 y 3334: jerarquía `ip/tcp/http`, 27.644 frames HTTP y ningún TLS. Evidencia: `docs/ET/Ari/Evidencias/ET-07/wireshark-200.txt` |

Los pcap no están en el repositorio: el de Nicolás no se versiona y el de Ari se borró porque el login devuelve el token. La conclusión no depende de volver a pegar esos archivos.

**Norma.** ISO/IEC 27001:2022, A.8.24 (criptografía) y A.8.20 (seguridad de redes). ISO/IEC 25010, confidencialidad. NFR-SEG-1 pide TLS en todas las comunicaciones.

**Propuesta.** Terminar TLS en el proxy, publicar solo HTTPS, y dejar Postgres en la red interna de Docker, sin puerto abierto al equipo anfitrión.

**Qué repetir después.** Abrir frontend y API por HTTPS y cruzar con una captura de tráfico nueva. El resultado esperado es que la sesión no viaje en claro.

---

## 3. Cifrado en reposo — NFR-SEG-3

**Resultado: no cumple.**

**Qué se revisó.** No hay `pgcrypto` ni cifrado de columna en el dump ni en el código. El compose usa el volumen `postgres_data` sin cifrado de disco.

Los datos sensibles quedan en columnas de texto plano, por ejemplo ficha de paciente (`alergias`, `enfermedades_cronicas`, dirección, teléfono) en `public.pacientes`. La clave está en `usuarios.contrasena` (`text`), sin una capa de cifrado de columna. Si ese valor es o no un hash lo cierra Ari en ET-10 (NFR-SEG-2). Esta ficha no adelanta ese dictamen.

El PDF clínico no se cifra. `documentos.js` inserta `file.buffer` en `documentos_examen.documento` (`bytea`). La API además crea `uploads/documentos` y lo publica en `/files/documentos`. En esta versión la subida no escribe el PDF en esa carpeta: el byte queda en la base. La carpeta publicada tampoco tiene cifrado. Quién puede descargar sin rol es H11, de Nicolás.

**Norma.** ISO/IEC 27001:2022, A.8.24. Ley 19.628 (seguridad de los datos personales) y Ley 20.584 (ficha clínica). NFR-SEG-3 pide cifrado de los datos sensibles en reposo.

**Propuesta.** Cifrar el volumen de Postgres y la columna del documento, con la clave fuera del repositorio y fuera de la imagen.

**Qué repetir después.** Revisar el tipo de la columna y una lectura de prueba: el contenido clínico no debe entenderse con una sesión normal de la base.

---

## 4. Respaldo — NFR-SEG-7 y NFR-DIS

**Resultado: cumple parcial.**  
**Prueba de restauración: ejecutada el 9 de diciembre de 2026, a las 22:32.**

**Qué se revisó.** `docker-compose.yml` monta `BACKEND/sql/dump-cuidarteplus.sql` y `BACKEND/sql/init-db.sh` en el arranque de Postgres. La imagen oficial solo corre los scripts de `docker-entrypoint-initdb.d` cuando el directorio de datos está vacío. Ese script carga el dump una vez: es la semilla del laboratorio, no una política de respaldo.

El 9 de diciembre de 2026, en un volumen nuevo, el contenedor ejecutó `init-db.sh` y dejó 8 tablas. Eso confirma la semilla. No demuestra una copia periódica.

**Qué se restauró.** A las 22:32 se tomó un `pg_dump` de la base que ya estaba en marcha (`cuidarteplus-postgres-et`, puerto 15443, proyecto de la ET en `Duoc\Seguridad\cuidarte_mas_et`). La copia pesó 21904 bytes y tardó 649 ms. Se cargó en un Postgres nuevo (`cuidarteplus-restore-prueba`, puerto 15444, volumen propio). `psql` terminó en 317 ms con código 0. El volumen del laboratorio no se borró.

Las 8 tablas volvieron con las mismas filas: auditoria 0, documentos_examen 0, examen_medico 0, pacientes 20, roles 3, tipo_examen_medico 86, usuario_roles 3, usuarios 3. El detalle está en `restore-prueba.txt`.

No hay frecuencia, retención, copia fuera del equipo ni un responsable. NFR-SEG-7 pide políticas de respaldo y recuperación definidas. NFR-DIS-2 pide migración segura: esta semilla no cubre ese paso. La prueba demuestra que una copia se puede volver a cargar. No crea la política.

**Norma.** ISO/IEC 27001:2022, A.8.13 (copias de seguridad). ISO/IEC 25010, fiabilidad (disponibilidad).

**Propuesta.** Copia diaria con retención, y una prueba de restauración en otro volumen, sin borrar el ambiente donde están las evidencias.

**Qué repetir después.** La corrida del 9 de diciembre quedó en `restore-prueba.txt`. Hay que repetirla con la copia diaria, en un volumen distinto, y anotar fecha, duración, quién restauró y si pacientes y documentos volvieron.
