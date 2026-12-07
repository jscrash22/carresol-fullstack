# Bloqueos y riesgos RDA 3

> Se anota aquí todo lo que no se pueda completar o requiera un clic manual del
> estudiante. **Nunca** se anotan secretos (tokens, contraseñas, cadenas de conexión).

## Estado actual

| # | Bloqueo | Impacto | Plan B aplicado | Qué debe hacer el estudiante |
|---|---|---|---|---|
| 1 | `git push` no autorizado en la sesión anterior | El trabajo no había subido a GitHub | Resuelto: `main` y `rda3-vue` están publicados (sin `--force`) | Nada |
| 2 | Carpeta duplicada anidada `carresol-fullstack-main.1 - copia/` dentro del repo | Ninguno funcional; ocupaba espacio y confundía búsquedas | Ya no está en esta copia del repositorio | Revisarla si aparece en otra copia y borrarla si es accidental |
| 3 | `VITE_API_URL` no está definida en el sitio de Netlify (solo en el workflow) | El requisito "variables definidas en el proveedor" queda a medias | No hay token de Netlify ni CLI autenticado en esta sesión; se documenta el paso manual | Netlify → Site configuration → Environment variables → `VITE_API_URL=https://carresol-api.onrender.com/api` |

## Notas

- El despliegue en Netlify puede requerir el token privado del estudiante; si no
  se puede usar desde esta sesión, se deja `netlify.toml` + guía exacta y se avisa
  en el reporte final.
- Si Playwright no se puede instalar, se documentará el flujo manual con capturas
  reales como plan B.
