// seguridad-rda3.js — pruebas de seguridad del RDA 3 contra el servidor real.
// Uso: con el backend levantado (esquema aislado de pruebas) → node scripts/seguridad-rda3.js
// Lee credenciales de server/.env y NUNCA las imprime.
import 'dotenv/config';
import jwt from 'jsonwebtoken';

const BASE = process.env.SMOKE_BASE_URL || `http://localhost:${process.env.PORT || 3000}`;
const ADMIN_EMAIL = process.env.SEED_ADMIN_EMAIL;
const ADMIN_PASSWORD = process.env.SEED_ADMIN_PASSWORD;
const USER_EMAIL = process.env.SEED_USER_EMAIL;
const USER_PASSWORD = process.env.SEED_USER_PASSWORD;

let pasadas = 0;
let fallidas = 0;
function reportar(nombre, condicion, detalle = '') {
  if (condicion) {
    pasadas += 1;
    console.log(`PASS ✓ ${nombre}${detalle ? ' — ' + detalle : ''}`);
  } else {
    fallidas += 1;
    console.log(`FAIL ✗ ${nombre}${detalle ? ' — ' + detalle : ''}`);
  }
}

async function peticion(metodo, ruta, { token, cuerpo, cabeceras = {}, origen } = {}) {
  const headers = { 'Content-Type': 'application/json', ...cabeceras };
  if (token) headers.Authorization = `Bearer ${token}`;
  if (origen) headers.Origin = origen;
  const res = await fetch(BASE + ruta, {
    method: metodo,
    headers,
    body: cuerpo === undefined ? undefined : (typeof cuerpo === 'string' ? cuerpo : JSON.stringify(cuerpo)),
  });
  let json = null;
  try { json = await res.json(); } catch { /* 204 u otra respuesta sin JSON */ }
  return { status: res.status, json, headers: res.headers };
}

console.log(`=== PRUEBAS DE SEGURIDAD Carresol RDA3 — ${BASE} — ${new Date().toISOString()} ===`);

// ---------- 1. Login incorrecto: mensaje genérico ----------
const loginMal = await peticion('POST', '/api/auth/login', {
  cuerpo: { email: ADMIN_EMAIL, password: 'ClaveIncorrecta123' },
});
reportar('1. Login incorrecto → 401 con mensaje genérico (sin enumerar usuarios)',
  loginMal.status === 401 && /credenciales inválidas/i.test(loginMal.json?.error?.mensaje || '')
    && !/(no existe|correo)/i.test(loginMal.json?.error?.mensaje || ''),
  loginMal.json?.error?.codigo);

// ---------- 2-3. Autorización por rol ----------
const sinToken = await peticion('GET', '/api/admin/usuarios');
reportar('2. Ruta admin SIN token → 401', sinToken.status === 401 && sinToken.json?.error?.codigo === 'NO_AUTORIZADO');

const loginUser = await peticion('POST', '/api/auth/login', {
  cuerpo: { email: USER_EMAIL, password: USER_PASSWORD },
});
const tokenUser = loginUser.json?.data?.token;
const loginAdmin = await peticion('POST', '/api/auth/login', {
  cuerpo: { email: ADMIN_EMAIL, password: ADMIN_PASSWORD },
});
const tokenAdmin = loginAdmin.json?.data?.token;
reportar('   (login admin y user de apoyo)', Boolean(tokenUser && tokenAdmin));

const userEnAdmin = await peticion('GET', '/api/admin/usuarios', { token: tokenUser });
reportar('3. Usuario con rol user → ruta admin = 403', userEnAdmin.status === 403 && userEnAdmin.json?.error?.codigo === 'PROHIBIDO');

// ---------- 4-5. Token manipulado y expirado ----------
const manipulado = await peticion('GET', '/api/auth/me', { token: `${tokenUser}x` });
reportar('4. Token manipulado → 401', manipulado.status === 401 && manipulado.json?.error?.codigo === 'NO_AUTORIZADO');

const expirado = jwt.sign(
  { sub: 1, email: 'x@carresol.test', role: 'user' },
  process.env.JWT_SECRET,
  { algorithm: 'HS256', expiresIn: '-1s' },
);
const conExpirado = await peticion('GET', '/api/auth/me', { token: expirado });
reportar('5. Token expirado → 401', conExpirado.status === 401 && conExpirado.json?.error?.codigo === 'NO_AUTORIZADO');

// ---------- 6-7. CORS ----------
const origenMalo = 'https://malicioso.example';
const corsMalo = await peticion('GET', '/api/health', { origen: origenMalo });
reportar('6. CORS desde origen NO permitido → sin Access-Control-Allow-Origin',
  corsMalo.headers.get('access-control-allow-origin') !== origenMalo,
  `estado ${corsMalo.status}`);

const origenBueno = (process.env.CORS_ORIGIN || '').split(',')[0]?.trim() || 'http://localhost:5173';
const corsBueno = await peticion('GET', '/api/health', { origen: origenBueno });
reportar('7. CORS desde origen permitido → Access-Control-Allow-Origin correcto',
  corsBueno.headers.get('access-control-allow-origin') === origenBueno);

// ---------- 8. XSS reflejado/almacenado: se guarda escapado ----------
const marcador = Date.now();
const payloadXss = '<script>alert(1)</script>"><img src=x onerror=alert(2)>';
const enviarXss = await peticion('POST', '/api/contacto', {
  cuerpo: {
    nombre: `Prueba XSS ${marcador}`,
    email: `xss-${marcador}@carresol.test`,
    mensaje: `Mensaje de prueba XSS ${payloadXss} con longitud suficiente`,
  },
});
const bandeja = await peticion('GET', '/api/contacto', { token: tokenAdmin });
const guardado = (bandeja.json?.data || []).find((m) => m.email === `xss-${marcador}@carresol.test`);
const textoGuardado = `${guardado?.nombre ?? ''} ${guardado?.mensaje ?? ''}`;
reportar('8. Intento XSS en contacto → se almacena escapado, no ejecutable',
  enviarXss.status === 201 && Boolean(guardado)
    && textoGuardado.includes('&lt;script&gt;') && !textoGuardado.includes('<script>'),
  'se compara el texto guardado');

// ---------- 9. IDOR entre cuentas ----------
const dirAdmin = await peticion('POST', '/api/direcciones', {
  token: tokenAdmin,
  cuerpo: {
    alias: `IDOR ${marcador}`,
    destinatario: 'Admin Prueba',
    telefono: '0991234567',
    provincia: 'Pichincha',
    ciudad: 'Quito',
    callePrincipal: 'Calle Prueba',
    numeracion: 'S/N',
  },
});
const idDireccion = dirAdmin.json?.data?.id;
const idor = idDireccion
  ? await peticion('DELETE', `/api/direcciones/${idDireccion}`, { token: tokenUser })
  : { status: 0 };
reportar('9. IDOR: user intenta borrar una dirección del admin → 403/404',
  Boolean(idDireccion) && (idor.status === 403 || idor.status === 404),
  `estado ${idor.status}`);
if (idDireccion) await peticion('DELETE', `/api/direcciones/${idDireccion}`, { token: tokenAdmin });

// ---------- 10. Payload demasiado grande → 413 ----------
const grande = 'x'.repeat(70 * 1024);
const demasiadoGrande = await peticion('POST', '/api/auth/login', {
  cuerpo: JSON.stringify({ email: 'a@b.c', password: grande }),
});
reportar('10. Payload > 64 kb → 413 LIMITE_BODY',
  demasiadoGrande.status === 413 && demasiadoGrande.json?.error?.codigo === 'LIMITE_BODY');

// ---------- 11. Cabeceras de seguridad ----------
const salud = await peticion('GET', '/api/health');
reportar('11. Cabeceras: nosniff + X-Frame-Options DENY + Referrer-Policy + sin X-Powered-By + X-Request-Id',
  salud.headers.get('x-content-type-options') === 'nosniff'
    && (salud.headers.get('x-frame-options') || '').toUpperCase() === 'DENY'
    && salud.headers.get('referrer-policy') === 'strict-origin-when-cross-origin'
    && !salud.headers.get('x-powered-by')
    && Boolean(salud.headers.get('x-request-id')));

const propio = await peticion('GET', '/api/auth/me', { token: tokenUser });
reportar('12. Respuesta autenticada con Cache-Control: no-store',
  propio.status === 200 && (propio.headers.get('cache-control') || '').includes('no-store'));

// ---------- 13. Rate limit (se hace AL FINAL: bloquea el login de esta IP) ----------
let limite = null;
for (let i = 0; i < 30; i += 1) {
  const intento = await peticion('POST', '/api/auth/login', {
    cuerpo: { email: ADMIN_EMAIL, password: `Mala${i}` },
  });
  if (intento.status === 429) { limite = intento; break; }
}
reportar('13. Fuerza bruta en login → 429 LIMITE', limite?.status === 429 && limite?.json?.error?.codigo === 'LIMITE');

console.log('');
console.log('=========================================');
console.log(`RESULTADO SEGURIDAD: ${pasadas} PASS / ${fallidas} FAIL`);
console.log('=========================================');
process.exit(fallidas > 0 ? 1 : 0);
