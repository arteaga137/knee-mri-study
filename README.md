# Rodilla: de la lesión a la vuelta

App web de un solo archivo (HTML + three.js r128) que explica en 3D una lesión de rodilla
—rotura del ligamento cruzado anterior y menisco externo discoide— desde las resonancias
hasta la operación y la recuperación día a día.

Es un proyecto personal y orientativo: no es un documento clínico.

## Qué hay aquí

| Ruta | Qué es |
|---|---|
| `rodilla-discoide.html` | Fuente comentada de la app. Es lo que se edita. |
| `site/knee_lod.json`, `site/knee_real.json` | Modelo 3D de los huesos (ligero y completo), ya suavizado. |
| `perf/` | Compilación y medición: `build.sh`, `dist.js` (minifica), `serve.js` (servidor local), `ready.js`, `mklod.py`, `export_smooth.js`. |
| `hv/`, `mob/` | Pruebas con Playwright: regresión de secciones, reproductores, vista móvil, fecha, gráfica del injerto. |
| `plan/` | Proyección en planta del menisco (lámina técnica). |
| `dcmtool/` | Utilidades para leer series DICOM y montar cortes. No incluye imágenes. |
| `MOBILE-DESIGN.md`, `design-baseline.json` | Mapa de navegación, reglas de la capa móvil y hallazgos de la auditoría. |
| `widget/` | Widget de iPhone «Mi recuperación», la vista «Hoy» en la pantalla de inicio. La fecha de la operación se elige en el propio widget; no está en el código. Sus fases y textos son una copia de `HEAL_T` y `HOY_NOTE`: si cambian en la app, hay que cambiarlos también en `widget/widget.js`. |

## Lo que NO hay, a propósito

Resonancias (DICOM o imágenes), escaneos 3D de la pierna, vídeo de la operación, informes
médicos y capturas de pantalla. El `.gitignore` los bloquea. La fecha de la operación tampoco
está en el código: la escribe el usuario y se guarda solo en su navegador.

## Compilar y probar

```bash
(cd perf && npm install)       # una vez: instala terser, el minificador
bash perf/build.sh              # fuente → dist/ (minificado) y site/index.html (copia local)
node perf/serve.js site 8793    # servidor local con gzip
node hv/regr.js                 # regresión general (necesita Playwright y Chromium)
```

Para la copia local de pruebas hacen falta además three.js r128 y
OrbitControls en `site/vendor/` (no incluidos: se descargan de jsDelivr, versión 0.128.0).
Las imágenes de resonancia que usa la app no están en el repositorio, así que en local esas
vistas salen vacías.
