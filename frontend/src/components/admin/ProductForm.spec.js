import { mount } from '@vue/test-utils'
import { describe, expect, it } from 'vitest'
import ProductForm from '@/components/admin/ProductForm.vue'

const categorias = [
  { id: 1, nombre: 'Anillos', slug: 'anillos' },
  { id: 2, nombre: 'Collares', slug: 'collares' },
]
const materiales = [
  { id: 1, nombre: 'Oro 18k' },
  { id: 2, nombre: 'Plata' },
]

function montar(props = {}) {
  return mount(ProductForm, { props: { categorias, materiales, ...props } })
}

async function completarBasico(wrapper) {
  await wrapper.find('#prod-nombre').setValue('Anillo Aurora')
  await wrapper.find('#prod-precio-base').setValue('480')
  await wrapper.find('input[aria-label="URL de la imagen"]').setValue('assets/img/anillos/a.jpg')
  await wrapper.find('input[aria-label="Texto alternativo de la imagen"]').setValue('Anillo dorado')
  await wrapper.find('input[aria-label="Medida o talla de la variante"]').setValue('7')
  await wrapper.find('input[aria-label="Precio de la variante"]').setValue('480')
}

describe('ProductForm', () => {
  it('valida el nombre antes de emitir', async () => {
    const wrapper = montar()
    await wrapper.find('form').trigger('submit')
    expect(wrapper.text()).toContain('El nombre admite entre 3 y 120 caracteres.')
    expect(wrapper.emitted('guardar')).toBeUndefined()
  })

  it('emite el payload completo con variantes e imágenes derivadas', async () => {
    const wrapper = montar()
    await completarBasico(wrapper)
    await wrapper.find('form').trigger('submit')
    const datos = wrapper.emitted('guardar')[0][0]
    expect(datos.nombre).toBe('Anillo Aurora')
    expect(datos.categoriaId).toBe(1)
    expect(datos.precioBase).toBe(480)
    expect(datos.imagen).toBe('assets/img/anillos/a.jpg')
    expect(datos.alt).toBe('Anillo dorado')
    expect(datos.imagenes).toHaveLength(1)
    expect(datos.variantes).toEqual([
      { materialId: 1, tipoMedida: 'unica', medida: '7', precio: 480, stock: 0, stockMinimo: 3 },
    ])
  })

  it('precarga los datos al editar y conserva la categoría real', () => {
    const wrapper = montar({
      producto: {
        id: 9,
        nombre: 'Collar Luna',
        categoria: 'collares',
        categoriaNombre: 'Collares',
        precioBase: 250,
        activo: false,
        variantes: [{ id: 1, materialId: 2, medida: '40cm', precio: 250, stock: 4 }],
        imagenes: [{ url: 'assets/img/collares/c.jpg', altText: 'Collar', esPrincipal: true }],
      },
    })
    expect(wrapper.find('#prod-nombre').element.value).toBe('Collar Luna')
    expect(wrapper.find('#prod-categoria').element.value).toBe('2')
    expect(wrapper.find('#prod-activo').element.checked).toBe(false)
  })

  it('no emite si una variante no tiene medida', async () => {
    const wrapper = montar()
    await wrapper.find('#prod-nombre').setValue('Anillo')
    await wrapper.find('#prod-precio-base').setValue('10')
    await wrapper.find('input[aria-label="URL de la imagen"]').setValue('https://ejemplo.com/a.jpg')
    await wrapper.find('input[aria-label="Texto alternativo de la imagen"]').setValue('A')
    await wrapper.find('input[aria-label="Precio de la variante"]').setValue('10')
    await wrapper.find('form').trigger('submit')
    expect(wrapper.text()).toContain('medida')
    expect(wrapper.emitted('guardar')).toBeUndefined()
  })
})
