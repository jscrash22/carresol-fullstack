// Logger del cliente: captura errores reales sin saturar el backend.
//
// Reglas:
//  - En producción solo se procesan warn/error; en desarrollo también debug/info.
//  - Solo warn/error se envían a POST /api/logs/cliente (Render los muestra).
//  - Deduplicación por mensaje y límite de frecuencia (máx. 5 por minuto).
//  - NUNCA se envían token, contraseña ni datos personales: se redactan y se
//    recortan los textos; del contexto solo viajan `origen` y `ruta`.

const NIVELES = { debug: 10, info: 20, warn: 30, error: 40 }
const NIVEL_MINIMO = import.meta.env.PROD ? 'warn' : 'debug'

// Elimina posibles secretos y recorta el texto a `max` caracteres.
export function sanearTexto(valor, max = 500) {
  if (valor === null || valor === undefined) return ''
  let texto
  if (typeof valor === 'string') {
    texto = valor
  } else {
    try {
      texto = JSON.stringify(valor)
    } catch {
      texto = String(valor)
    }
  }
  texto = texto
    .replace(/(bearer\s+)[\w.-]+/gi, '$1[REDACTADO]')
    .replace(
      /("?(?:password|contrasena|contraseña|token|authorization|jwt_secret|secret)"?\s*[:=]\s*)"?[^",}\s]+/gi,
      '$1[REDACTADO]',
    )
  return texto.slice(0, max)
}

export function crearLogger({
  enviar = () => {},
  nivelMinimo = NIVEL_MINIMO,
  ahora = () => Date.now(),
  maxPorMinuto = 5,
  dedupeMs = 60000,
  produccion = import.meta.env.PROD,
} = {}) {
  const envios = []
  const vistos = new Map()

  function registrar(nivel, mensaje, contexto = {}) {
    if ((NIVELES[nivel] ?? 0) < (NIVELES[nivelMinimo] ?? 0)) return
    const texto = sanearTexto(mensaje, 500)

    if (nivel === 'warn') console.warn('[Carresol]', texto)
    if (nivel === 'error') console.error('[Carresol]', texto)

    // Solo warn/error viajan al backend (en dev y en producción).
    if (nivel !== 'warn' && nivel !== 'error') return

    const t = ahora()
    const firma = `${nivel}|${texto}`
    const ultimo = vistos.get(firma)
    if (ultimo !== undefined && t - ultimo < dedupeMs) return
    vistos.set(firma, t)

    while (envios.length && t - envios[0] > 60000) envios.shift()
    if (envios.length >= maxPorMinuto) return
    envios.push(t)

    enviar({
      nivel,
      mensaje: texto,
      origen: sanearTexto(contexto.origen, 200),
      ruta: sanearTexto(
        contexto.ruta ?? (typeof location !== 'undefined' ? location.pathname : ''),
        200,
      ),
    })
  }

  return {
    debug: (mensaje, contexto) => registrar('debug', mensaje, contexto),
    info: (mensaje, contexto) => registrar('info', mensaje, contexto),
    warn: (mensaje, contexto) => registrar('warn', mensaje, contexto),
    error: (mensaje, contexto) => registrar('error', mensaje, contexto),
    // Solo para pruebas: estado interno del limitador.
    _estado: () => ({ envios: [...envios], vistos: new Map(vistos), produccion }),
  }
}

// Envío al endpoint del backend sin bloquear la UI y sin recursión (no usa Axios).
function enviarAlServidor(datos) {
  const base = import.meta.env.VITE_API_URL
  if (!base || typeof navigator === 'undefined') return
  try {
    const cuerpo = JSON.stringify(datos)
    if (navigator.sendBeacon) {
      navigator.sendBeacon(`${base}/logs/cliente`, new Blob([cuerpo], { type: 'application/json' }))
    } else {
      fetch(`${base}/logs/cliente`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: cuerpo,
        keepalive: true,
      }).catch(() => {})
    }
  } catch {
    /* el logging nunca debe romper la aplicación */
  }
}

export const logger = crearLogger({ enviar: enviarAlServidor })

// Engancha el logger a Vue y a los errores globales del navegador.
export function instalarCapturaGlobal(app) {
  if (app) {
    app.config.errorHandler = (error, _instancia, info) => {
      logger.error(`Vue: ${error?.message ?? error}`, { origen: `vue:${info}` })
    }
    if (!import.meta.env.PROD) {
      app.config.warnHandler = (mensaje) => logger.warn(`Vue warn: ${mensaje}`, { origen: 'vue:warn' })
    }
  }
  if (typeof window !== 'undefined') {
    window.addEventListener('error', (evento) => {
      logger.error(evento.message || 'Error de ventana', { origen: evento.filename })
    })
    window.addEventListener('unhandledrejection', (evento) => {
      logger.error(`Promesa rechazada: ${evento.reason?.message ?? evento.reason}`, {
        origen: 'unhandledrejection',
      })
    })
  }
}
