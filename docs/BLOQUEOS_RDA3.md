# Bloqueos y riesgos RDA 3

> Se anota aquí todo lo que no se pueda completar o requiera un clic manual del
> estudiante. **Nunca** se anotan secretos (tokens, contraseñas, cadenas de conexión).

## Estado actual

| # | Bloqueo | Impacto | Plan B aplicado | Qué debe hacer el estudiante |
|---|---|---|---|---|
| 1 | `git push` no autorizado en esta sesión | El trabajo no sube a GitHub | Todo queda commiteado en la rama local `rda3-vue` | Ejecutar `git push origin rda3-vue` cuando lo autorice |
| 2 | Carpeta duplicada anidada `carresol-fullstack-main.1 - copia/` dentro del repo (copia completa con su propio `.git`, sin seguimiento) | Ninguno funcional; ocupa espacio y confunde búsquedas | Se ignora/no se toca: es trabajo potencial del estudiante | Revisarla y borrarla si es una copia accidental |

## Notas

- El despliegue en Netlify puede requerir el token privado del estudiante; si no
  se puede usar desde esta sesión, se deja `netlify.toml` + guía exacta y se avisa
  en el reporte final.
- Si Playwright no se puede instalar, se documentará el flujo manual con capturas
  reales como plan B.
