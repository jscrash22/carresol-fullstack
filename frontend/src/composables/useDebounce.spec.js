import { mount } from '@vue/test-utils'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { defineComponent, ref } from 'vue'
import { useDebounce } from '@/composables/useDebounce'

const Host = defineComponent({
  setup() {
    const texto = ref('')
    const retrasado = useDebounce(texto, 300)
    return { texto, retrasado }
  },
  template: '<div>{{ retrasado }}</div>',
})

describe('useDebounce', () => {
  afterEach(() => vi.useRealTimers())

  it('solo propaga el valor cuando deja de cambiar durante el retraso', async () => {
    vi.useFakeTimers()
    const wrapper = mount(Host)
    wrapper.vm.texto = 'a'
    await wrapper.vm.$nextTick()
    wrapper.vm.texto = 'ab'
    await wrapper.vm.$nextTick()
    await vi.advanceTimersByTimeAsync(200)
    expect(wrapper.vm.retrasado).toBe('')
    await vi.advanceTimersByTimeAsync(100)
    await wrapper.vm.$nextTick()
    expect(wrapper.vm.retrasado).toBe('ab')
    expect(wrapper.text()).toContain('ab')
  })
})
