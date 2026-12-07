import { expect, test } from '@playwright/test'

// Evidencia de herramientas del navegador sin interfaz: consola, red y
// almacenamiento. No imprime valores de token ni credenciales, solo claves.
test('6. consola sin errores y almacenamiento sin secretos', async ({ page }) => {
  const errores = []
  const peticiones = []
  page.on('console', (mensaje) => {
    if (mensaje.type() === 'error') errores.push(mensaje.text())
  })
  page.on('pageerror', (error) => errores.push(String(error)))
  page.on('response', (respuesta) => {
    if (!respuesta.url().includes('/api/')) return
    const ruta = new URL(respuesta.url()).pathname
    peticiones.push(`${respuesta.status()} ${respuesta.request().method()} ${ruta}`)
  })

  await page.goto('/login')
  await page.locator('#login-email').fill(process.env.SEED_USER_EMAIL)
  await page.locator('#login-password').fill(process.env.SEED_USER_PASSWORD)
  await page.getByRole('button', { name: 'Entrar', exact: true }).click()
  await expect(page).not.toHaveURL(/\/login/, { timeout: 40000 })

  await page.goto('/cuenta')
  await expect(page.getByRole('heading', { name: 'Mi cuenta' })).toBeVisible()

  const almacen = await page.evaluate(() => ({
    sesion: Object.keys(sessionStorage).sort(),
    local: Object.keys(localStorage).sort(),
  }))
  console.log('APPLICATION sessionStorage:', almacen.sesion.join(', '))
  console.log('APPLICATION localStorage:', almacen.local.join(', '))
  console.log('NETWORK:', [...new Set(peticiones)].join(' | '))

  // La sesión vive en sessionStorage (nunca en localStorage) y no hay secretos.
  expect(almacen.sesion).toContain('carresol_token')
  expect(almacen.local.some((clave) => clave.includes('token'))).toBe(false)
  const volcado = await page.evaluate(() => JSON.stringify({ ...localStorage, ...sessionStorage }))
  expect(volcado).not.toMatch(/password|contraseña|jwt_secret/i)

  // Consola limpia: sin errores de Vue ni de la aplicación.
  expect(errores).toEqual([])
})
