import { expect, test } from '@playwright/test'

// Evidencias: se guardan fuera del frontend, en docs/evidencias/rda3/capturas/.
const CAPTURAS = '../docs/evidencias/rda3/capturas'

const admin = () => ({ email: process.env.SEED_ADMIN_EMAIL, password: process.env.SEED_ADMIN_PASSWORD })
const cliente = () => ({ email: process.env.SEED_USER_EMAIL, password: process.env.SEED_USER_PASSWORD })

async function login(page, { email, password }) {
  await page.goto('/login')
  await page.locator('#login-email').fill(email)
  await page.locator('#login-password').fill(password)
  await page.getByRole('button', { name: 'Entrar', exact: true }).click()
  await expect(page).not.toHaveURL(/\/login/, { timeout: 40000 })
}

test.beforeAll(() => {
  if (!process.env.SEED_ADMIN_EMAIL || !process.env.SEED_USER_EMAIL) {
    throw new Error('Faltan credenciales de seed en server/.env para ejecutar el E2E')
  }
})

test('1. catálogo público y detalle con variantes', async ({ page }) => {
  await page.goto('/catalogo')
  await expect(page.getByRole('heading', { name: 'Nuestra colección' })).toBeVisible({ timeout: 90000 })
  const tarjetas = page.locator('.card')
  await expect(tarjetas.first()).toBeVisible({ timeout: 90000 })
  await page.screenshot({ path: `${CAPTURAS}/e2e-01-catalogo.png`, fullPage: true })

  await tarjetas.first().locator('.btn-dorado').click()
  await expect(page.locator('#detalle-material')).toBeVisible()
  await expect(page.locator('#detalle-medida')).toBeVisible()
  await page.screenshot({ path: `${CAPTURAS}/e2e-02-detalle-producto.png`, fullPage: true })
})

test('2. cliente sin rol admin → /admin muestra 403', async ({ page }) => {
  await login(page, cliente())
  await page.goto('/admin')
  await expect(page.getByRole('heading', { name: 'No autorizado' })).toBeVisible()
  await page.screenshot({ path: `${CAPTURAS}/e2e-03-admin-403.png`, fullPage: true })
})

test('3. admin: CRUD completo de producto (crear, editar, eliminar)', async ({ page }) => {
  const nombre = `TEST-E2E-${Date.now()}`
  const editado = `${nombre}-EDIT`
  await login(page, admin())
  await page.goto('/admin/productos')
  await expect(page.getByRole('heading', { name: /Productos \(/ })).toBeVisible({ timeout: 40000 })

  // Crear
  await page.getByRole('button', { name: 'Crear un producto nuevo' }).click()
  await page.locator('#prod-nombre').fill(nombre)
  await page.locator('#prod-precio-base').fill('99.99')
  await page.locator('input[aria-label="URL de la imagen"]').fill('assets/img/anillos/anillo-carresol-banda.jpg')
  await page.locator('input[aria-label="Texto alternativo de la imagen"]').fill('Anillo de prueba E2E')
  await page.locator('input[aria-label="Medida o talla de la variante"]').fill('7')
  await page.locator('input[aria-label="Precio de la variante"]').fill('99.99')
  await page.getByRole('dialog').getByRole('button', { name: 'Guardar', exact: true }).click()

  const filaCreada = page.locator('tr', { hasText: nombre })
  await expect(filaCreada).toBeVisible({ timeout: 40000 })
  await page.screenshot({ path: `${CAPTURAS}/e2e-04-admin-producto-creado.png`, fullPage: true })

  // Editar
  await filaCreada.getByRole('button', { name: `Editar ${nombre}` }).click()
  await page.locator('#prod-nombre').fill(editado)
  await page.getByRole('dialog').getByRole('button', { name: 'Guardar', exact: true }).click()
  const filaEditada = page.locator('tr', { hasText: editado })
  await expect(filaEditada).toBeVisible({ timeout: 40000 })
  await page.screenshot({ path: `${CAPTURAS}/e2e-05-admin-producto-editado.png`, fullPage: true })

  // Eliminar
  await filaEditada.getByRole('button', { name: `Eliminar ${editado}` }).click()
  await page.getByRole('dialog').getByRole('button', { name: 'Eliminar', exact: true }).click()
  await expect(page.locator('tr', { hasText: editado })).toHaveCount(0, { timeout: 40000 })
  await page.screenshot({ path: `${CAPTURAS}/e2e-06-admin-producto-eliminado.png`, fullPage: true })
})

test('4. flujo de compra: carrito → login → checkout → pedido → mi cuenta', async ({ page }) => {
  await page.goto('/catalogo')
  await expect(page.locator('.card').first()).toBeVisible({ timeout: 90000 })

  // Abre un producto con stock y agrégalo; si no se puede, prueba otro.
  let agregado = false
  const tarjetas = page.locator('.card')
  for (let i = 0; i < (await tarjetas.count()) && !agregado; i += 1) {
    const verDetalle = tarjetas.nth(i).locator('.btn-dorado')
    if (!(await verDetalle.isEnabled())) continue
    await verDetalle.click()
    await expect(page.locator('#detalle-material')).toBeVisible({ timeout: 30000 })
    const agregar = page.locator('.selector-variante button[type="submit"]')
    if (await agregar.isEnabled()) {
      await agregar.click()
      agregado = true
    } else {
      await page.getByRole('link', { name: /Volver al catálogo/ }).click()
      await expect(page.getByRole('heading', { name: 'Nuestra colección' })).toBeVisible({ timeout: 30000 })
    }
  }
  expect(agregado).toBe(true)

  // Carrito → finalizar exige login
  await page.getByRole('button', { name: 'Abrir carrito de compras' }).first().click()
  await expect(page.getByRole('dialog', { name: 'Carrito de compras' })).toBeVisible()
  await page.getByRole('button', { name: 'Finalizar compra' }).click()
  await expect(page).toHaveURL(/\/login/)

  // Login del cliente y vuelta al checkout
  await page.locator('#login-email').fill(cliente().email)
  await page.locator('#login-password').fill(cliente().password)
  await page.getByRole('button', { name: 'Entrar', exact: true }).click()
  await expect(page).toHaveURL(/\/checkout/, { timeout: 40000 })
  await expect(page.getByRole('heading', { name: 'Finalizar compra' })).toBeVisible()

  // Paso 1: dirección existente o nueva.
  const radios = page.locator('input[name="checkout-direccion"]')
  if ((await radios.count()) > 0) {
    await radios.first().check()
  } else {
    await page.getByRole('button', { name: /Usar otra dirección/ }).click()
    await page.locator('#chk-alias').fill('E2E Casa')
    await page.locator('#chk-destinatario').fill('Cliente E2E')
    await page.locator('#chk-telefono').fill('0991234567')
    await page.locator('#chk-provincia').fill('Pichincha')
    await page.locator('#chk-ciudad').fill('Quito')
    await page.locator('#chk-callePrincipal').fill('Av. E2E')
    await page.locator('#chk-numeracion').fill('E2-10')
    await page.getByRole('button', { name: 'Guardar dirección' }).click()
  }
  await page.getByRole('button', { name: 'Continuar al pago' }).click()

  // Paso 2: pago simulado. El total supera los $50, así que la facturación es obligatoria.
  await expect(page.locator('legend', { hasText: '2. Método de pago' })).toBeVisible()
  await expect(page.locator('#checkout-fact-consumidor_final')).toBeDisabled()
  await page.locator('#checkout-fact-cedula').check()
  await page.locator('#checkout-identificacion').fill('0102030400')
  await page.getByRole('button', { name: 'Revisar pedido' }).click()

  // Paso 3: confirmar (el servidor valida stock y recalcula totales).
  await expect(page.locator('legend', { hasText: '4. Confirmación' })).toBeVisible()
  await page.screenshot({ path: `${CAPTURAS}/e2e-07-checkout-confirmacion.png`, fullPage: true })
  await page.getByRole('button', { name: 'Confirmar pedido' }).click()

  await expect(page.getByRole('heading', { name: '¡Pedido confirmado!' })).toBeVisible({ timeout: 60000 })
  await page.screenshot({ path: `${CAPTURAS}/e2e-08-pedido-confirmado.png`, fullPage: true })

  // Mi cuenta → mis pedidos
  await page.goto('/cuenta')
  await page.getByRole('tab', { name: 'Mis pedidos' }).click()
  await expect(page.locator('.pedido').first()).toBeVisible({ timeout: 40000 })
  await page.screenshot({ path: `${CAPTURAS}/e2e-09-mis-pedidos.png`, fullPage: true })

  // Una compra nueva no debe mostrar la confirmación de la anterior.
  await page.goto('/checkout')
  await expect(page).toHaveURL(/\/catalogo/)
  await expect(page.getByRole('heading', { name: '¡Pedido confirmado!' })).toHaveCount(0)
})

test('5. sesión eliminada → ruta protegida redirige al login', async ({ page }) => {
  await login(page, cliente())
  // Al cargar /cuenta la app revalida el token contra /auth/me; si se borra el
  // almacenamiento antes de que responda, la respuesta vuelve a guardar la sesión.
  // Se espera esa revalidación antes de simular la eliminación del token.
  const revalidacion = page
    .waitForResponse((r) => r.url().includes('/api/auth/me'), { timeout: 60000 })
    .catch(() => {})
  await page.goto('/cuenta')
  await expect(page.getByRole('heading', { name: 'Mi cuenta' })).toBeVisible()
  await revalidacion
  await page.evaluate(() => sessionStorage.clear())
  await page.goto('/checkout')
  await expect(page).toHaveURL(/\/login/)
})

test('7. móvil: el menú ☰ carga cerrado, abre y se cierra al navegar', async ({ page }) => {
  await page.setViewportSize({ width: 375, height: 812 })
  await page.goto('/contacto')

  const boton = page.locator('.btn-hamburguesa')
  const menu = page.locator('#menu-principal')

  await expect(boton).toBeVisible()
  await expect(boton).toHaveAttribute('aria-expanded', 'false')
  await expect(menu).toBeHidden()
  expect(
    await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth),
  ).toBe(true)

  await boton.click()
  await expect(boton).toHaveAttribute('aria-expanded', 'true')
  await expect(menu).toBeVisible()
  await page.screenshot({ path: `${CAPTURAS}/movil-despues-e2e-375-menu-abierto.png` })

  await menu.getByRole('link', { name: 'Catálogo' }).click()
  await expect(page).toHaveURL(/\/catalogo/)
  await expect(menu).toBeHidden()
  await expect(boton).toHaveAttribute('aria-expanded', 'false')
})
