# ET-15 — Plan de mantenimiento y continuidad

**Sistema:** Cuidarte+ (caso B)  
**Fecha:** 9 de diciembre de 2026  
**Para:** apartado 7 u 8 del informe, e IE11 / IE12  
**Estado:** propuesta. No está aplicada en esta versión.

Hoy el laboratorio se levanta a mano con `docker compose up`. El diagrama de más abajo es el flujo que se propone para que un cambio no entre sin los controles de calidad, seguridad y norma. Hay que decirlo así en la defensa: el dibujo no describe un pipeline que ya exista.

---

## 1. Para qué sirve

Mantener después de la entrega el nivel que pide el ERS v2.0: disponibilidad 99,5 % al mes (NFR-DIS-1), cambios dentro de una ventana y con migración segura (NFR-DIS-2), y que los controles de seguridad ya evaluados (logs, TLS, reposo, respaldo, Sonar, ZAP y la suite funcional) se vuelvan a correr cuando el código cambie.

ISO/IEC 25010: fiabilidad (disponibilidad) y mantenibilidad.  
ISO/IEC 27001:2022: A.8.9 (configuración), A.8.25 (ciclo de desarrollo seguro) y A.8.29 (pruebas de seguridad en desarrollo y aceptación).

---

## 2. Disponibilidad 99,5 % (NFR-DIS-1)

Un mes de 30 días tiene 43.200 minutos. El 0,5 % son 216 minutos: **3 horas y 36 minutos** de caída permitida en el mes.

**Cómo se mide.** Un chequeo cada minuto a la portada del frontend y a `GET /` de la API. La disponibilidad del mes es chequeos correctos dividido por chequeos totales, en porcentaje. La ventana anunciada se puede dejar fuera de la cuenta solo si quedó escrita antes del corte (fecha, duración y motivo). Sin ese registro, el corte cuenta como caída.

ISO/IEC 25010, fiabilidad. El número sale del ERS, no de una meta inventada en el laboratorio.

---

## 3. Ventana de mantenimiento y migración (NFR-DIS-2)

**Ventana propuesta:** domingo, 02:00 a 04:00, hora de Chile, avisada con al menos 48 horas a los centros que usen el sistema.

Orden dentro de la ventana:

1. Copia de la base y de los documentos, antes de tocar el esquema.
2. Migración. Si falla, se vuelve a la copia del paso 1. No se “arregla” sobre los datos a medias.
3. Humo: login de admin, médico y paciente, y una lectura de ficha.
4. Se anota hora de inicio, hora de fin y si hubo vuelta atrás.

Eso es la migración segura que pide NFR-DIS-2. La semilla del dump inicial no reemplaza este paso (ver ET-14, respaldo).

---

## 4. Respaldo y prueba de recuperación

| Qué | Propuesta |
|-----|-----------|
| Qué se copia | Base `cuidarteplus` y los documentos clínicos |
| Cada cuánto | Una vez al día, fuera de la ventana de uso |
| Cuánto se guarda | 30 días |
| Dónde | Fuera del mismo disco del servidor, no solo el volumen Docker |
| Prueba | Una restauración al mes, en otro volumen, sin borrar el ambiente de pruebas |
| Registro | Fecha, duración, quién restauró y si los datos clínicos volvieron |

ISO/IEC 27001:2022, A.8.13. Ley 19.628 y Ley 20.584: la ficha no puede depender de un único disco. El 9 de diciembre, a las 22:32, se hizo una prueba de ese tipo en el laboratorio: un `pg_dump` volvió en otro volumen con las mismas 8 tablas (`Evidencias/ET-14/restore-prueba.txt`). La copia diaria y la retención de 30 días siguen sin existir. El detalle está en la ficha de respaldo de ET-14.

---

## 5. Parches de dependencias

`npm audit` en `BACKEND` y en `FRONTEND` se corre una vez al mes y cuando aparezca un aviso de una librería que el proyecto usa. El informe de `npm audit` es un insumo para decidir si se sube la versión. No es el único control: no ve la glosa con `err.message`, ni la falta de TLS, ni un fallo de autorización.

Corrida de esta versión, el 9 de diciembre de 2026, con `npm audit --package-lock-only` (no se aplicó ningún parche):

| Árbol | Dependencias | Críticas | Altas | Moderadas | Bajas |
|-------|--------------|----------|-------|-----------|-------|
| Backend | 159 | 1 (`proxy-addr`, transitiva) | 7, entre ellas `express` | 2, entre ellas `morgan` | 0 |
| Frontend | 396 | 1 (`cross-spawn`) | 17, entre ellas `axios`, `vite` y `react-router-dom` | 6 | 1 |

El detalle está en `Evidencias/ET-15/npm-audit.txt`. Esas cifras no reemplazan el Sonar de ET-13.

Después de subir una dependencia se repite el bloque de la sección 6.  
ISO/IEC 27001:2022, A.8.8 (gestión de vulnerabilidades técnicas).

---

## 6. Qué se vuelve a ejecutar después de un cambio

| Control | Herramienta | Dueño en esta ET | Qué tiene que seguir siendo cierto |
|---------|-------------|------------------|------------------------------------|
| Análisis estático | SonarQube, backend y frontend | Skarlett | Sin vulnerabilidades nuevas sin revisar. Tabla hallazgo → severidad → requisito |
| Análisis dinámico | OWASP ZAP | Ari | Sin hallazgos críticos nuevos en la sesión autenticada |
| Funcional y acceso | Suite de Nicolás (API y Selenium) | Nicolás | Los casos de RF-1 a RF-5 y las reglas de negocio siguen con el mismo resultado, o el cambio de resultado está explicado |
| Logs | La petición de ET-14 | Skarlett | La glosa del 500 no trae el mensaje interno |
| Configuración | Revisión de compose, Nginx y volumen | Skarlett | TLS, reposo y la copia de respaldo no se pierden en el despliegue |

ISO/IEC 27001:2022, A.8.29. ISO/IEC/IEEE 29119: la repetición es regresión, con el mismo caso y la evidencia archivada otra vez.

---

## 7. Diagrama de controles

El flujo propuesto de un cambio:

```mermaid
flowchart TD
  commit["1. Commit en la rama"] --> sonar["2. SonarQube de backend y frontend"]
  sonar --> build["3. Build de las imagenes Docker"]
  build --> pruebas["4. Pruebas: suite, ZAP y ficha de logs"]
  pruebas --> ventana["5. Ventana de mantenimiento"]
  ventana --> copia["Copia de la base antes de migrar"]
  copia --> despliegue["6. Despliegue con TLS"]
```

| Paso | Control que vive ahí | Norma o requisito | Hoy en el laboratorio |
|------|----------------------|-------------------|------------------------|
| 1. Commit | No entra `.env`, ni un dump de claves, ni capturas con secretos | ISO/IEC 27001 A.8.9; Ley 19.628 | `.env` está en `.gitignore`. El resto depende de la revisión de la persona |
| 2. Sonar | Análisis estático de este código, no de otro repositorio | NFR-SEG-5 y NFR-SEG-9; ISO/IEC 25010 seguridad; A.8.29 | No está enganchado al cambio. Se corre a mano en ET-13 |
| 3. Build | La imagen no lleva secretos de producción. `uploads` existe para que el `COPY` no falle | A.8.9 | `docker compose build` a mano |
| 4. Pruebas | Regresión funcional, ZAP y la glosa fija | A.8.29; ISO 29119 | Cada integrante las corre en su máquina |
| 5. Ventana y copia | 99,5 % y migración con vuelta atrás | NFR-DIS-1 y NFR-DIS-2; A.8.13 | No hay ventana ni copia periódica. Solo la semilla del primer arranque |
| 6. Despliegue | HTTPS en el proxy. Postgres sin puerto público | NFR-SEG-1; A.8.24 y A.8.20 | HTTP en 3334, 4445 y 15443 |

Texto equivalente, por si el informe va a Word y no dibuja Mermaid:

commit → Sonar (backend y frontend) → build Docker → pruebas (suite, ZAP, logs) → ventana, con copia previa → despliegue con TLS.

La misma figura, lista para insertar en Word o en la lámina, está en `ET-15-diagrama-controles.png` (y en `ET-15-diagrama-controles.svg`).

---

## 8. Qué decir en dos minutos

Cuidarte+ pide 99,5 % al mes. Eso son 3 horas y 36 minutos de caída en un mes de 30 días, medido con un chequeo por minuto a la portada y a la API. Los cambios van el domingo de 02:00 a 04:00, con copia antes de migrar y vuelta atrás si la migración falla. Después de cada cambio se repiten Sonar, ZAP y la suite funcional: `npm audit` solo avisa de librerías, no reemplaza esas pruebas. Hoy nada de eso está armado. El equipo levanta Docker a mano y el dibujo es la propuesta para sostener calidad, seguridad y norma después de esta entrega.
