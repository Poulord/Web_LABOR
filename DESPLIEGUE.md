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

1. Sube el proyecto a un repositorio de GitHub, en la rama `main`.
2. En el repositorio: **Settings → Pages → Source: GitHub Actions**.
3. El workflow `.github/workflows/pages.yml` publica `web/` en cada push.

La URL será `https://<usuario>.github.io/<repositorio>/`. Funciona porque todas las rutas son relativas.

## Opción 4: Docker (nginx)

```powershell
docker build -t albor-web .
```

```powershell
docker run --rm -p 8080:80 albor-web
```

Después abre http://localhost:8080. Sirve para cualquier VPS, Render, Railway o Fly.io.

## Modificar el contenido

Los `.html` de `web/` se **generan** con `tools/build.mjs`, que contiene textos, servicios, imágenes y datos de empresa. Para cambiar algo, edita ese archivo y ejecuta:

```powershell
node tools/build.mjs
```

El script avisa si alguna imagen o enlace local no existe. Los estilos (`web/css/styles.css`) y el JavaScript (`web/js/main.js`) se editan directamente.

## Antes de pasar a producción

- [ ] Alojar las fuentes Barlow en el propio servidor, en lugar de Google Fonts (RGPD).
- [ ] Revisar los textos legales con una asesoría y completar el tomo y el folio del registro.
- [ ] Confirmar el servicio de Limpiezas y desbroces.
- [ ] Pedir el logo en vectorial.
- [ ] Poner `DEMO = false`, conectar el dominio (albor2026.com) y añadir `sitemap.xml`.
