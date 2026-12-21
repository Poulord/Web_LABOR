---
tipo: inventario
proyecto: Web ALBOR
actualizado: 2026-12-20
---

# Inventario multimedia: web ALBOR

Material revisado: 44 imágenes JPEG y 18 vídeos MP4 de la antigua carpeta `src/`. Se han clasificado por servicio, renombrado con nombres descriptivos (útiles para el SEO) y convertido a **WebP**.

## Estructura

```
web/assets/
  img/<categoría>/<nombre>.webp           ← tamaño completo (máx. 1600 px, calidad 80)
  img/<categoría>/thumbs/<nombre>-640.webp ← miniatura para galerías y tarjetas (640 px, calidad 75)
  video/<categoría>/<nombre>.mp4          ← vídeos originales renombrados (sin convertir, ver más abajo)
_originales/img/                          ← JPEG originales intactos (copia de seguridad; se puede borrar)
```

Además, en `web/assets/logo/` están las variantes del logo (el original está en `_originales/logo/logo.jpeg`): WebP y PNG (transparente y blanca), el símbolo "A" y los favicons. Ver el apartado 7 de [[01_Requisitos_Web_ALBOR]].

Categorías: `derribos-demoliciones`, `excavaciones-movimiento-tierras`, `transportes`, `gestion-residuos`, `vaciados-limpiezas` y `carteles-promocionales`.

## Resultado de la conversión

| | Antes (JPEG) | Después (WebP) |
|---|---|---|
| Imágenes | 44 archivos · 9,1 MB | 40 archivos · 6,7 MB (−27 %) |
| Miniaturas | — | 40 archivos · 1,3 MB (unos 33 KB cada una) |

- Los JPEG ya venían comprimidos por WhatsApp, así que el ahorro en tamaño completo es moderado. **En galerías, usar siempre las miniaturas** (unas 6 veces más ligeras) y abrir el tamaño completo solo en el visor.
- Ninguna imagen original tenía metadatos EXIF ni GPS, así que no se filtra la ubicación de las obras.
- **Descartados por duplicados** (siguen en `_originales/`):
  - `img_29` es idéntica a `img_25`.
  - `img_14` es idéntica a `Img_3`.
  - `Cartel_9` es casi igual a `CARTEL_7` (solo cambia el logo).
  - `Cartel_8` es casi igual a `Cartel_2`.

| Categoría | Fotos | Vídeos | Valoración |
|---|---|---|---|
| Derribos y demoliciones | 7 | 8 | ✅ La mejor cubierta. Encaja con que sea el servicio estrella |
| Transportes | 14 | 4 | ✅ Mucho material (Iveco S-Way, bañeras, góndola, pluma) |
| Excavaciones y movimiento de tierras | 6 | 0 | ⚠️ Faltan vídeos |
| Vaciados y limpiezas | 4 | 3 | ⚠️ Material justo |
| Gestión de residuos | 2 | 3 | ⚠️ **El que menos material tiene**. Pedir más |
| Carteles promocionales | 7 | — | Material de marca y redes, con fotos de IA o de banco |

---

## Imágenes

Valores de **Uso**: **Hero** (cabecera principal), **Destacada** (tarjeta o portada de sección), **Galería**, **Evitar** (no publicar sin revisar).

### Derribos y demoliciones

| Archivo nuevo | Original | Contenido | Uso |
|---|---|---|---|
| `derribo-vivienda-excavadora-01.webp` | Img_3 | Excavadora de demolición derribando una vivienda entre escombros | **Hero** |
| `derribo-vivienda-escombros-02.webp` | img_10 | Vista vertical del derribo, montón de escombro | Galería (móvil) |
| `derribo-vivienda-casco-urbano-03.webp` | img_25 | Derribo en casco urbano, calle adoquinada | **Destacada** |
| `derribo-entre-medianeras-carga-04.webp` | img_31 | Derribo entre medianeras, excavadora cargando un camión | Galería ⚠️ resolución baja (1138 px) |
| `solar-tras-derribo-05.webp` | img_17 | Solar limpio tras el derribo | Galería (resultado) ⚠️ excavadora con rótulo "ALQUILER" de otra empresa |
| `demolicion-nave-industrial-06.webp` | img_33 | Demolición de nave industrial con cizalla | **Destacada** (naves) |
| `derribo-riego-antipolvo-07.webp` | img_35 | Operario regando contra el polvo junto a una excavadora de ruedas | ⚠️ **Evitar**: parece de banco o IA (aparece también en el cartel). Confirmar que es real |

### Excavaciones y movimiento de tierras

| Archivo nuevo | Original | Contenido | Uso |
|---|---|---|---|
| `excavadora-explanada-01.webp` | img_1 | Excavadora SANY grande en explanada | **Hero** de excavaciones |
| `excavacion-carga-camion-02.webp` | Img_4 | Excavadora cargando tierra en un camión | Destacada |
| `excavacion-carga-camion-03.webp` | img_12 | Igual, a contraluz | Galería |
| `explanada-movimiento-tierras-04.webp` | img_8 | Gran explanada con excavadora al fondo | Galería / fondo |
| `excavadora-tierra-05.webp` | img_21 | Excavadora naranja en tierra arenosa | ⚠️ Posible foto de banco (resolución baja, estilo publicitario) |
| `excavacion-cimentacion-parcela-06.webp` | img_32 | Miniexcavadora haciendo cimentación en una parcela | Galería ⚠️ resolución baja. Revisar el rótulo de la máquina |

### Transportes

| Archivo nuevo | Original | Contenido | Uso |
|---|---|---|---|
| `carga-banera-excavadora-01.webp` | Img_2 | Excavadora cargando una bañera, cielo despejado | **Hero** de transportes |
| `carga-banera-excavadora-02.webp` | img_13 | Igual, camión Iveco en primer plano | Destacada |
| `carga-banera-excavadora-03.webp` | img_6 | Igual, otro ángulo | Galería |
| `descarga-basculante-04.webp` | img_7 | Semirremolque basculante descargando | Destacada |
| `camion-iveco-obra-05.webp` | img_5 | Iveco S-Way frontal en obra (vertical) | Galería (móvil) |
| `camion-iveco-obra-06.webp` | img_9 | Iveco con bañera en explanada | Galería |
| `semirremolque-banera-07.webp` | img_15 | Bañera con lona en camino | Galería |
| `camion-iveco-carretera-08.webp` | img_19 | Iveco en carretera con conos | Galería |
| `carga-pala-nave-industrial-09.webp` | img_20 | Pala cargadora CAT cargando un camión junto a una nave | Destacada (residuos y transportes) |
| `grua-carga-gondola-10.webp` | img_30 | Grúa cargando sobre góndola | Galería (transporte especial) |
| `camion-pluma-carga-maquinaria-11.webp` | img_34 | Camión pluma cargando maquinaria | ⚠️ Rótulo de otra empresa ("V.A.F"). Pedir permiso o difuminar |
| `camion-frigorifico-nocturna-12.webp` | img_22 | Iveco con semirremolque frigorífico, de noche | ⚠️ Rótulo de cliente ("gesmat"). Pedir permiso |
| `camion-frigorifico-nocturna-13.webp` | img_28 | Igual, otro ángulo | ⚠️ Igual que el anterior |
| `camiones-nocturna-14.webp` | img_27 | Camiones aparcados de noche, lejos | Evitar (calidad baja) |

### Vaciados y limpiezas

| Archivo nuevo | Original | Contenido | Uso |
|---|---|---|---|
| `vaciado-local-contenedores-01.webp` | img_11 | Contenedores apilados frente a un local comercial | Destacada |
| `vaciado-local-comercial-02.webp` | img_16 | Interior de un local en pleno vaciado | **Hero** de vaciados |
| `vaciado-local-comercial-03.webp` | img_18 | Igual, otro ángulo | Galería |
| `vivienda-vaciada-limpia-04.webp` | img_23 | Vivienda vacía y limpia (resultado) | Galería ("después") |

### Gestión de residuos

| Archivo nuevo | Original | Contenido | Uso |
|---|---|---|---|
| `residuos-madera-palets-01.webp` | img_24 | Acopio de madera, palets y cajas | Galería |
| `residuos-nave-camion-02.webp` | img_26 | Iveco dentro de una nave con sacas de residuos | **Hero** de residuos |

### Carteles promocionales

| Archivo nuevo | Original | Contenido |
|---|---|---|
| `cartel-derribos-demoliciones.webp` | Cartel_ALBOR | Derribos y demoliciones: "Experiencia, seguridad y garantía" |
| `cartel-excavaciones-movimiento-tierras.webp` | Cartel_3 | Excavaciones: "Precisión, seguridad y eficiencia" |
| `cartel-transportes-v1.webp` | Cartel_4 | Transportes: "Cargas seguras, entregas eficientes" (⚠️ dice "cobertura nacional a toda España") |
| `cartel-transportes-v2.webp` | Cartel_6 | Variante con otra composición de fotos |
| `cartel-limpieza-integral-viviendas.webp` | Cartel_2 | Limpieza integral de viviendas y exteriores, antes y después |
| `cartel-limpieza-desbroce-parcelas.webp` | CARTEL_7 | Limpieza y desbroce de parcelas, antes y después |
| `banner-horizontal-servicios.webp` | Cartel_5 | Banner 1280×512 con los 5 servicios. Sirve para redes o la cabecera del perfil de Google |

> Los carteles sirven como **fuente de textos** (titulares, lemas, ventajas) y de la **paleta de colores**. Ver el apartado 7 de [[01_Requisitos_Web_ALBOR]]. Las fotos de antes y después de los carteles de limpieza parecen reales, así que conviene pedir los originales por separado.

---

## Vídeos

Todos son **verticales** (576×1024 o 464×832) y van mejor para móvil, *reels* o *stories*. No se han convertido porque **no hay ffmpeg instalado**. Están clasificados por su primer fotograma.

| Archivo nuevo | Original | Duración | Contenido (primer fotograma) |
|---|---|---|---|
| **derribos-demoliciones/** | | | |
| `derribo-vivienda-excavadora-01.mp4` | video_1 | 23 s | Excavadora derribando una vivienda (misma obra que la foto hero) |
| `derribo-excavadora-calle-02.mp4` | video_9 | 14 s | Excavadora de demolición en la calle |
| `demolicion-cizalla-03.mp4` | video_15 | 19 s | Demolición con cizalla, vallado de obra |
| `derribo-carga-banera-04.mp4` | video_16 | 24 s | Excavadora cargando una bañera |
| `derribo-muro-05.mp4` | video_5 | 23 s | Muro y excavadora al fondo |
| `entorno-calle-pre-derribo-06.mp4` | video_3 | 45 s | Calle y fachadas (¿antes del derribo?) ⚠️ revisar |
| `entorno-fachada-pre-derribo-07.mp4` | video_7 | 40 s | Fachada (¿antes del derribo?) ⚠️ revisar |
| `recorrido-obra-largo-08.mp4` | video_8 | 100 s | Calle arbolada. El más largo (9 MB) ⚠️ revisar y recortar |
| **transportes/** | | | |
| `camion-iveco-obra-01.mp4` | video_2 | 12 s | Iveco en explanada |
| `descarga-basculante-02.mp4` | video_4 | 22 s | Basculante descargando |
| `descarga-basculante-03-posible-duplicado.mp4` | video_17 | 22 s | ⚠️ Mismo plano y tamaño casi idéntico a video_4. Probable duplicado |
| `camion-iveco-nave-04.mp4` | video_14 | 28 s | Iveco dentro de una nave |
| **gestion-residuos/** | | | |
| `descarga-escombrera-01.mp4` | video_10 | 8 s | Basculante en escombrera |
| `residuos-mixtos-excavadora-02.mp4` | video_11 | 22 s | Residuos mixtos con excavadora |
| `planta-residuos-cabina-03.mp4` | video_13 | 16 s | Llegada a planta de residuos, desde la cabina |
| **vaciados-limpiezas/** | | | |
| `vaciado-local-comercial-01.mp4` | video_6 | 21 s | Local comercial en vaciado (mismo que las fotos) |
| `vaciado-pasillo-oficinas-02.mp4` | video_12 | 19 s | Pasillo interior de oficinas o nave |
| `vaciado-interior-puerta-03.mp4` | video_18 | 17 s | Interior junto a una puerta ⚠️ revisar |

### Recomendaciones para los vídeos (cuando haya ffmpeg)

- Recortar a 8–15 s los clips de galería y quitar el audio (`-an`).
- Exportar en **MP4 H.264** (compatibilidad) y **WebM VP9/AV1** (peso), a unos 1–1,5 Mbps.
- Generar un **poster WebP** por vídeo y cargarlos con `preload="none"` para no penalizar la carga.
- No usar vídeo de fondo en el hero de escritorio, porque todos son verticales. En móvil sí puede funcionar.

Comandos de ejemplo:

```powershell
winget install Gyan.FFmpeg
```

```powershell
ffmpeg -i entrada.mp4 -an -c:v libvpx-vp9 -b:v 1M -row-mt 1 salida.webm
```

```powershell
ffmpeg -ss 1 -i entrada.mp4 -frames:v 1 -q:v 80 poster.webp
```

---

## Cambios para la demo web (20/12/2026)

- Las carpetas `assets/` se han movido a **`web/assets/`**, para que la web sea una carpeta autónoma y publicable.
- Se han generado variantes de **1024 px** (`thumbs/<nombre>-1024.webp`) para que el móvil nunca descargue la de 1600 px. Cada imagen tiene ahora 3 tamaños: 640, 1024 y original.
- Se han sacado de `web/` y movido a `_originales/video/` los 6 vídeos que la web no usa:
  - `recorrido-obra-largo-08`
  - `entorno-fachada-pre-derribo-07`
  - `entorno-calle-pre-derribo-06`
  - `derribo-muro-05`
  - `descarga-basculante-03-posible-duplicado`
  - `vaciado-interior-puerta-03`

  Son 24 MB menos en el despliegue.
- El `logo.jpeg` original se ha movido a `_originales/logo/`. Se ha añadido `logo-albor-blanco.webp`.
- Imágenes nuevas creadas para la web, en `web/assets/graficos/`:
  - `og-albor.jpg`: imagen para compartir en redes, de 1200×630.
  - `patron-hex.svg`: patrón hexagonal de fondo, inspirado en los carteles.
- **Fotos que no se publican en la web:**
  - `derribo-riego-antipolvo-07` y `excavadora-tierra-05` (posible IA o banco de imágenes);
  - `camiones-nocturna-14` (calidad baja);
  - `camion-frigorifico-nocturna-12` y `-13` (rótulo "gesmat");
  - `camion-pluma-carga-maquinaria-11` (rótulo "V.A.F").

  `solar-tras-derribo-05` (excavadora con el rótulo "ALQUILER") se ha quitado de la intro y de la marquesina, pero sigue en las galerías.
