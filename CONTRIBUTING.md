# Guía de desarrollo

Normas para trabajar en el repositorio de la web de ALBOR 2026: ramas, commits, versiones y revisión antes de integrar cambios.

## 1. Ramas

El flujo se basa en **Git Flow**.

| Rama | Para qué sirve | Quién escribe en ella |
|---|---|---|
| `main` | Versión estable y publicable. Es la que se despliega (Vercel, GitHub Pages, Docker). | Solo se fusionan `release/*` y `hotfix/*` |
| `develop` | Integración: reúne los cambios terminados para la próxima versión | Se fusionan `feature/*`, `fix/*` y `docs/*` |
| `feature/<descripcion>` | Funcionalidad o página nueva, o rediseño | Sale de `develop` y vuelve a `develop` |
| `fix/<descripcion>` | Corrección de un error que todavía no está en `main` | Sale de `develop` y vuelve a `develop` |
| `docs/<descripcion>` | Solo documentación | Sale de `develop` y vuelve a `develop` |
| `release/<x.y.z>` | Preparación de una versión: últimos ajustes y número de versión | Sale de `develop`. Se fusiona en `main` y en `develop` |
| `hotfix/<descripcion>` | Corrección urgente de algo que ya está publicado | Sale de `main`. Se fusiona en `main` y en `develop` |

**Nombres de rama:**
- en minúsculas, en inglés y con guiones (`kebab-case`);
- describen el cambio, no a la persona ni a la herramienta.

Por ejemplo:

```
feature/service-pages-content
fix/mobile-menu-height
docs/development-guide
release/0.2.0
hotfix/broken-whatsapp-link
```

No se trabaja directamente en `main` ni en `develop`.

## 2. Ciclo de un cambio

```powershell
git checkout develop
git pull
git checkout -b feature/nombre-del-cambio
# ... cambios en tools/build.mjs, web/css, web/js ...
node tools/build.mjs
git add -A
git commit -m "feat(servicios): describe el cambio"
git checkout develop
git merge --no-ff feature/nombre-del-cambio
git branch -d feature/nombre-del-cambio
git push origin develop
```

- Las fusiones se hacen con `--no-ff`, para que el historial muestre cada bloque de trabajo.
- Si se trabaja en GitHub, se abre un pull request de la rama hacia `develop` en lugar de fusionar en local.

## 3. Mensajes de commit

Se sigue **Conventional Commits**, con el texto en español:

```
tipo(ámbito): resumen en imperativo y en minúsculas

Cuerpo opcional: qué cambia y por qué, en frases cortas.
```

| Tipo | Uso |
|---|---|
| `feat` | Página, sección o funcionalidad nueva |
| `fix` | Corrección de un error |
| `style` | Cambios visuales o de CSS que no alteran el contenido |
| `content` | Textos, fotos o vídeos |
| `perf` | Rendimiento (peso de imágenes, carga diferida…) |
| `refactor` | Reorganizar código sin cambiar el resultado |
| `docs` | Documentación |
| `chore` | Configuración, despliegue o mantenimiento |

Ámbitos habituales: `portada`, `servicios`, `contacto`, `legal`, `galeria`, `build`, `deploy`, `docs`.

Ejemplos:

```
feat(servicios): añadir preguntas frecuentes a cada servicio
fix(menu): corregir altura del menú en móvil
content(derribos): ampliar la descripción del servicio
```

- Cada commit tiene **un solo propósito** y explica lo que cambia.
- Los mensajes no llevan firmas automáticas, menciones a herramientas ni texto de relleno.

## 4. Versiones

Se usa **versionado semántico** (`vMAYOR.MENOR.PARCHE`) con etiquetas anotadas en `main`:

- `PARCHE` (0.2.**1**): correcciones.
- `MENOR` (0.**3**.0): páginas o secciones nuevas.
- `MAYOR` (**1**.0.0): la web definitiva publicada en el dominio del cliente.

Publicar una versión:

```powershell
git checkout develop
git checkout -b release/0.3.0
# revisión final (apartado 5) y anotar los cambios en CHANGELOG.md
git checkout main
git merge --no-ff release/0.3.0
git tag -a v0.3.0 -m "v0.3.0: resumen"
git checkout develop
git merge --no-ff release/0.3.0
git branch -d release/0.3.0
git push origin main develop --tags
```

## 5. Antes de fusionar

- [ ] `node tools/build.mjs` termina con "Todas las rutas locales existen".
- [ ] Se ha revisado en el navegador a 1280 px y a 375 px, sin desbordamiento horizontal ni errores en la consola.
- [ ] La portada no cambia si el cambio no es de la portada.
- [ ] Las imágenes nuevas están en WebP, con sus miniaturas de 640 y 1024 px y registradas en `tools/media.json`.
- [ ] Se cumplen las reglas de contenido (apartado 6).

## 6. Reglas de contenido

Vienen de [docs/01_Requisitos_Web_ALBOR.md](docs/01_Requisitos_Web_ALBOR.md):

- **Contacto:**
  - Solo el teléfono 650 608 786 y los correos @albor2026.com. No se publican los datos de contacto de terceros.
  - No hay formularios que envíen o guarden datos: el contacto es por WhatsApp, teléfono o email.
- **Fotos:** solo de obras reales. Las de los carteles (IA o banco de imágenes) no se usan como trabajos.
- **Textos:**
  - No se inventan cifras, años de experiencia ni certificaciones.
  - La cobertura se expresa como "en toda España, según encargo".
- Mientras sea una demo, todas las páginas llevan `noindex`.

## 7. Estructura

- Los `.html` de `web/` **se generan**: no se editan a mano. El contenido está en [content/site.json](content/site.json) y las plantillas en [tools/build.mjs](tools/build.mjs).
- El panel de administración (`server/`, `admin/`) edita `content/site.json`. La carpeta `data/` (cuentas, borrador, historial) no se versiona. Ver [docs/03_Panel_Admin.md](docs/03_Panel_Admin.md).
- Los estilos están en `web/css/styles.css` y el comportamiento en `web/js/main.js`.
- Los originales pesados (`_originales/`) no se versionan.
