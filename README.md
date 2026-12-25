# Web ALBOR: Transportes Albor 2026 S.L.U.

Web corporativa de ALBOR 2026 (Toledo): derribos y demoliciones, excavaciones, transportes, gestión de residuos, vaciados y otras soluciones (limpieza de parcelas y exteriores).

## Por dónde empezar

1. [docs/01_Requisitos_Web_ALBOR.md](docs/01_Requisitos_Web_ALBOR.md): **documento de referencia**. Datos de empresa, servicios, reglas RGPD, estructura, identidad visual, SEO, incoherencias y pendientes.
2. [docs/02_Inventario_Multimedia.md](docs/02_Inventario_Multimedia.md): fotos y vídeos clasificados por servicio, con su uso recomendado.
3. [docs/fuentes/](docs/fuentes/): notas originales (acta de la reunión del 10/12/2026, datos de contacto y datos fiscales). Solo lectura.
4. [DESPLIEGUE.md](DESPLIEGUE.md): cómo ver la demo en local y publicarla en Vercel, Netlify, GitHub Pages o Docker.
5. [CONTRIBUTING.md](CONTRIBUTING.md): guía de desarrollo (ramas, commits, versiones y revisión). [CHANGELOG.md](CHANGELOG.md): historial de versiones.
6. [docs/03_Panel_Admin.md](docs/03_Panel_Admin.md): panel de administración para editar la web sin programar (en desarrollo).

**Empresa:** NIF B88762893 · Calle El Olmo, 28, 45270 Mocejón (Toledo) · +34 650 608 786

## Webs de referencia:
- https://www.datavant.com/ (Animacioen al principio)
- 

## Demo web

Es un sitio estático en `web/`, sin dependencias. Incluye:

- **Animación inicial:** mosaico de fotos reales, carretera del logo y logo con lema. Dura unos 3 s, se puede saltar, sale al entrar o recargar la portada (no al volver a ella desde otra página del sitio) y no aparece con "movimiento reducido".
- **Portada:**
  - titular que aparece palabra a palabra, con un anillo 3D de fotos de obra al lado (inspirados en datavant.com);
  - servicios, con Derribos como servicio principal;
  - cómo trabajamos, trabajos recientes, cobertura y llamada a la acción.
- **Páginas por servicio:** una por cada uno, con galería y vídeos.
- **Trabajos:** galería filtrable con visor de imágenes.
- **Contacto:** asistente que monta el mensaje de WhatsApp o email en el navegador. No envía ni guarda datos.
- **Textos legales en borrador**, banner de cookies y una **guía de estilo** interna (`guia-estilo.html`).

Es una demo: no es indexable (`noindex`).

Los textos, fotos y opciones de diseño están en [content/site.json](content/site.json), que también edita el panel de administración. [tools/build.mjs](tools/build.mjs) genera las páginas a partir de él:

```powershell
node tools/build.mjs
```

## Carpetas

| Carpeta | Contenido |
|---|---|
| `web/` | **Sitio publicable**: HTML, `css/`, `js/` y `assets/` |
| `web/assets/logo/` | Variantes del logo (transparente, blanca, símbolo) y favicons |
| `web/assets/img/` | Imágenes WebP por servicio, con `thumbs/` de 640 y 1024 px |
| `web/assets/video/` | Vídeos MP4 que usa la web |
| `web/assets/graficos/` | Gráficos creados para la web: imagen para redes y patrón hexagonal |
| `content/` | Contenido de la web (`site.json`): textos, fotos y diseño |
| `tools/` | Generador de páginas (`build.mjs`), iconos y manifiesto de imágenes |
| `server/`, `admin/` | Servidor y panel de administración ([guía](docs/03_Panel_Admin.md)) |
| `deploy/`, `Dockerfile`, `Dockerfile.panel`, `.github/` | Configuración de despliegue |
| `docs/` | Documentación del proyecto |
| `_originales/` | JPEG, vídeos y logo originales (copia de seguridad, no se publica) |

## Licencia

Privativa: **todos los derechos reservados** por Transportes Albor 2026, S.L.U. El código, el diseño, los textos, las fotos, los vídeos y la marca no se pueden copiar ni reutilizar sin autorización por escrito, aunque el repositorio sea público. Ver [LICENSE](LICENSE).
