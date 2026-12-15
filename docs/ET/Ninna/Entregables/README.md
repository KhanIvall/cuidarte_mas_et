# Entregables de Ninna

> **Archivos para entregar:** los zips de [`../../Entrega_Final/`](../../Entrega_Final/). Esta carpeta contiene las bases de trabajo.

Entregables de esta ET. El informe y la presentación incorporan el cierre de Ari del 15 de diciembre de 2026: ZAP, navegadores, escritura bajo carga y portada en red móvil emulada. También incorporan la corrida oficial de Nicolás del 15 de diciembre: interfaz 10/10 y API 10/10 con Cucumber y Selenium, 13 capturas (`Evidencias/ET-04/CORRIDA_OFICIAL.md`) y la edición y la baja de usuarios por API. RF-2.7 cumple en la edición probada, con la asignación de roles abierta en HZ-11, y RF-2.8 no cumple (HTTP 500 con DELETE físico, HZ-16).

| Carpeta | Archivo | Estado |
|---|---|---|
| `01-Matriz-y-plan/` | `ET-01-Matriz-trazabilidad.docx` | Borrador. 42 filas |
| `01-Matriz-y-plan/` | `ET-02-Plan-de-pruebas.docx` | Borrador. CP-01 a CP-32 |
| `02-Informe/` | `ET-Informe-base.docx` | Base de los 9 apartados. No es el PDF final |
| `02-Informe/` | `ET_001V_Cuidarte-Mas.pdf` | PDF final del informe, 53 páginas |
| `03-Presentacion/` | `ET-Presentacion-base.pptx` | 15 láminas, mismo formato que la EP6, texto de esta ET |
| `03-Presentacion/html/` | `index.html` | El mismo mazo HTML de la EP6, con el texto de esta ET. Se abre con el comando de abajo |
| `03-Presentacion/` | `ET-Presentacion.pdf` | PDF del mazo HTML, impreso a 1280×720 con su CSS de impresión (16 láminas) |
| `03-Presentacion/` | `ET-Guion-base.docx` | Guion de 10 minutos alineado a esas láminas |

## Abrir la presentación

Desde esta carpeta, en PowerShell:

```powershell
Start-Process .\03-Presentacion\html\index.html
```

Abre el mazo en el navegador, sin servidor. Las flechas cambian de lámina, F pone pantalla completa y N muestra las notas.

La presentación y el informe de noviembre, sin reescribir, están en [`../Referencia/EV5-6/`](../Referencia/EV5-6/).
