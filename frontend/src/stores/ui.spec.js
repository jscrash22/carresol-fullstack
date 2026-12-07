import { createPinia, setActivePinia } from 'pinia'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { useUiStore } from '@/stores/ui'

describe('store ui', () => {
  beforeEach(() => setActivePinia(createPinia()))
  afterEach(() => vi.useRealTimers())

  it('muestra y cierra toasts automáticamente', () => {
    vi.useFakeTimers()
    const ui = useUiStore()
    ui.toast('Hola', 'ok')
    expect(ui.toasts).toHaveLength(1)
    vi.advanceTimersByTime(3900)
    expect(ui.toasts).toHaveLength(0)
  })

  it('persiste y limpia el aviso global', () => {
    const ui = useUiStore()
    ui.guardarAvisoGlobal('Usuario creado', 'exito')
    expect(sessionStorage.getItem('carresol_aviso_global')).toContain('Usuario creado')
    ui.leerAvisoGlobal()
    expect(ui.avisoGlobal.tipo).toBe('exito')
    ui.limpiarAvisoGlobal()
    expect(sessionStorage.getItem('carresol_aviso_global')).toBeNull()
  })

  it('gestiona el aviso de servidor despertando', () => {
    const ui = useUiStore()
    ui.mostrarDespertar('El servidor está despertando… (5 s)')
    expect(ui.servidorDespertando).toContain('5 s')
    ui.ocultarDespertar()
    expect(ui.servidorDespertando).toBeNull()
  })
})
