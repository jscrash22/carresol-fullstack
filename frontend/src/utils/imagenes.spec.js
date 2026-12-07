import { describe, expect, it } from 'vitest'
import { altImagenPrincipal, urlImagenPrincipal, urlSegura } from '@/utils/imagenes'

describe('imagenes', () => {
  it('prefiere la imagen marcada como principal', () => {
    const producto = {
      imagenes: [
        { url: 'a.jpg', altText: 'A' },
        { url: 'b.jpg', altText: 'B', esPrincipal: true },
      ],
    }
    expect(urlImagenPrincipal(producto)).toBe('b.jpg')
    expect(altImagenPrincipal(producto)).toBe('B')
  })

  it('cae al campo clásico imagen/alt si no hay imágenes múltiples', () => {
    expect(urlImagenPrincipal({ imagen: 'x.jpg', alt: 'X' })).toBe('x.jpg')
    expect(altImagenPrincipal({ imagen: 'x.jpg', alt: 'X' })).toBe('X')
    expect(urlImagenPrincipal(null)).toBeNull()
  })

  it('bloquea URLs peligrosas en atributos dinámicos', () => {
    expect(urlSegura('javascript:alert(1)')).toBe('')
    expect(urlSegura('data:text/html,<script>')).toBe('')
    expect(urlSegura('https://carresol.test/a.jpg')).toBe('https://carresol.test/a.jpg')
    expect(urlSegura('assets/img/anillos/a.jpg')).toBe('assets/img/anillos/a.jpg')
    expect(urlSegura('/assets/img/a.jpg')).toBe('/assets/img/a.jpg')
    expect(urlSegura('')).toBe('')
  })
})
