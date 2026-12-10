# Handoff — Skarlett Tropan

**Fecha:** 9 de diciembre de 2026  
**Rama:** `skarlett/et-sast`, para merge a `dev`  
**Para:** Ninna, apartados 6, 7 y 9, y el tramo 6:30–8:30 de la defensa

## Resultados

| Ítem | Requisito | Resultado | Hipótesis | Evidencia |
|------|-----------|-----------|-----------|-----------|
| ET-13 | NFR-SEG-5 y NFR-USAB-3, más la calificación de seguridad | Backend: seguridad C, 3 vulnerabilidades, 0 bugs. Frontend: seguridad A, 15 bugs, 0 vulnerabilidades. Las pantallas están en la misma carpeta y no piden clave | H4 no la marca Sonar. H5 sí aparece como CORS (S5122); la prueba dinámica la cierra Ari | `Evidencias/ET-13/` |
| ET-14 logs | NFR-SEG-6 | No cumple. El cliente y el log del servidor reciben el mismo texto de PostgreSQL | H6 confirmada | `Evidencias/ET-14/logs-error-500.json` y `logs-morgan-500.txt` |
| ET-14 TLS | NFR-SEG-1 | No cumple. Conclusión de equipo cerrada con ET-06 y la carga de Ari | H12 confirmada en configuración y en tráfico | `Evidencias/ET-14/ET-14-Fichas.md` |
| ET-14 reposo | NFR-SEG-3 | No cumple | H12 confirmada en reposo | misma ficha |
| ET-14 respaldo | NFR-SEG-7, NFR-DIS-2 | Cumple parcial. El 9 de diciembre, 22:32, un pg_dump se restauró en otro volumen y las 8 tablas coincidieron. No hay copia diaria | H12 confirmada como semilla, no como política | `Evidencias/ET-14/restore-prueba.txt` |
| ET-15 | NFR-DIS-1 y NFR-DIS-2 | Propuesta. Hoy el laboratorio es Docker a mano | — | `Entregables/ET-15-Plan-Mantenimiento.md` |
| Tabla | Ley 19.628, 20.584, DS 41, ISO 27001, ISO 25010. Ley 21.719 solo como horizonte | Ver tabla | — | `Entregables/ET-Tabla-Normativa.md` |

La captura de Wireshark no está en esta carpeta. La conclusión única ya está en la ficha TLS: configuración HTTP, sesión de Nicolás (`Evidencias/ET-06/hallazgo.txt`) y carga de Ari (`docs/ET/Ari/Evidencias/ET-07/wireshark-200.txt`). Las tres dicen que el laboratorio va en claro. El diagrama para pegar está en `Entregables/ET-15-diagrama-controles.svg`.

## Frases para el apartado 7

**Logs.** En 35 errores 500 la API copia el mensaje de la excepción en `glosa`. El 9 de diciembre, `GET /tipo-examen/no-es-numero` respondió 500 con el texto de PostgreSQL `invalid input syntax for type bigint`. Se propone una glosa fija al cliente y dejar el detalle solo en el log del servidor. Hay que repetir esa petición y comprobar que la glosa ya no trae el texto de la base.

**TLS.** Frontend, API y Postgres de este laboratorio se publican por HTTP. Se propone TLS en el proxy y dejar Postgres solo en la red interna. Hay que repetir el acceso por HTTPS y cruzarlo con una captura de tráfico nueva.

**Reposo.** La ficha y el PDF (`documentos_examen.documento`, tipo bytea) están en PostgreSQL sin cifrado de columna ni de disco. Se propone cifrar el volumen y la columna del documento, con la clave fuera del repositorio. La comprobación es una lectura de prueba en la que el contenido clínico no se entienda en claro. Si la clave está hasheada lo dice ET-10, no esta ficha.

**Respaldo.** `init-db.sh` solo carga el dump cuando el volumen nace (el 9 de diciembre dejó 8 tablas). No hay copia diaria. A las 22:32 un `pg_dump` de la base en marcha se cargó en otro volumen: las 8 tablas volvieron con las mismas filas (pacientes 20). Se propone copia diaria, retención de 30 días y repetir ese restore. El volumen del laboratorio no se borró.

**Sonar, CORS.** El análisis estático marca `app.use(cors())` como vulnerabilidad mayor (S5122). Se propone aceptar solo el origen del frontend. Ari repite su caso de cabeceras.

**Sonar, promesas.** Hay 14 bugs mayores en el frontend por llamar funciones async sin esperarlas (S9383), más un bug de fuente CSS. Se propone esperar la promesa y mostrar un error claro (NFR-USAB-3). Repetir abrir examen, paciente y usuario cuando la API falle.

**Mantenimiento.** Medir 99,5 % con un chequeo por minuto (3 horas y 36 minutos de caída permitida en un mes de 30 días). Ventana domingo 02:00 a 04:00, con copia antes de migrar. Después de cada cambio, repetir Sonar, ZAP y la suite de Nicolás. `npm audit` solo avisa de librerías. El diagrama es la propuesta: hoy se levanta Docker a mano.

## Diagrama para pegar

Está en `Entregables/ET-15-diagrama-controles.png` (para Word o la lámina) y, en el mismo plan, en Mermaid y en una línea de texto:

commit → Sonar (backend y frontend) → build Docker → pruebas (suite, ZAP, logs) → ventana, con copia previa → despliegue con TLS.

## Gráfico G5 del informe

| Proyecto | Vulnerabilidades | Bugs |
|----------|------------------|------|
| Backend | 3 | 0 |
| Frontend | 0 | 15 |

Calificación de seguridad: backend C, frontend A.

## Guion de dos minutos (6:30 a 8:30)

SonarQube leyó este código, no el del otro repositorio. El backend queda en seguridad C: tres vulnerabilidades, la más clara es el CORS abierto. El frontend queda en seguridad A y en fiabilidad C, por quince bugs, casi todos promesas que nadie espera. Sonar no vio la glosa ni el JWT: la glosa la confirmé con una petición, y el 500 le devolvió al cliente el error de PostgreSQL. TLS no está: todo el laboratorio es HTTP. Los datos clínicos están en la base, en claro. No hay copia diaria: el 9 de diciembre restauré un pg_dump en otro volumen y las ocho tablas volvieron iguales. Para mantener esto después de la entrega, 99,5 % son 3 horas y 36 minutos de caída al mes, medidos con un chequeo por minuto. Los cambios van en una ventana, con copia antes de migrar, y se vuelven a correr Sonar, ZAP y la suite. Hoy eso no existe: levantamos Docker a mano. El dibujo es la propuesta.

## Qué no inventar si preguntan

- No hay cifras de `cuidarte-mas`.
- El quality gate en OK no significa “sin hallazgos”: no tenía condiciones.
- La restauración del 9 de diciembre, 22:32, sí se hizo: 8 tablas, mismas filas (pacientes 20, tipo_examen_medico 86, usuarios 3). No hay copia diaria ni retención. El archivo del dump no está en el repositorio.
- La Ley 21.719 no se califica como incumplimiento.
- `npm audit` del 9 de diciembre es un conteo del lockfile (backend 1 crítica y 7 altas; frontend 1 crítica y 17 altas). No se subió ninguna versión.
