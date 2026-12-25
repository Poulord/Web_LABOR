# Historial de versiones

El formato sigue [Keep a Changelog](https://keepachangelog.com/es-ES/1.1.0/) y [versionado semántico](https://semver.org/lang/es/).

## [Sin publicar]

## [0.7.0] - 2026-12-25

### Añadido
- Panel de administración en `/admin/` para editar la web sin programar:
  - textos, fotos, vídeos, galerías, iconos y datos de empresa;
  - bloques numerados en el mismo orden que en la web, buscador y acceso a cada bloque pulsándolo en la vista previa;
  - pie de página, cabecera, menú, Contacto y textos para buscadores;
  - orden y visibilidad de los servicios y de los bloques de la portada;
  - posición del texto, encuadre y oscurecido de la foto en la cabecera de cada servicio, y lado de la foto en «Qué hacemos»;
  - catálogo de animaciones de entrada: cualquier servicio puede usar cualquiera de las seis, con sus textos y fotos;
  - borrador con guardado automático, vista previa en ordenador y móvil, publicación e historial de versiones;
  - subida de fotos, convertidas en el navegador a WebP en tres tamaños, y de vídeos MP4.
- Iconos de redes sociales en el pie; se muestran al añadir los perfiles.
- Acceso con cuentas de administración. La base de datos (SQLite) solo guarda esas cuentas, con contraseñas en scrypt y sesiones seguras; no hay datos de clientes.
- Servidor Node sin dependencias (`npm start`), gestión de cuentas por terminal y `Dockerfile.panel`.
- Guía del panel en `docs/03_Panel_Admin.md`.

### Cambiado
- El contenido de la web pasa de `tools/build.mjs` a `content/site.json`.
- «Limpiezas» pasa a ser «Otras soluciones» (`otras-soluciones.html`) y se dedica a exteriores; la limpieza de interiores está en Vaciados.
- Transportes habla de camiones con bañera, y las fotos y los vídeos ya no llevan la marca del camión en el nombre.
- La dirección deja de presentarse como sede: Contacto y el pie muestran la zona de trabajo. Se mantiene en los textos legales.

### Corregido
- Matrículas visibles en las fotos.
- Animación inicial: la carretera se corta alrededor del logo para que no se confundan.
- Color de los iconos de las tarjetas de Contacto.

## [0.6.2] - 2026-12-21

### Añadido
- Licencia privativa (todos los derechos reservados) a nombre de Transportes Albor 2026, S.L.U.

### Corregido
- Despliegue en GitHub Pages: el workflow publica `web/` a través de la rama `gh-pages` (main en la raíz y develop en `/develop/`) y comprueba antes que la web está generada y completa.

## [0.6.1] - 2026-12-21

### Corregido
- La animación inicial de la portada vuelve a salir al entrar o recargar la página; antes solo salía una vez por sesión. Se omite al volver a la portada desde otra página del sitio.

## [0.6.0] - 2026-12-21

### Cambiado
- Cada servicio tiene un estilo de animación de entrada propio:
  - Derribos: secuencia de tomas con escaneo;
  - Excavaciones: capas del terreno con medidor de profundidad;
  - Transportes: ruta en el mapa;
  - Residuos: separación por materiales con gráfico;
  - Vaciados: panel que detecta y retira enseres;
  - Limpiezas: antes y después.

## [0.5.0] - 2026-12-21

### Añadido
- Secuencia de entrada en cada servicio, de menos de 5 segundos: dos tomas del propio trabajo desde distintos ángulos (la segunda en modo «escaneo») y la foto principal con el panel de seguimiento. Lleva un contador de capítulos 01 — 02 — 03.

## [0.4.0] - 2026-12-21

### Cambiado
- Nueva animación de entrada en las páginas de servicio, al estilo de un panel de seguimiento: recuadros de detección sobre la foto y avisos del trabajo que se apilan. Es más ligera y en móvil se simplifica.
- El degradado del hero de los servicios deja ver mejor la foto por la derecha.

## [0.3.0] - 2026-12-21

### Añadido
- Modo oscuro opcional, con un botón en la cabecera. El tema claro sigue siendo el principal y la preferencia se recuerda.
- Animación de entrada distinta en cada servicio:
  - Derribos: muro que cae;
  - Excavaciones: capas de terreno;
  - Transportes: recorrido por la carretera;
  - Residuos: clasificación;
  - Vaciados: cajas que salen;
  - Limpiezas: pasada de limpieza.
- Botón «Pausar animación» en cada servicio.
- Lista de mejoras solicitadas (`Mejoras.md`).

### Corregido
- El botón «Consultar mi zona» quedaba pegado a las zonas de cobertura.
- Los botones de contacto que quedan solos al saltar de línea ahora se centran.
- La etiqueta «Castilla-La Mancha» del radar se solapaba con «Toledo».
- Rendimiento de las animaciones y accesibilidad, según la revisión: contraste de campos, orden del teclado y etiqueta del botón de tema.

## [0.2.0] - 2026-12-21

### Añadido
- Páginas de servicio ampliadas:
  - «Qué hacemos» y «Para quién»;
  - seis tarjetas en «Qué incluye»;
  - proceso propio de cada servicio en cinco pasos;
  - preguntas frecuentes;
  - barra de navegación interna.
- Galerías en mosaico ordenado, con un visor para ampliar las fotos.
- Guía de desarrollo (`CONTRIBUTING.md`) y este historial.

### Cambiado
- Selección de fotos revisada en cada servicio. Limpiezas avisa de que faltan fotos reales.

### Eliminado
- Página «Trabajos» y sus enlaces en el menú, el pie y la portada.

## [0.1.0] - 2026-12-20

Primera versión de la demo.

### Añadido
- Portada:
  - animación inicial con fotos reales;
  - titular que aparece palabra a palabra;
  - anillo 3D de fotos;
  - servicios, proceso, tira de trabajos, cobertura y llamada a la acción.
- Páginas de los seis servicios: derribos, excavaciones, transportes, residuos, vaciados y limpiezas.
- Galería de trabajos, contacto con asistente de mensaje para WhatsApp o email, borradores de los textos legales, banner de cookies y guía de estilo.
- Configuración de despliegue: Vercel, Netlify, GitHub Pages y Docker.
