import { mount } from '@vue/test-utils'
import { describe, expect, it } from 'vitest'
import PedidoCard from '@/components/pedidos/PedidoCard.vue'

const pedido = {
  id: 3,
  numeroPedido: 'PED-3',
  estado: 'pendiente',
  total: 115,
  createdAt: '2026-12-07T10:00:00.000Z',
  items: [{ nombreProducto: 'Anillo Aurora', cantidad: 1, precioUnitario: 100, subtotal: 100, material: 'Oro', medida: '7' }],
  pago: { metodo: 'tarjeta', estado: 'pendiente', monto: 115 },
  envio: { estado: 'preparando', transportista: 'Servientrega', costo: 10 },
  factura: { numero: '001-001-1', claveAcceso: '123', total: 115 },
  historial: [{ estadoNuevo: 'pendiente', comentario: 'Creado', createdAt: '2026-12-07T10:00:00.000Z' }],
}

describe('PedidoCard', () => {
  it('muestra la cabecera y el detalle colapsado', () => {
    const wrapper = mount(PedidoCard, { props: { pedido } })
    expect(wrapper.text()).toContain('Pedido n.º PED-3')
    expect(wrapper.text()).toContain('$115.00')
    expect(wrapper.find('.detalle-pedido').element.style.display).toBe('none')
    expect(wrapper.find('button[aria-expanded="false"]').exists()).toBe(true)
  })

  it('expande items, pago, envío, factura e historial', async () => {
    const wrapper = mount(PedidoCard, { props: { pedido } })
    await wrapper.find('button[aria-expanded]').trigger('click')
    expect(wrapper.find('.detalle-pedido').element.style.display).not.toBe('none')
    expect(wrapper.text()).toContain('Anillo Aurora')
    expect(wrapper.text()).toContain('Servientrega')
    expect(wrapper.text()).toContain('001-001-1')
    expect(wrapper.text()).toContain('Historial de estados')
    expect(wrapper.find('button[aria-expanded="true"]').exists()).toBe(true)
  })

  it('solo ofrece cancelar mientras el pedido no está en camino', async () => {
    const wrapper = mount(PedidoCard, { props: { pedido } })
    const cancelar = wrapper.find('.btn-rojo')
    expect(cancelar.exists()).toBe(true)
    await cancelar.trigger('click')
    expect(wrapper.emitted('cancelar')[0][0]).toMatchObject({ id: 3 })

    await wrapper.setProps({ pedido: { ...pedido, estado: 'enviado' } })
    expect(wrapper.find('.btn-rojo').exists()).toBe(false)
  })
})
