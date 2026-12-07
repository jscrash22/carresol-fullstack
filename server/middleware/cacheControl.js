// cacheControl.js — las respuestas autenticadas nunca se guardan en cachés
// intermedias ni en el navegador (pueden contener datos del usuario).
export function cacheControl(req, res, next) {
  if (req.headers.authorization) res.setHeader('Cache-Control', 'no-store');
  next();
}
