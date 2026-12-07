import { defineConfig, devices } from '@playwright/test'
import { existsSync, readFileSync } from 'node:fs'
import { fileURLToPath } from 'node:url'

// Credenciales de la demo desde server/.env (nunca se imprimen ni se versionan).
const rutaEnv = fileURLToPath(new URL('../server/.env', import.meta.url))
if (existsSync(rutaEnv)) {
  for (const linea of readFileSync(rutaEnv, 'utf8').split(/\r?\n/)) {
    if (!linea || linea.trim().startsWith('#') || !linea.includes('=')) continue
    const i = linea.indexOf('=')
    const clave = linea.slice(0, i).trim()
    if (!(clave in process.env)) process.env[clave] = linea.slice(i + 1).trim()
  }
}

export default defineConfig({
  testDir: './e2e',
  timeout: 180000,
  expect: { timeout: 30000 },
  fullyParallel: false,
  workers: 1,
  reporter: [['list']],
  use: {
    baseURL: 'http://localhost:5173',
    trace: 'retain-on-failure',
    screenshot: 'only-on-failure',
  },
  projects: [{ name: 'chromium', use: { ...devices['Desktop Chrome'] } }],
  // El backend debe estar levantado aparte (http://localhost:3000).
  // En pruebas contra producción (PROD_URL) no se levanta el servidor de desarrollo.
  webServer: process.env.PROD_URL
    ? undefined
    : {
        command: 'npm run dev',
        url: 'http://localhost:5173',
        reuseExistingServer: true,
        timeout: 180000,
        env: { VITE_API_URL: process.env.VITE_API_URL || 'http://localhost:3000/api' },
      },
})

