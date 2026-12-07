# Reflexión final (RDA 3)

> Texto honesto para el PDF; los estudiantes pueden ajustar lo personal antes de entregar.

Pasar del frontend MVC en JavaScript nativo a Vue 3 fue lo más costoso del reto. No era
solo aprender la sintaxis: había que pensar en componentes, en estado compartido y en
dónde vive cada decisión. La separación que más nos ayudó fue la de capas: los componentes
solo pintan, los stores orquestan y los servicios hablan con la API. Cuando respetamos esa
regla, los errores se volvieron fáciles de ubicar; cuando la rompimos, terminamos depurando
pantallas enteras.

Lo que más nos sorprendió de Vue fue lo mucho que protege por defecto: escapar las
interpolaciones, el manejo de listas con `:key`, el foco y los formularios. Aun así,
aprendimos que la seguridad no viene del framework: viene del servidor que autoriza, de
validar otra vez, de usar CORS con lista blanca y de no confiar nunca en el precio que
manda el navegador. Entender por qué el token vive en `sessionStorage` (y cuál es su
riesgo frente a XSS) nos hizo ver la seguridad como decisiones con consecuencias, no como
una lista de cosas que se agregan al final.

La parte de pruebas también nos cambió la forma de trabajar. Escribir primero la prueba
que falla nos obligó a encontrar bugs reales: un modal que no atrapaba el foco si nacía
abierto, un respaldo de almacenamiento que escribía en memoria pero leía del storage
roto, imágenes que funcionaban en la portada pero daban 404 en rutas anidadas porque la
API devolvía `alt` y no `altText`. Verlos fallar y después pasar es la mejor evidencia de
que algo funciona.

El despliegue fue otro aprendizaje: el sitio vive en Netlify, la API en Render y los
datos en Supabase; cada variable de entorno en su lugar y cada origen autorizado
explícitamente. Automatizamos la publicación con GitHub Actions y el arranque en frío de
Render nos enseñó que la experiencia de usuario incluye la espera: reintentar, avisar y
no dejar la pantalla congelada.

Si pudiéramos hacerlo distinto: probaríamos antes el flujo completo en un navegador real
(el E2E encontró lo que los tests unitarios no veían), documentaríamos las decisiones en
el mismo commit en que las tomamos, y evitaríamos medir rendimiento en un equipo tan
lento. Para el futuro quedan pendientes: autoalojar las fuentes para eliminar el CLS,
medir Lighthouse en la URL pública con hardware normal, y ampliar la cobertura de las
vistas del admin.

Lo que nos llevamos: que un proyecto grande no se termina de una vez, sino en commits
pequeños, con evidencias y con la honestidad de decir qué no se pudo verificar.

— Juan Solórzano y Paola Sánchez · Desarrollo de Plataformas · Docente: Damian Nicolalde

[AÑADIR: aporte de Juan]

[AÑADIR: aporte de Paola]
