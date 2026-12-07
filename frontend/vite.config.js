import { configDefaults, defineConfig } from 'vitest/config'
import { fileURLToPath, URL } from 'node:url'
import vue from '@vitejs/plugin-vue'

// Configuración de build, dev y pruebas del frontend Vue de Carresol.
export default defineConfig({
  plugins: [vue()],
  resolve: {
    alias: {
      '@': fileURLToPath(new URL('./src', import.meta.url)),
    },
  },
  server: {
    port: 5173,
  },
  build: {
    // Separa vendors para que el chunk inicial de la app sea pequeño y cacheable.
    // Vite 8 (Rolldown) exige manualChunks como función.
    rollupOptions: {
      output: {
        manualChunks(id) {
          if (!id.includes('node_modules')) return undefined
          if (id.includes('bootstrap')) return 'bootstrap'
          if (id.includes('axios')) return 'http'
          if (id.includes('vue') || id.includes('pinia')) return 'vue'
          return undefined
        },
      },
    },
  },
  test: {
    environment: 'jsdom',
    globals: true,
    setupFiles: ['./tests/setup.js'],
    exclude: [...configDefaults.exclude, 'e2e/**'],
    // jsdom tarda en crearse en este equipo (Windows + OneDrive): margen amplio
    // para que la instrumentación de cobertura no provoque timeouts falsos.
    testTimeout: 20000,
    coverage: {
      provider: 'v8',
      reporter: ['text', 'html'],
      include: ['src/**/*.{js,vue}'],
      exclude: ['src/main.js'],
    },
  },
})
