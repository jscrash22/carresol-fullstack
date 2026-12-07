import { mount } from '@vue/test-utils'
import { describe, expect, it } from 'vitest'
import GaleriaProducto from '@/components/catalogo/GaleriaProducto.vue'

const producto = {
  id: 1,
  nombre: 'Reloj de prueba',
  imagen: 'assets/img/relojes/reloj-carresol-imperial.jpg',
  imagenes: [
    { url: 'assets/img/relojes/reloj-carresol-imperial.jpg', altText: 'Principal', esPrincipal: true },
    { url: 'assets/img/relojes/reloj-carresol-imperial.jpg', altText: 'Repetida' },
    { url: 'assets/img/relojes/otra-vista.jpg', altText: 'Otra vista' },
  ],
}

describe('GaleriaProducto', () => {
  it('no repite la imagen principal como miniatura', () => {
    const wrapper = mount(GaleriaProducto, { props: { producto } })
    const miniaturas = wrapper.findAll('.detalle-miniaturas img')
    expect(miniaturas).toHaveLength(1)
    expect(miniaturas[0].attributes('src')).toContain('otra-vista.jpg')
  })

  it('al elegir una miniatura cambia la imagen principal', async () => {
    const wrapper = mount(GaleriaProducto, { props: { producto } })
    const miniatura = wrapper.get('.detalle-miniaturas img')
    await miniatura.trigger('click')
    const principal = wrapper.get('.detalle-imagen')
    expect(principal.attributes('src')).toContain('otra-vista.jpg')
    expect(principal.attributes('src')).toBe(miniatura.attributes('src'))
  })
})
