// logsController.js — recibe logs del navegador y los escribe con el logger
// del servidor (aparecen en los logs de Render). Nunca se guardan en BD.
import { logger } from '../utils/logger.js';

// POST /api/logs/cliente → 204 (público pero con rate limit y validación estricta)
export function recibirLogCliente(req, res) {
  const { nivel, mensaje, origen, ruta, userAgent } = req.body;
  const linea = `Cliente ${String(nivel).toUpperCase()} [${origen || 'sin-origen'}] ${ruta || ''}: ${mensaje}`
    .replace(/\s+/g, ' ')
    .slice(0, 700);
  const extra = userAgent ? { userAgent: String(userAgent).slice(0, 300) } : undefined;
  if (nivel === 'error') logger.error(linea, extra);
  else logger.warn(linea, extra);
  return res.status(204).end();
}
