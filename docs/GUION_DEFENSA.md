# Guion de defensa oral (≈ 10 minutos) — Carresol RDA 3

> Credenciales: se leen de `server/.env` o del documento privado. **Nunca se dicen en voz
> alta ni se muestran en pantalla.** Antes de empezar: abrir
> https://carresol-api.onrender.com/api/health (despierta Render) y
> https://carresol.netlify.app.
>
> **Propuesta de reparto (editable):** Juan: problema, arquitectura, backend y
> seguridad; Paola: demo del CRUD, pruebas, despliegue y lecciones; ambos: preguntas.
> Ajusten nombres y tiempos según su ensayo.

## Estructura (10 min)

| Tiempo | Tema | Quién | Qué decir |
|---|---|---|---|
| 0:00-1:00 | Problema y contexto | Juan | Tienda de joyería full stack. El RDA 3 pidió conservar el backend y **reconstruir el frontend con Vue 3**, sumando seguridad OWASP, pruebas, análisis estático, optimización, logging, documentación y despliegue. |
| 1:00-3:00 | Arquitectura | Juan | Vue 3 + Vite + Router + Pinia + Axios + Bootstrap con tema propio. Capas: componentes → stores → servicios → Axios → API Express → Prisma → PostgreSQL. El backend no se rompió: contrato solo ampliado y smoke 84 PASS. |
| 3:00-5:30 | Demo en vivo | Paola | CRUD de producto con admin (ver abajo), rol y ruta protegida. |
| 5:30-7:00 | Seguridad | Juan | JWT + roles, CORS whitelist, anti-IDOR, validación doble, XSS (sin `v-html`, CSP), rate limit, errores sin stacktrace, token en sessionStorage. Mostrar `docs/SEGURIDAD_RDA3.md`. |
| 7:00-8:30 | Pruebas y calidad | Paola | 142 Vitest front + 35 back, E2E Playwright 6/6, ESLint 0/0, cobertura, `npm audit`, depuración documentada. |
| 8:30-9:30 | Despliegue | Paola | Netlify (front) + Render (API) + Supabase. Variables de entorno. CI y despliegue en GitHub Actions. Pruebas en producción (CORS, ruta profunda, cabeceras). |
| 9:30-10:00 | Lecciones | Juan y Paola | Qué costó, qué aprendimos, qué haríamos distinto (`docs/REFLEXION_FINAL.md`). |
| 10:00+ | Preguntas | Ambos | Responder con la evidencia del repositorio a mano. |

## Demo paso a paso

1. **Catálogo** (público): filtrar por Anillos, buscar, paginar de 8 en 8.
2. **Detalle**: elegir material × medida, ver stock, agregar 2 al carrito.
3. **Carrito**: abrir panel, subir/bajar cantidad, ver IVA y total estimado.
4. **Login** con la cuenta admin (credenciales por referencia al `.env`).
5. **Admin → Productos → + Nuevo producto**:
   - Nombre `TEST-DEFENSA`, categoría, precio `100`.
   - Imagen: `assets/img/anillos/anillo-carresol-banda.jpg`, alt "Anillo de defensa",
     marcar principal.
   - Variante: material, medida `7`, precio `100`, stock `5`.
   - **Guardar** → aparece en la tabla.
6. **Editar** el nombre a `TEST-DEFENSA-EDIT` → **Guardar**.
7. **Eliminar** → confirmar en el diálogo → desaparece.
8. **403**: iniciar sesión con el usuario cliente e intentar `/admin` → "No autorizado".
9. **402/401**: abrir DevTools → Network, mostrar el `Authorization` en una petición y
   el 403 de una ruta admin (opcional, si hay tiempo).

### Plan B si la API está dormida o falla el internet
- Abrir `/api/health` un minuto antes; el frontend reintenta los GET y avisa.
- Si no despierta: usar capturas de `docs/evidencias/rda3/capturas/` y el PDF; mostrar
  los tests en local (`npm test`, `npx playwright test`) como respaldo.

## Banco de 27 preguntas probables

1. **¿Qué es JWT?** Un estándar de token firmado (header.payload.firma) que el servidor
   emite al iniciar sesión; el cliente lo envía como `Bearer` y el servidor verifica
   firma y expiración. En Carresol: HS256 con `JWT_SECRET` y `exp` de 2 h.
2. **¿Por qué `sessionStorage` y no `localStorage`?** El token se borra al cerrar la
   pestaña y no persiste en el equipo. Riesgo aceptado: XSS podría robarlo; se mitiga con
   Vue escapando por defecto, `v-html` prohibido y CSP.
3. **¿Por qué no cookie httpOnly?** Requeriría cambiar el contrato del backend y manejo
   CSRF; queda documentado como alternativa futura.
4. **¿Qué hace un guard de ruta?** Decide antes de entrar a una ruta (sesión, rol,
   invitado) y redirige. Es comodidad de UX: la seguridad real la aplica el backend.
5. **¿Por qué Pinia?** Estado global predecible por dominio, devtools y pruebas; el reto
   lo exige. Se complementa con composables para lógica reutilizable.
6. **¿Qué es CORS y por qué no `*`?** Política del navegador que permite peticiones a
   otro origen solo si el servidor lo autoriza. `*` aceptaría cualquier sitio; Carresol
   usa lista blanca exacta.
7. **¿Qué es XSS y cómo lo evita Vue?** Inyección de script en la página. Vue escapa las
   interpolaciones por defecto; no se usa `v-html` y ESLint lo prohíbe.
8. **¿Qué es IDOR?** Acceder a datos ajenos cambiando un id. Se evita verificando dueño
   en pedidos/direcciones en el servidor y probándolo (403/404).
9. **¿Por qué validar en cliente y servidor?** El cliente da feedback inmediato (UX);
   el servidor es la autoridad porque el cliente es manipulable.
10. **¿Qué hace el interceptor de Axios?** Adjunta el token, normaliza la respuesta a
    `ApiError`, maneja 401 (logout + evento), reintenta GET si Render está despertando.
11. **¿Qué es lazy loading?** Cargar el código de una ruta solo al visitarla, reduciendo
    el bundle inicial (p. ej. todo el panel admin).
12. **¿Por qué Vitest?** Es el equivalente de Jest en proyectos Vite: misma API, comparte
    configuración con Vite y es rápido. Backend: ESM sin fricción.
13. **¿Qué es una variable `VITE_`?** Una variable pública incrustada en el bundle al
    compilar; nunca debe contener secretos. `VITE_API_URL` es la única.
14. **¿Qué pasa en el arranque en frío?** Render free duerme; la primera petición tarda.
    El frontend reintenta GET con espera creciente y muestra un aviso accesible.
15. **¿Por qué el servidor recalcula los totales?** Para no confiar en precios del
    cliente (fraude); los items solo llevan variante y cantidad.
16. **¿Qué es el stock por variante?** Cada combinación material × medida tiene su propio
    stock; el carrito limita por variante y el servidor lo descuenta en transacción.
17. **¿Qué pasa si dos personas compran la última unidad?** El descuento es condicional
    y atómico: una transacción gana y la otra recibe 409 (probado en smoke).
18. **¿Cómo se cancela un pedido?** Dueño o admin cambia estado a `cancelado`; el
    servidor repone stock y reembolsa el pago simulado.
19. **¿Qué es la auditoría?** Registro automático de INSERT/UPDATE/DELETE con usuario y
    datos antes/después, visible en el panel admin.
20. **¿Cómo se guarda una contraseña?** Nunca en claro: bcrypt con rondas configurables.
21. **¿Qué es un rate limit?** Límite de peticiones por IP/ventana en rutas sensibles
    (login, registro, contacto, logs) para frenar fuerza bruta; responde 429.
22. **¿Qué hace `X-Request-Id`?** Correlaciona el error del navegador con la línea del log
    del servidor.
23. **¿Qué es CSP?** Cabecera que limita qué scripts/estilos/conexiones puede cargar la
    página; se define en `netlify.toml` y se verificó en producción.
24. **¿Por qué hay dos frontends?** No: el activo es solo Vue. El MVC anterior quedó
    archivado en `docs/legacy/frontend-reto2/` porque el RDA 3 no acepta otro framework.
25. **¿Qué evidencia sustenta cada requisito?** La matriz del `README.md` y
    `docs/evidencias/rda3/` (cada afirmación del PDF tiene una salida real).
26. **¿Por qué despliegan con GitHub Actions y no con el enlace directo de Netlify?**
    Porque enlazar el repositorio desde Netlify exige autorizar su aplicación en GitHub
    desde la interfaz (un clic manual que no se puede automatizar); el workflow
    `.github/workflows/deploy-frontend.yml` publica en cada push a `main` con
    `netlify-cli`. Si se enlaza el repo, el workflow se borra.
27. **¿Dónde está guardado el token de Netlify?** Como secreto del repositorio
    (`NETLIFY_AUTH_TOKEN`) en GitHub Actions; nunca está en el código ni en el ZIP. Si se
    filtró, se rota y se actualiza el secreto.
