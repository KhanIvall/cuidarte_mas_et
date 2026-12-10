# Bitácora ET-13

**Fecha:** 9 de diciembre de 2026  
**Quién:** Skarlett Tropan  
**Herramienta:** SonarQube Community Build, en Docker local. No forma parte del compose de la aplicación. Las capturas de esta carpeta son de la build 26.10.0.133078.

## Qué se probó

Análisis estático de `BACKEND/src` (proyecto `cuidarteplus-et-backend`) y de `FRONTEND/src` (proyecto `cuidarteplus-et-frontend`).

## Qué salió

- Backend: 2.277 líneas, 0 bugs, 3 vulnerabilidades, 2 code smells. Seguridad C, fiabilidad A, mantenibilidad A.
- Frontend: 8.234 líneas, 15 bugs, 0 vulnerabilidades, 3 code smells. Seguridad A, fiabilidad C, mantenibilidad A.
- El quality gate respondió OK sin condiciones. No se usa como “aprobado”: la calificación C del backend sigue en pie.
- Sonar no marcó el JWT de respaldo ni la glosa con `err.message`.

## Hipótesis

H4 (secreto del JWT) no queda confirmada ni descartada por esta herramienta. La cierra Nicolás. H5 (CORS) sí aparece en el código como S5122; la confirmación dinámica sigue siendo de Ari.

## Capturas

El 9 de diciembre, de noche, se abrió una instancia local nueva, distinta del Sonar que ya estaba en el equipo. Quedó en `http://127.0.0.1:9001`. Para ver los dos proyectos no hace falta clave: el login existe, y está apagado como requisito.

Servidor de esas pantallas: Community Build 26.10.0.133078. Escáner: SonarScanner CLI 7.3.0. La versión 26.12.0 anotada más arriba no está instalada en este equipo. Los conteos de esta corrida coinciden con `medidas-*.json` e `issues-*.json`.

| Archivo | Qué muestra |
|---------|-------------|
| `01-backend-resumen.png` | Seguridad C, 3 issues. Mantenibilidad A. Fiabilidad C en pantalla |
| `02-backend-issues.png` | CORS, tope de subida y los dos `parseInt` |
| `02b-backend-issues-resto.png` | El quinto hallazgo, `X-Powered-By`, y el pie `v26.10.0.133078` |
| `03-frontend-resumen.png` | Seguridad A, fiabilidad C, mantenibilidad A |
| `04-frontend-issues.png` | 18 issues: fuente CSS y promesas sin espera |

La pantalla está en modo MQR. Por eso el resumen no usa las palabras bug y vulnerabilidad. En el backend, los dos code smells `S7773` tienen impacto de fiabilidad, y la letra de fiabilidad sale C aunque no hay bugs: la calificación clásica de fiabilidad sigue en A. En el frontend la letra de fiabilidad es C en los dos modos. La pantalla cuenta 18 issues de fiabilidad porque suma los 15 bugs y los 3 code smells. La seguridad del frontend es A, con 0 issues.

El quality gate dice Passed. También avisa de warnings: el escáner no detectó el SCM. Passed no significa sin hallazgos. El recuadro amarillo recuerda que Community no busca inyección SQL ni XSS. Eso lo cierra Nicolás con SQLMap, no esta ficha.

## Limitación

La instancia nueva usa la base embebida de Sonar, solo para esta evidencia. No se reutilizaron cifras de `cuidarte-mas`.
