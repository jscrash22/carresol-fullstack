import { mount } from '@vue/test-utils'
import { describe, expect, it } from 'vitest'
import BaseModal from '@/components/base/BaseModal.vue'

function montar(props = {}) {
  return mount(BaseModal, {
    props: { abierto: true, etiqueta: 'Ventana de prueba', ...props },
    global: { stubs: { teleport: true } },
  })
}

describe('BaseModal', () => {
  it('se muestra como diálogo modal accesible solo cuando abierto', async () => {
    const wrapper = montar()
    expect(wrapper.find('[role="dialog"]').exists()).toBe(true)
    expect(wrapper.find('[role="dialog"]').attributes('aria-modal')).toBe('true')
    expect(wrapper.find('[role="dialog"]').attributes('aria-label')).toBe('Ventana de prueba')
    expect(wrapper.find('button[aria-label="Cerrar ventana"]').exists()).toBe(true)
    await wrapper.setProps({ abierto: false })
    expect(wrapper.find('[role="dialog"]').exists()).toBe(false)
  })

  it('cierra con Esc y con clic en el fondo', async () => {
    const wrapper = montar()
    await wrapper.vm.$nextTick()
    document.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape' }))
    expect(wrapper.emitted('cerrar')).toHaveLength(1)
    await wrapper.find('[role="dialog"]').trigger('click')
    expect(wrapper.emitted('cerrar')).toHaveLength(2)
    wrapper.unmount()
  })

  it('no cierra al hacer clic dentro del panel', async () => {
    const wrapper = montar()
    await wrapper.find('.modal-carresol__panel').trigger('click')
    expect(wrapper.emitted('cerrar')).toBeUndefined()
    wrapper.unmount()
  })

  it('devuelve el foco al disparador al cerrar', async () => {
    const disparador = document.createElement('button')
    document.body.appendChild(disparador)
    disparador.focus()
    const wrapper = montar()
    await wrapper.setProps({ abierto: false })
    expect(document.activeElement).toBe(disparador)
    disparador.remove()
  })

  it('al desmontarse abierto libera el bloqueo de scroll del body', async () => {
    const wrapper = montar()
    await wrapper.vm.$nextTick()
    expect(document.body.classList.contains('modal-abierto')).toBe(true)

    wrapper.unmount()
    expect(document.body.classList.contains('modal-abierto')).toBe(false)
  })

  it('mantiene el bloqueo mientras quede otro modal abierto', () => {
    const primero = montar()
    const segundo = montar()

    primero.unmount()
    expect(document.body.classList.contains('modal-abierto')).toBe(true)

    segundo.unmount()
    expect(document.body.classList.contains('modal-abierto')).toBe(false)
  })
})
