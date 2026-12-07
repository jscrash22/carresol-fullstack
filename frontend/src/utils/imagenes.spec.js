import { describe, expect, it } from 'vitest'
import {
  altImagenPrincipal,
  resolverUrlImagen,
  urlImagenPrincipal,
  urlSegura,
} from '@/utils/imagenes'

describe('imagenes', () => {
  it('prefiere la imagen marcada como principal', () => {
    const producto = {
      imagenes: [
        { url: 'assets/img/a.jpg', alt: 'A' },
        { url: 'assets/img/b.jpg', alt: 'B', esPrincipal: true },
      ],
    }
    expect(urlImagenPrincipal(producto)).toBe('/assets/img/b.jpg')
    expect(altImagenPrincipal(producto)).toBe('B')
  })

  it('acepta altText o alt (la API usa alt) y cae al campo clásico', () => {
    expect(altImagenPrincipal({ imagenes: [{ url: 'x', altText: 'nuevo' }] })).toBe('nuevo')
    expect(altImagenPrincipal({ imagenes: [{ url: 'x', alt: 'viejo' }] })).toBe('viejo')
    expect(altImagenPrincipal({ imagen: 'x.jpg', alt: 'X' })).toBe('X')
    expect(urlImagenPrincipal({ imagen: 'https://cdn/x.jpg' })).toBe('https://cdn/x.jpg')
    expect(urlImagenPrincipal(null)).toBeNull()
  })

  it('resuelve assets relativos desde la raíz del sitio (history routing)', () => {
    expect(resolverUrlImagen('assets/img/anillos/a.jpg')).toBe('/assets/img/anillos/a.jpg')
    expect(resolverUrlImagen('/assets/img/anillos/a.jpg')).toBe('/assets/img/anillos/a.jpg')
    expect(resolverUrlImagen('https://cdn.ejemplo.com/a.jpg')).toBe('https://cdn.ejemplo.com/a.jpg')
    expect(resolverUrlImagen('javascript:alert(1)')).toBeNull()
  })

  it('bloquea URLs peligrosas en atributos dinámicos', () => {
    expect(urlSegura('javascript:alert(1)')).toBe('')
    expect(urlSegura('data:text/html,<script>')).toBe('')
    expect(urlSegura('https://carresol.test/a.jpg')).toBe('https://carresol.test/a.jpg')
    expect(urlSegura('assets/img/anillos/a.jpg')).toBe('assets/img/anillos/a.jpg')
    expect(urlSegura('')).toBe('')
  })
})
