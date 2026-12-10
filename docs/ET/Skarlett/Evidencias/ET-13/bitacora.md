# Bitácora ET-13

**Fecha:** 9 de diciembre de 2026  
**Quién:** Skarlett Tropan  
**Herramienta:** SonarQube Community Build 26.12.0 y SonarScanner CLI 8.5.0, en Docker local. No forma parte del compose de la aplicación.

## Qué se probó

Análisis estático de `BACKEND/src` (proyecto `cuidarteplus-et-backend`) y de `FRONTEND/src` (proyecto `cuidarteplus-et-frontend`).

## Qué salió

- Backend: 2.277 líneas, 0 bugs, 3 vulnerabilidades, 2 code smells. Seguridad C, fiabilidad A, mantenibilidad A.
- Frontend: 8.234 líneas, 15 bugs, 0 vulnerabilidades, 3 code smells. Seguridad A, fiabilidad C, mantenibilidad A.
- El quality gate respondió OK sin condiciones. No se usa como “aprobado”: la calificación C del backend sigue en pie.
- Sonar no marcó el JWT de respaldo ni la glosa con `err.message`.

## Hipótesis

H4 (secreto del JWT) no queda confirmada ni descartada por esta herramienta. La cierra Nicolás. H5 (CORS) sí aparece en el código como S5122; la confirmación dinámica sigue siendo de Ari.

## Limitación

La captura de la pantalla de Sonar depende del login local. Los números de esta bitácora salen de la API del servidor (`medidas-*.json` e `issues-*.json`), de esta misma corrida.
