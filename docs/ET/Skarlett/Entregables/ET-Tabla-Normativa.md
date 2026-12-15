# Tabla normativa de apoyo — Skarlett

**Fecha:** 9 de diciembre de 2026  
**Uso:** insumo para Ninna (IE1 e IE3). No es el informe.  
**Ley 21.719:** horizonte. El análisis del equipo la deja fuera de lo exigible para este caso. No se anota como incumplimiento.

Las filas de clave y de ficha no se cierran aquí. Si el handoff de Ari o de Nicolás trae otro resultado, manda ese handoff.

| Control del ERS | Norma o ley | Estado en esta versión | Evidencia |
|-----------------|-------------|------------------------|-----------|
| Clave y hash (NFR-SEG-2) | Ley 19.628 (seguridad del dato personal). ISO/IEC 27001:2022, A.8.24 | Lo cierra Ari | ET-10 |
| Ficha y acceso por rol (NFR-SEG-4, RB-1 a RB-3) | Ley 20.584. Decreto Supremo 41 | Lo cierra Nicolás | ET-03 |
| Tránsito (NFR-SEG-1) | ISO/IEC 27001:2022, A.8.24 y A.8.20. ISO/IEC 25010, confidencialidad | No cumple. Frontend, API y Postgres van en HTTP | ET-14, ficha TLS |
| Reposo (NFR-SEG-3) | ISO/IEC 27001:2022, A.8.24. Ley 19.628. Ley 20.584 | No cumple. Ficha y PDF en PostgreSQL, sin cifrado de columna ni de disco | ET-14, ficha de reposo |
| Respaldo (NFR-SEG-7, NFR-DIS-2) | ISO/IEC 27001:2022, A.8.13. ISO/IEC 25010, fiabilidad | Cumple parcial. El dump solo siembra el volumen vacío. El 9 de diciembre una copia se restauró en otro volumen y coincidió. No hay copia diaria | ET-14, ficha de respaldo y `restore-prueba.txt` |
| Logs (NFR-SEG-6) | ISO/IEC 27001:2022, A.8.15. ISO/IEC 25010, confidencialidad | No cumple. 35 glosas devuelven el mensaje de la excepción | ET-14, ficha de logs |
| Datos personales en general (NFR-SEG-8) | Ley 19.628. Ley 20.584 y DS 41 para la ficha. Ley 21.719 solo como horizonte | Parcial, por las filas de tránsito, reposo, logs y respaldo. El acceso por rol lo cierra Nicolás | ET-14 y ET-03 |

Una línea por hallazgo, para pegar junto al resultado:

- Logs: el cliente recibe el error interno. Eso rompe el registro seguro (A.8.15) y la confidencialidad (25010).
- TLS: las comunicaciones de este laboratorio van en claro. NFR-SEG-1 pide TLS (el ERS escribe “TSL”).
- Reposo: la ficha y el PDF están en la base sin cifrado. Ley 19.628 y Ley 20.584 piden cuidar ese dato. A.8.24 pide criptografía.
- Respaldo: hay semilla de laboratorio y una restauración probada el 9 de diciembre. No hay política de copia diaria (A.8.13).
