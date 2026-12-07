import jwt from 'jsonwebtoken'
import { beforeEach, describe, expect, it, vi } from 'vitest'

// Aísla la BD: el middleware solo consulta usuarioPorId y el contexto de auditoría.
vi.mock('../models/usuarioModel.js', () => ({ usuarioPorId: vi.fn() }))
vi.mock('../models/db.js', () => ({ contextoAuditoria: { run: (_ctx, fn) => fn() } }))

const { usuarioPorId } = await import('../models/usuarioModel.js')
const { authRequired, firmarToken, requireRole } = await import('../middleware/auth.js')

function invocar(mw, req = { headers: {} }) {
  return new Promise((resolver) => {
    mw(req, {}, (error) => resolver({ error, req }))
  })
}

describe('middleware auth', () => {
  beforeEach(() => vi.clearAllMocks())

  it('sin cabecera Authorization → 401', async () => {
    const { error } = await invocar(authRequired)
    expect(error?.status).toBe(401)
    expect(error?.codigo).toBe('NO_AUTORIZADO')
  })

  it('esquema distinto de Bearer → 401', async () => {
    const { error } = await invocar(authRequired, { headers: { authorization: 'Basic abc' } })
    expect(error?.status).toBe(401)
  })

  it('token inválido → 401', async () => {
    const { error } = await invocar(authRequired, { headers: { authorization: 'Bearer no.es.un.jwt' } })
    expect(error?.status).toBe(401)
  })

  it('token expirado → 401', async () => {
    const expirado = jwt.sign({ sub: 1 }, process.env.JWT_SECRET, { algorithm: 'HS256', expiresIn: '-1s' })
    const { error } = await invocar(authRequired, { headers: { authorization: `Bearer ${expirado}` } })
    expect(error?.status).toBe(401)
  })

  it('usuario desactivado → 403', async () => {
    usuarioPorId.mockResolvedValue({ id: 1, activo: false, rol: { nombre: 'user' } })
    const token = firmarToken({ id: 1, email: 'a@b.c', nombre: 'Ana', rol: { nombre: 'user' } })
    const { error } = await invocar(authRequired, { headers: { authorization: `Bearer ${token}` } })
    expect(error?.status).toBe(403)
    expect(error?.codigo).toBe('PROHIBIDO')
  })

  it('token válido de usuario activo → next() y req.usuario', async () => {
    usuarioPorId.mockResolvedValue({
      id: 5, nombre: 'Ana', email: 'ana@carresol.com', activo: true, rol: { nombre: 'admin' },
    })
    const token = firmarToken({ id: 5, email: 'ana@carresol.com', nombre: 'Ana', rol: { nombre: 'admin' } })
    const { error, req } = await invocar(authRequired, { headers: { authorization: `Bearer ${token}` } })
    expect(error).toBeUndefined()
    expect(req.usuario).toMatchObject({ id: 5, role: 'admin' })
  })

  it('requireRole: sin usuario → 403', () => {
    let capturado
    requireRole('admin')({}, {}, (e) => { capturado = e })
    expect(capturado?.status).toBe(403)
  })

  it('requireRole: rol insuficiente → 403 y rol correcto → pasa', () => {
    let errorUser
    requireRole('admin')({ usuario: { role: 'user' }, method: 'GET', originalUrl: '/x' }, {}, (e) => { errorUser = e })
    expect(errorUser?.status).toBe(403)

    let errorAdmin
    requireRole('admin')({ usuario: { role: 'admin' } }, {}, (e) => { errorAdmin = e })
    expect(errorAdmin).toBeUndefined()
  })

  it('firmarToken genera un JWT HS256 con sub numérico, rol y expiración', () => {
    const token = firmarToken({ id: 7, email: 'x@y.z', nombre: 'X', rol: { nombre: 'user' } })
    const payload = jwt.verify(token, process.env.JWT_SECRET, { algorithms: ['HS256'] })
    expect(payload.sub).toBe(7)
    expect(payload.role).toBe('user')
    expect(payload.exp).toBeGreaterThan(payload.iat)
  })
})
