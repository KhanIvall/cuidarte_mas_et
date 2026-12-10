# BACKLOG — Skarlett Tropan (ET)

**Rol:** análisis estático, logs, TLS, cifrado en reposo, respaldo, tabla normativa y plan de mantenimiento.  
**Tablero:** [`../00_Backlog_Equipo.md`](../00_Backlog_Equipo.md)  
**Análisis:** [`../00_Analisis_Encargo.md`](../00_Analisis_Encargo.md)  
**Rama:** `skarlett/et-sast`

Estándares: ISO/IEC 25010, ISO/IEC 27001 (criptografía, registro y respaldo), Ley 19.628, Ley 20.584 y DS 41.

Un “no cumple” con evidencia y con propuesta vale para el informe. No hace falta dejar el hallazgo en verde para cerrar el ítem.

---

## Checklist

- [x] ET-13 SonarQube frontend y backend
- [x] ET-14 TLS, reposo, logs y respaldo
- [x] ET-15 Plan de mantenimiento y diagrama
- [x] Tabla normativa de apoyo a Ninna
- [x] Handoff a Ninna

---

## ET-13 — SonarQube

1. Escanear `BACKEND` y `FRONTEND` de **este** árbol, con el ambiente Docker ya levantado por Nicolás.
2. Guardar capturas de vulnerabilidades, bugs, code smells y la calificación de seguridad.
3. No traer cifras del Sonar de `cuidarte-mas`. Si un número se parece, se vuelve a medir igual.
4. Elegir dos hallazgos y escribir a qué requisito del ERS se parecen (por ejemplo validación de entrada o secreto en código). El cierre de H4 lo hace Nicolás; aquí solo se cita si Sonar lo marca.

Evidencia en `Evidencias/ET-13/`.

**Listo cuando:** hay informe o capturas de ambos proyectos y una tabla corta hallazgo → severidad → requisito.

---

## ET-14 — Configuración (H6 y H12)

### Logs (NFR-SEG-6)

1. Provocar un error controlado (por ejemplo un id inexistente o un cuerpo inválido) y guardar el JSON.
2. La hipótesis H6 es que la `glosa` incluye `err.message`. Confirmar con esa respuesta y con el `console.error` / Morgan en modo dev.
3. Decir si el cliente recibe detalle interno.

### TLS (NFR-SEG-1)

4. Revisar `docker-compose.yml` y el esquema real (HTTP en los puertos publicados).
5. Cruzar con la captura de Nicolás (sesión) y la de Ari (carga). Conclusión única del equipo: el tráfico de laboratorio va o no va cifrado.

### Reposo (NFR-SEG-3)

6. Revisar si pacientes, usuarios o documentos tienen cifrado de columna o de disco en esta entrega. Si solo están en PostgreSQL y en `BACKEND/uploads` sin cifrado de aplicación, el resultado es no cumple, con la evidencia de configuración.

### Respaldo (NFR-SEG-7 y NFR-DIS)

7. El compose carga el dump al iniciar el volumen. Describir eso como mecanismo de laboratorio, no como política de respaldo y recuperación (frecuencia, retención, prueba de restore).
8. Probar un restore solo si no pisa la evidencia de los demás. Hecho el 9 de diciembre de 2026, 22:32, en otro volumen. Conteo en `Evidencias/ET-14/restore-prueba.txt`.

Evidencia en `Evidencias/ET-14/`.

**Listo cuando:** las cuatro fichas tienen resultado y una propuesta de una frase cada una.

---

## ET-15 — Mantenimiento y diagrama

Esto sostiene IE11 en el informe e IE12 en la defensa.

1. Plan breve, con elementos operables:
   - objetivo de disponibilidad 99,5% (NFR-DIS-1) y cómo se mediría
   - ventana de mantenimiento y migración (NFR-DIS-2)
   - respaldo y prueba de recuperación
   - parches de dependencias (`npm audit` como insumo, no como único control)
   - re-ejecución de Sonar, ZAP y la suite de Nicolás después de un cambio
2. Diagrama del flujo de un cambio: commit → análisis estático → build Docker → pruebas → despliegue. Marcar en qué punto vive cada control de seguridad. Hoy el laboratorio es Docker manual; el diagrama puede ser la propuesta, y hay que decirlo.
3. Relacionar cada elemento con 25010, 27001 o la ley que corresponda, sin párrafo genérico.

Borrador en `Entregables/ET-15-Plan-Mantenimiento.md`.

**Listo cuando:** Ninna puede pegar el texto al apartado 7 u 8 y tú puedes explicarlo en dos minutos sin leer el informe completo.

---

## Tabla normativa

Una tabla de apoyo, no el informe:

| Control del ERS | Norma o ley | Estado en esta versión | Evidencia |
|-----------------|-------------|------------------------|-----------|
| Clave y hash | 19.628 / 27001 | lo cierra Ari | ET-10 |
| Ficha y acceso por rol | 20.584, DS 41 | lo cierra Nicolás | ET-03 |
| Tránsito | NFR-SEG-1 | esta ficha | ET-14 |
| Reposo y respaldo | 27001 | esta ficha | ET-14 |
| Logs | NFR-SEG-6 | esta ficha | ET-14 |

Guardarla en `Entregables/ET-Tabla-Normativa.md`.

---

## Handoff a Ninna

`HANDOFF_SKARLETT.md` con rutas, resultados y las frases ya redactadas para el apartado 7. Incluir el diagrama en un formato que se pueda pegar (imagen o mermaid exportado).

## Orden

| Bloque | Foco |
|--------|------|
| 1 | ET-14 (no depende de Sonar) |
| 2 | ET-13 |
| 3 | ET-15 y tabla normativa |
| 4 | Handoff |
