# ET-05 SQLMap — conclusión

Fecha: 2026-12-09T23:26:02.324Z (corregida tras releer salidas)
Objetivo: solo localhost http://localhost:4445

| Objetivo | Conclusión | Requisito |
|----------|------------|-----------|
| POST /autenticacion/login (JSON) | no concluyente / no inyectable en prueba boolean nivel 1 | NFR-SEG-5 |
| GET /pacientes/buscar/rut/:rut (con auth) | no explotable (boolean level 1) | NFR-SEG-5 |

Frase: con SQLMap `--level=1 --risk=1 --technique=B`, login y búsqueda por RUT **no aparecen inyectables**; conclusión operativa **no explotable en el alcance ejecutado** (NFR-SEG-5). Re-ejecutar con mayor level/risk si la defensa lo exige.

Salidas crudas: sqlmap_login.txt, sqlmap_busqueda_rut.txt, sqlmap_busqueda_rut_auth.txt
