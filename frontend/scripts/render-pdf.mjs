// Renderiza el PDF del RDA 3 desde docs/RDA3/fuente.html usando Chromium.
// Uso (desde frontend/): npm run pdf
import { chromium } from '@playwright/test'
import { dirname, resolve } from 'node:path'
import { fileURLToPath, pathToFileURL } from 'node:url'

const aqui = dirname(fileURLToPath(import.meta.url))
const raiz = resolve(aqui, '..', '..')
const html = resolve(raiz, 'docs', 'RDA3', 'fuente.html')
const pdf = resolve(raiz, 'docs', 'RDA3', 'RDA3_Carresol_Solorzano_Sanchez.pdf')
const preview = resolve(raiz, 'docs', 'RDA3', 'preview.png')

const navegador = await chromium.launch()
const pagina = await navegador.newPage({ viewport: { width: 794, height: 1123 } })
// Sin red externa para las fuentes: se usan las tipografías de respaldo del sistema.
await pagina.route(/fonts\.(googleapis|gstatic)\.com/, (ruta) => ruta.abort())
await pagina.goto(pathToFileURL(html).href, { waitUntil: 'domcontentloaded' })
await pagina.evaluate(() => document.fonts?.ready)
await pagina.waitForTimeout(800)

const rotas = await pagina.evaluate(() =>
  [...document.images].filter((i) => !i.complete || !i.naturalWidth).map((i) => i.src),
)
if (rotas.length) {
  console.error('Imágenes que no cargaron:', rotas)
  process.exitCode = 1
}

await pagina.pdf({
  path: pdf,
  format: 'A4',
  printBackground: true,
  margin: { top: '18mm', bottom: '18mm', left: '16mm', right: '16mm' },
})
await pagina.screenshot({ path: preview, fullPage: true })
console.log(`PDF generado: ${pdf}`)
console.log(`Vista previa: ${preview}`)
await navegador.close()
