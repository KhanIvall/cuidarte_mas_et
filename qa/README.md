# QA ET — Nicolás Barra

**Core:** Cucumber + Gherkin + Selenium (Chromedriver).  
**Capturas:** paso `guardo captura` → `Evidencias/ET-04/*.png`.

## Corrida oficial

```bash
# Raíz del repo: Docker arriba (3334 / 4445)
cd qa
npm ci
npm run run:nicolas
```

Genera:

- `Evidencias/ET-03/resultados_ET03.md` (script, incluye RF-2.7 / 2.8)
- `reports/cucumber-report-ui.html` (10 escenarios `@ui`)
- `reports/cucumber-report-api.html` (escenarios `@api`)
- `Evidencias/ET-04/CORRIDA_OFICIAL.md` + PNG canónicos

## Scripts sueltos

| Comando | Uso |
|---------|-----|
| `npm run test:ui` | Solo Selenium UI |
| `npm run test:api` | Solo API Gherkin |
| `npm run et03:api` | Matriz ET-03 sin Cucumber |
| `npm run et05:sqlmap` | SQLMap (ET-05) |
| `npm run et06:trafico` | Tráfico HTTP (ET-06) |

Variables: `BASE_URL`, `API_URL`, `HEADLESS=false` para ver el navegador.