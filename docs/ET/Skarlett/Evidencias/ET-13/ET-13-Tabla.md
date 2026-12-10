# ET-13 — SonarQube, backend y frontend

**Fecha:** 9 de diciembre de 2026  
**Servidor de las capturas:** SonarQube Community Build 26.10.0.133078, en `http://127.0.0.1:9001`, sin clave para ver los proyectos  
**Escáner de las capturas:** SonarScanner CLI 7.3.0  
**Código:** `BACKEND/src` y `FRONTEND/src` de este repositorio. No se reutilizaron cifras de `cuidarte-mas`.

La letra de calificación sale del número que devuelve Sonar: 1 es A, 2 es B, 3 es C, 4 es D y 5 es E.

El quality gate respondió OK en los dos proyectos, sin condiciones cargadas. Eso no borra los hallazgos. La calificación que importa para seguridad es la de la tabla.

## Resumen

| Proyecto | Líneas | Bugs | Vulnerabilidades | Code smells | Seguridad | Fiabilidad | Mantenibilidad |
|----------|--------|------|------------------|-------------|-----------|------------|----------------|
| Backend | 2.277 | 0 | 3 | 2 | C | A | A |
| Frontend | 8.234 | 15 | 0 | 3 | A | C | A |

Salida cruda en `medidas-*.json` e `issues-*.json`, en esta carpeta. Las pantallas de la misma corrida, tomadas sin clave en `http://127.0.0.1:9001`, están en `01-backend-resumen.png`, `02-backend-issues.png`, `02b-backend-issues-resto.png`, `03-frontend-resumen.png` y `04-frontend-issues.png`.

El resumen de Sonar está en modo MQR. La letra de seguridad coincide con esta tabla: backend C, frontend A. En el backend la fiabilidad de la pantalla sale C por el impacto de los dos `S7773`, y la calificación clásica sigue en A porque hay 0 bugs. En el frontend la pantalla cuenta 18 issues de fiabilidad: los 15 bugs más los 3 code smells. La letra sigue siendo C.

Sonar no marcó en esta corrida el secreto de respaldo del JWT ni las 35 glosas. Esos puntos siguen en Nicolás (H4) y en ET-14 (H6). Aquí solo entra lo que esta corrida marcó.

## Tabla hallazgo → severidad → requisito

| Hallazgo | Severidad | Dónde | Requisito del ERS |
|----------|-----------|-------|-------------------|
| CORS abierto, sin origen permitido (regla S5122) | Vulnerabilidad mayor. Impacto de seguridad medio | `BACKEND/src/app.js`, línea 21 | NFR-SEG-5. La prueba dinámica es H5, de Ari. Sonar solo lo señala en el código |
| Tope de 10 MB al subir el archivo (regla S5693) | Vulnerabilidad mayor. Impacto de seguridad medio | `BACKEND/src/routes/documentos.js`, línea 12 | NFR-SEG-5, validación de la entrada. RF-4 limita el tiempo a 10 s, no el peso. El tope hay que dejarlo explícito y justificado |
| La respuesta revela que el servidor es Express (regla S5689) | Vulnerabilidad menor. Impacto de seguridad bajo | `BACKEND/src/app.js`, línea 19 | Endurecimiento junto a NFR-SEG-5. No es, por sí sola, un incumplimiento de un NFR con nombre |
| 14 llamadas a funciones async sin esperar la promesa (regla S9383) | Bug mayor. Impacto de fiabilidad medio | Páginas de examen, paciente y usuario | NFR-USAB-3 (mensaje de error comprensible). ISO/IEC 25010, fiabilidad |
| La fuente CSS no declara una familia genérica (regla S4649) | Bug mayor. Fiabilidad media | `FRONTEND/src/index.css`, línea 6 | NFR-USAB-1 (lectura). Si la fuente elegida no está, el navegador no tiene un reemplazo declarado |
| `parseInt` / `isNaN` en vez de `Number.parseInt` / `Number.isNaN` (regla S7773) | Code smell menor | `users.js`, `ExamenesList.jsx`, `validations/clients.js` | Mantenibilidad (ISO/IEC 25010). No es un hallazgo de seguridad |

Los 15 bugs del frontend son los 14 de promesas más el de la fuente CSS. Los 3 code smells del frontend son dos `parseInt`/`isNaN` en `clients.js` y uno en `ExamenesList.jsx`. En el backend los 2 code smells son `parseInt` en `users.js`.

## Dos hallazgos para explicar

### 1. CORS (S5122)

`app.use(cors())` acepta cualquier origen. NFR-SEG-5 pide protección de la superficie web, y un origen abierto deja que otra página llame a la API con la sesión del navegador si el resto de controles no lo impide. Ari cierra H5 con la prueba dinámica. Esta ficha solo registra que el análisis estático ya lo ve.

**Propuesta.** Dejar como origen permitido solo la URL del frontend de este ambiente, y repetir el caso de cabeceras de Ari.

### 2. Promesas sin espera (S9383)

En catorce puntos el código llama una función `async` y no espera el resultado ni le pone `.catch`. Ejemplo: `loadExamen()` dentro del `useEffect` de `ExamenDetalle.jsx` (línea 41). Si la petición falla y esa promesa queda suelta, la pantalla puede seguir en “cargando” o no mostrar un error claro. Eso choca con NFR-USAB-3.

**Propuesta.** Esperar la promesa y mostrar el mensaje de error que ya usa el formulario. Repetir abrir un examen, un paciente y un usuario con la API caída o con un id inválido, y comprobar que hay un aviso.

## Lo que no se parcheó

Nada de esto se corrigió en el código. Son propuestas para el apartado 7.
