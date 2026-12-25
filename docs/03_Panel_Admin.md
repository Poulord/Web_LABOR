# Panel de administración

El panel permite cambiar la web sin programar: textos, fotos, colocación de elementos y animaciones de entrada. Está pensado para el equipo de ALBOR (dirección, marketing u otra persona de la empresa).

> Disponible desde la versión 0.7.0. La demo de GitHub Pages solo muestra la web: el panel necesita un servidor con Node (ver «Publicarlo»).

## Cómo se usa

1. Entra en `https://<tu-dominio>/admin/` con tu correo y contraseña.
2. En la columna de la izquierda elige qué quieres cambiar:
   - **Páginas**: Inicio y Contacto.
   - **Servicios**: una entrada por servicio.
   - **Toda la web**: cabecera y menú, pie de página, llamada final, títulos comunes de los servicios y datos de empresa.
3. Cada página muestra sus bloques numerados, en el mismo orden y con el mismo nombre que en la web. Elige uno y verás solo sus campos. Hay otras dos formas de llegar:
   - pulsar el bloque en la **vista previa**;
   - escribir en el buscador **«¿Qué quieres cambiar?»** (por ejemplo, «Talavera» lleva a Cobertura).
4. **Los cambios se guardan solos como borrador.** Arriba verás «Cambios sin publicar».
5. Pulsa **Vista previa** para ver cómo queda, en ordenador o en móvil. En pantallas grandes ya está abierta a la derecha.
6. Cuando esté a tu gusto, pulsa **Publicar**. Hasta entonces la web pública no cambia.
7. ¿Te has equivocado?
   - **Descartar cambios** borra el borrador.
   - **Historial** recupera cualquiera de las 50 últimas versiones publicadas.

### Qué se puede cambiar

| Dónde | Qué |
|---|---|
| Textos | Todos los títulos, párrafos, listas, pasos y preguntas frecuentes. |
| Portada | Palabras del titular que salen en verde, fotos del anillo giratorio, ventajas, «Especialistas en derribos» (texto, lista, foto y vídeo), cómo trabajamos, galería en movimiento, cobertura y mosaico de la animación inicial. Casi todos los bloques se pueden ocultar. |
| Pie de página | Descripción, lema, redes sociales, títulos de las columnas, enlaces y contacto. |
| Cabecera y menú | Barra superior, botón de presupuesto, y orden y visibilidad de los servicios. |
| Contacto | Textos de la página, tarjetas y asistente de consulta. |
| Vídeos | Elegir, ordenar, quitar y subir los de cada servicio y el de la portada. |
| Buscadores | Título y descripción que muestra Google en cada página. |
| Fotos | Cambiar cualquier foto, añadir o quitar fotos de las galerías, ordenarlas arrastrando y subir fotos nuevas. |
| Cabecera de cada servicio | Posición del texto (izquierda, centro, derecha), parte de la foto que siempre debe verse y cuánto se oscurece la foto. |
| «Qué hacemos» | Lado en el que va la foto. |
| Iconos | De las ventajas, los pasos y las tarjetas de «Qué incluye». |
| Animación de entrada | Elegir una del catálogo y adaptar sus textos y fotos (ver abajo). |

### Catálogo de animaciones

Cada servicio puede usar cualquiera de estas animaciones de entrada (duran 5 s como mucho):

| Animación | Qué se puede ajustar |
|---|---|
| Secuencia de tomas | Las dos fotos de las tomas y los tres capítulos. |
| Capas del terreno | Título, unidad y lecturas del medidor, y la etiqueta de la cota. |
| Ruta en el mapa | Puntos de salida y llegada, y el aviso final. |
| Separación por materiales | Título del gráfico; nombre, color y altura de cada material. |
| Panel de detección | Recuadros sobre la foto (posición y textos), estado final y avisos. |
| Antes y después | Las etiquetas «Antes» y «Después». |
| Sin animación | Solo la foto con zoom suave. |

### Fotos nuevas

Se suben desde **Fotos** o desde cualquier campo de foto, con el botón «Subir fotos».
- Se admiten JPG, PNG y WebP, de hasta 30 MB.
- El navegador las convierte a WebP en tres tamaños (1600, 1024 y 640 px), para que la web siga cargando rápido en el móvil.
- Al subirla se pide una descripción corta. La leen los buscadores y las personas que usan lector de pantalla.

### Vídeos nuevos

Se suben desde cualquier campo de vídeo, con el botón «Subir vídeo». Tienen que ser **MP4 de hasta 40 MB**; lo ideal son 10-20 segundos. El panel no los comprime ni los recorta: un vídeo pesado hace más lenta la web.

### Ocultar un servicio

Un servicio oculto desaparece del menú, la portada, el pie y Contacto. Su página sigue abriéndose para quien tenga la dirección exacta.

### Cuentas

En **Cuentas**:
- se ve quién tiene acceso;
- se añade a otra persona del equipo o se le quita el acceso;
- cada uno puede cambiar su contraseña.

Para crear o borrar una cuenta se pide tu contraseña. Las contraseñas tienen al menos 12 caracteres y deben combinar letras y números.

## Datos y privacidad

La base de datos guarda **solo las cuentas del panel**: nombre, correo, huella de la contraseña y fecha del último acceso. No guarda nada de clientes ni de visitantes. La web pública sigue sin formularios que envíen datos.

## Seguridad

- **Contraseñas:** no se guardan. Se guarda su huella con **scrypt** y una sal aleatoria por cuenta, que no se puede revertir.
- **Comprobación de la contraseña:** se hace en tiempo constante, y el mensaje de error no revela si un correo existe.
- **Sesiones:**
  - cookie `HttpOnly` y `SameSite=Strict` (y `Secure` con HTTPS) que caduca a las 8 horas;
  - en la base solo se guarda la huella del token, así que una copia de la base no sirve para entrar;
  - al cambiar la contraseña se cierran todas las sesiones de esa cuenta.
- **Intentos de acceso:** tras 5 fallos la cuenta se bloquea 15 minutos. Además hay un límite de 20 intentos por IP cada 15 minutos.
- **Peticiones falsificadas (CSRF):** cada cambio exige un token CSRF de la sesión y que la petición venga de la misma web.
- **Textos:** se limpian al guardar. Solo se admiten enlaces (`http`, `https`, `mailto`, `tel` o páginas de la web), negrita, cursiva y saltos de línea. En las descripciones de fotos no se admite ninguna etiqueta.
- **Fotos y vídeos subidos:** se comprueba que de verdad son WebP o MP4. El nombre del archivo lo pone el servidor.
- **Enlaces del pie:** solo páginas de la web o direcciones `https`, y las redes, con la dirección completa.
- **Archivos:** el servidor no sirve nada fuera de `web/` y `admin/`, ni archivos ocultos. La vista previa solo se ve con sesión iniciada.
- **Cabeceras del panel:** `Content-Security-Policy` estricta, `X-Frame-Options`, `noindex`.

## Parte técnica

### Cómo funciona

- **Contenido publicado:** `content/site.json` tiene todos los textos, fotos y opciones de diseño. `tools/build.mjs` lo lee y genera `web/`.
- **Borrador:** el panel lo guarda en `data/draft.json`.
- **Vista previa:** se genera en `data/preview/`.
- **Publicar:**
  1. copia la versión anterior en `data/history/`;
  2. pasa el borrador a `site.json`;
  3. regenera `web/`.

  Si falla, vuelve a la versión anterior.
- **Carpeta `data/`:** no se sube a Git. Contiene `admin.db`, el borrador, el historial y la vista previa.

| Archivo | Para qué |
|---|---|
| `server/server.mjs` | Servidor: web pública, panel y API. |
| `server/db.mjs` | Cuentas, contraseñas y sesiones (SQLite de Node). |
| `server/cli.mjs` | Gestión de cuentas desde la terminal. |
| `admin/` | Interfaz del panel (HTML, CSS y JS sin dependencias). |
| `tools/icons.mjs` | Iconos compartidos por la web y el panel. |

### En local

Necesita Node 22.13 o posterior (Node 24 recomendado).

```powershell
npm run admin:crear
```

```powershell
npm start
```

- Web: http://localhost:8790/
- Panel: http://localhost:8790/admin/

### Cuentas desde la terminal

```powershell
npm run admin:listar
```

```powershell
npm run admin:clave -- correo@albor2026.com
```

```powershell
npm run admin:borrar -- correo@albor2026.com
```

### Publicarlo

El panel necesita un servidor con Node. **No funciona en Vercel, Netlify ni GitHub Pages**: ahí solo se puede publicar la web estática, sin panel. Consulta el apartado «Opción 5» de [DESPLIEGUE.md](../DESPLIEGUE.md).

**Cambios hechos en el servidor:** los cambios publicados desde el panel se quedan en el servidor y no vuelven solos a GitHub. Para traerlos al repositorio, copia `data/site.json` del servidor a `content/site.json`, las fotos de `web/assets/img/subidas/` y los vídeos de `web/assets/video/subidos/`.

### Pendiente

- Catálogo de animaciones «prefabricadas» en las que solo haya que elegir las fotos (siguiente fase).
- Editar los textos legales, cuando estén los definitivos.
- Cambiar los colores de la web.
- Añadir servicios nuevos o borrarlos (ahora se pueden ordenar y ocultar).
- Ajuste fino del límite por IP detrás de un proxy (ahora cuenta la IP del proxy).
