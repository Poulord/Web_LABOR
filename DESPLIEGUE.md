# Publicar la demo de ALBOR

La carpeta **`web/`** es el sitio completo. Es estática (HTML, CSS y JS sin compilación), usa rutas relativas y no depende de nada fuera de ella. Se publica tal cual.

> Es una **demo**: todas las páginas llevan `noindex`, y `robots.txt` bloquea a los buscadores, para que no compita con la web definitiva. Al pasar a producción, pon `DEMO = false` en `tools/build.mjs` y regenera.

## Verla en local

```powershell
python -m http.server 8080 --directory web
```

Después abre http://localhost:8080. No vale abrir el `index.html` con doble clic: los vídeos y algunas rutas necesitan servidor.

## Opción 1: Vercel (recomendada para enseñar)

1. Entra en vercel.com y elige **Add New → Project**.
2. Sube el proyecto o conecta el repositorio de GitHub.
3. En **Root Directory** elige `web`. Framework: **Other**. Deja vacíos el *build command* y el *output directory*.
4. Pulsa **Deploy**. `web/vercel.json` ya configura la caché y el `noindex`.

Desde la terminal también se puede:

```powershell
npx vercel deploy web
```

## Opción 2: Netlify

- **Rápido:** en app.netlify.com → **Add new site → Deploy manually**, arrastra la carpeta `web`.
- **Con repositorio:** *Base directory* `web`, *Publish directory* `web`, sin *build command*.
- `web/_headers` ya configura las cabeceras. También sirve para Cloudflare Pages.

## Opción 3: GitHub Pages

GitHub Pages solo deja publicar la raíz o `/docs` de una rama, y la web está en `web/`. Por eso el workflow `.github/workflows/pages.yml` copia `web/` a la rama `gh-pages`, que es la que se publica:

| Push a | Se publica en |
|---|---|
| `main` | `https://poulord.github.io/Web_LABOR/` (la demo) |
| `develop` | `https://poulord.github.io/Web_LABOR/develop/` (para revisar antes de una versión) |

Antes de publicar, el workflow comprueba que `web/` está al día con `tools/build.mjs` y que no falta ningún archivo. Si algo falla, no publica.

Configuración (una sola vez, cuando ya exista la rama `gh-pages`):
1. En el repositorio: **Settings → Pages**.
2. **Source:** Deploy from a branch.
3. **Branch:** `gh-pages`, carpeta `/ (root)`. Pulsa **Save**.

Funciona porque todas las rutas de la web son relativas.

## Opción 4: Docker (nginx)

```powershell
docker build -t albor-web .
```

```powershell
docker run --rm -p 8080:80 albor-web
```

Después abre http://localhost:8080. Sirve para cualquier VPS, Render, Railway o Fly.io.

## Opción 5: servidor con panel de administración

Para que el equipo edite la web desde `/admin/` hace falta un servidor con Node (un VPS, Render, Railway o Fly.io con disco persistente). Vercel, Netlify y GitHub Pages solo sirven la web estática, sin panel.

```powershell
docker build -f Dockerfile.panel -t albor-panel .
```

```powershell
docker run -d --name albor -p 8790:8790 -v albor-datos:/app/data -v albor-fotos:/app/web/assets/img/subidas -v albor-videos:/app/web/assets/video/subidos -e ALBOR_HTTPS=1 albor-panel
```

```powershell
docker exec -it albor npm run admin:crear
```

- Pon delante un proxy con HTTPS: Caddy, nginx o el del proveedor.
- Los tres volúmenes guardan las cuentas, el contenido publicado, el historial, y las fotos y los vídeos subidos.
- Más detalles en [docs/03_Panel_Admin.md](docs/03_Panel_Admin.md).

## Modificar el contenido

Los `.html` de `web/` se **generan** con `tools/build.mjs` a partir de `content/site.json`, que contiene textos, servicios, imágenes, diseño y datos de empresa. Se puede editar desde el panel de administración (Opción 5) o a mano; después ejecuta:

```powershell
node tools/build.mjs
```

El script avisa si alguna imagen o enlace local no existe. Los estilos (`web/css/styles.css`) y el JavaScript (`web/js/main.js`) se editan directamente.

## Antes de pasar a producción

- [ ] Alojar las fuentes Barlow en el propio servidor, en lugar de Google Fonts (RGPD).
- [ ] Revisar los textos legales con una asesoría y completar el tomo y el folio del registro.
- [ ] Poner fotos reales de parcelas y desbroces en «Otras soluciones».
- [ ] Pedir el logo en vectorial.
- [ ] Poner `DEMO = false`, conectar el dominio (albor2026.com) y añadir `sitemap.xml`.
