import { expect, test } from '@playwright/test'

// Pruebas de producción (solo lectura). Se ejecutan con PROD_URL definida:
//   $env:PROD_URL = 'https://carresol.netlify.app'; npx playwright test produccion
// No crean pedidos ni usuarios: solo cargan el sitio y navegan el catálogo real.
const URL_PROD = process.env.PROD_URL

test.skip(!URL_PROD, 'Define PROD_URL para probar producción')

test('producción: carga, ruta profunda, catálogo real y detalle', async ({ page }) => {
  const errores = []
  page.on('console', (mensaje) => {
    if (mensaje.type() === 'error') errores.push(mensaje.text())
  })
  page.on('pageerror', (error) => errores.push(String(error)))

  // 1. Inicio
  await page.goto(URL_PROD, { waitUntil: 'load', timeout: 180000 })
  await expect(page.getByRole('heading', { name: /Elegancia que brilla/ })).toBeVisible({ timeout: 60000 })
  await page.screenshot({ path: '../docs/evidencias/rda3/capturas/prod-01-inicio.png', fullPage: true })

  // 2. Ruta profunda servida por el SPA fallback (sin 404) + catálogo de la API real
  const respuesta = await page.goto(`${URL_PROD}/catalogo`, { waitUntil: 'load', timeout: 180000 })
  expect(respuesta?.status()).toBe(200)
  await expect(page.locator('.card').first()).toBeVisible({ timeout: 180000 })
  await page.screenshot({ path: '../docs/evidencias/rda3/capturas/prod-02-catalogo.png', fullPage: true })

  // 3. Detalle con variantes
  await page.locator('.card').first().locator('.btn-dorado').click()
  await expect(page.locator('#detalle-material')).toBeVisible({ timeout: 60000 })
  await page.screenshot({ path: '../docs/evidencias/rda3/capturas/prod-03-detalle.png', fullPage: true })

  // 4. Recarga directa en ruta profunda (history mode)
  await page.goto(`${URL_PROD}/producto/${page.url().split('/').pop()}`, { timeout: 180000 })
  await expect(page.locator('#detalle-material')).toBeVisible({ timeout: 60000 })

  expect(errores).toEqual([])
})
