// requestId.js — identificador de petición para correlacionar cliente↔servidor.
// Acepta un X-Request-Id válido (enviado por el frontend o un proxy) o genera uno.
// Se registra en los logs y se devuelve en la respuesta.
import { randomUUID } from 'node:crypto';

const FORMATO_VALIDO = /^[\w.:-]{1,64}$/;

export function requestId(req, res, next) {
  const recibido = req.get('X-Request-Id');
  req.id = typeof recibido === 'string' && FORMATO_VALIDO.test(recibido)
    ? recibido
    : randomUUID();
  res.setHeader('X-Request-Id', req.id);
  next();
}
