# Rendimiento antes/después (RDA 3)

> Mediciones reales en este equipo (Windows, Chrome/Chromium headless, servidor
> local). Evidencias crudas: `lighthouse-antes*.report.json|html`,
> `lighthouse-despues*.report.json|html` y `build-produccion.txt`.
> "Antes" = frontend MVC del Reto 2 servido en `localhost:5500`;
> "después" = build de producción Vue servido en `localhost:4173` con la misma API.

## 1. Resultados Lighthouse

| Configuración | Rendimiento | Accesibilidad | Buenas prácticas | SEO |
|---|---|---|---|---|
| Antes · móvil | **72** | 100 | 96 | 100 |
| Antes · escritorio | **100** | 100 | 96 | 100 |
| Después · móvil | **51** | 100 | **100** | **100** |
| Después · escritorio | **49** | 100 | **100** | 92 → 100* |
| Producción (Netlify) · móvil | **55** | 100 | 100 | 100 |

Métricas móviles:

| Métrica | Antes | Después |
|---|---|---|
| FCP | 2,6 s | 1,9 s |
| LCP | 2,6 s | 2,2 s |
| TBT | 930 ms | 23.010 ms |
| CLS | 0 | 0,157 |
| Speed Index | — | 19,5 s |

\* El SEO de escritorio se midió antes de añadir `public/robots.txt`; tras el
arreglo, la corrida móvil ya da SEO 100. El resto de cifras de escritorio son de
la build anterior a los últimos ajustes.

Producción (`https://carresol.netlify.app`, Lighthouse 13.7.0, Chrome headless,
2026-12-07, `lighthouse-produccion.report.json`): FCP 2,1 s · LCP 2,5 s ·
**TBT 11.390 ms** · CLS 0,001 · Speed Index 15,1 s. El TBT sigue siendo anómalo en
esta máquina virtual; las cifras no se ajustaron y deben repetirse en un Chrome
normal.

## 2. Análisis honesto: por qué el rendimiento no llega a 85 en este equipo

- **La app no descarga de más**: el JS inicial es
  `index 11,52 kB + vue 41,36 kB + http (Axios) 21,65 kB = 74,5 kB gzip`
  (objetivo < 200 kB). El CSS: Bootstrap 30,7 kB + tema 5,2 kB gzip.
- **El TBT es el problema y es CPU**: los long tasks medidos por Lighthouse son
  la evaluación de Axios (5,2 s) y del chunk de Vue (3,1 s) en un equipo virtual
  lento con CPU simulada ×4. Este mismo equipo tarda ~5 s en crear cada entorno
  jsdom en Vitest; no es representativo de hardware normal.
- **El frontend legacy puntúa más alto en rendimiento aquí** porque pesa menos
  JS (sin framework, sin Pinia/Router/Axios) en una CPU patológica; en un equipo
  normal ambos rondarían el máximo. La migración gana en accesibilidad, buenas
  prácticas, SEO y arquitectura, y es la exigida por el reto.
- **CLS 0,157**: lo produce el intercambio de fuente (`font-display: swap`) del
  `h1` del hero. Mitigaciones posibles: autoalojar las fuentes con métricas de
  respaldo o `font-display: optional`; se documenta como mejora, no se aplica
  para no perder la tipografía de marca en la primera visita.

## 3. Optimizaciones aplicadas (y comprobadas)

- **Rutas con carga perezosa** (`() => import(...)`): el panel admin completo,
  checkout, cuenta, auth y detalle viven en chunks aparte (ver build).
- **`manualChunks`** por función: `vue`, `http` (Axios) y `bootstrap`.
- **Paneles de carrito/favoritos asíncronos**: se cargan solo al abrirlos.
- **Imágenes**: `loading="lazy"`, `decoding="async"`, `width`/`height`
  (evita CLS), `fetchpriority="high"` solo en el hero.
- **Fuentes**: `preconnect` a Google Fonts y `display=swap` con los pesos usados.
- **Caché SWR del catálogo** en localStorage: se pinta al instante y se revalida.
- **Dedupe de GET en vuelo**, **debounce de 300 ms** en el buscador y
  **cancelación útil** por `AbortSignal` de Axios.
- **Paginación de 8** y listas con `:key` estables; getters `computed`.
- **Metadatos**: `<title>` por ruta, `meta description`, favicon y `theme-color`.

## 4. Pendiente

- Repetir Lighthouse sobre la URL pública en un Chrome normal: la medición de
  producción ya se hizo (fila "Producción (Netlify)"), pero el TBT de esta
  máquina virtual sigue siendo anómalo.
- Evaluar `font-display: optional` o autoalojar fuentes para eliminar el CLS.
