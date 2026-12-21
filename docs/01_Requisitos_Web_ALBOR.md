---
tipo: requisitos
proyecto: Web ALBOR (Transportes Albor 2026 S.L.U.)
actualizado: 2026-12-20 (v3: datos registrales confirmados)
fuentes: [fuentes/Apunte_REQUISITOS_Reunion.md, fuentes/Información.md, fuentes/Datos_fiscales.md, carteles de assets/img/carteles-promocionales, webs de referencia]
---

# Web ALBOR: resumen y requisitos consolidados

Documento único de referencia para construir la web. Reúne lo que dicen la reunión del 10/12/2026, las notas de contacto, los carteles de la empresa y las dos webs de referencia.

Convenciones de este documento:
- ✅ **Confirmado**: lo dice el cliente o aparece en su material.
- ⚠️ **Por confirmar**: hay dudas o datos contradictorios.
- ❌ **Prohibido**: no debe aparecer en la web.

---

## 1. Ficha de la empresa

| Dato | Valor | Estado |
|---|---|---|
| Razón social | **TRANSPORTES ALBOR 2026 S.L.** (unipersonal). Se puede escribir **Transportes Albor 2026, S.L.U.** | ✅ Según el registro. El contrato omitía "2026" |
| NIF / CIF | **B88762893** | ✅ |
| Domicilio social | **Calle El Olmo, 28 · 45270 Mocejón (Toledo)** | ✅ |
| Constitución | **19/05/2026** | ✅ |
| Registro Mercantil | **Toledo**, hoja **TO-50533**, sección 8, inscripción 1.ª (11/06/2026). Publicado en el BORME el 19/06/2026 (BORME-A-2026-116-45) | ✅ Faltan tomo y folio (pedir la nota simple o la escritura) |
| Capital social | 3.000,00 € | ✅ (no hace falta publicarlo) |
| Socio único / administrador | D. **Borja Esteban Berrío** | ✅ |
| CNAE principal | **4941**, transporte de mercancías por carretera | ✅ |
| Objeto social | Transporte de mercancías por carretera; limpieza de inmuebles y fincas urbanas o rústicas; compraventa de chatarra; adquisición y conservación de inmuebles; construcción; explotación hostelera | ✅ Cubre transportes, limpiezas y desbroces, y construcción y derribos |
| Actividad declarada en contratos | "Empresa de demoliciones" | ✅ Refuerza que Derribos es el servicio principal |
| Marca / logotipo | **ALBOR 2026** · "Transportes \| Servicios \| Soluciones" | ✅ Logo en `web/assets/logo/` |
| Nombre comercial en la web | ¿"ALBOR 2026", "Servicios Albor" o la razón social? | ⚠️ Se decide según la escritura |
| Sede | Mocejón (Toledo), a unos 12 km de Toledo capital | ✅ |
| Contacto | Borja Esteban · **+34 650 608 786** | ✅ |
| WhatsApp | `https://wa.me/34650608786` (equivale a `api.whatsapp.com/send?phone=34650608786`) | ✅ |
| Email general | servicios@albor2026.com | ✅ |
| Email de transportes | transportes@albor2026.com | ✅ |
| Dominio | Hay uno propio (por los correos, probablemente **albor2026.com**), gestionado en Squarespace, renovación en julio | ⚠️ Confirmar el dominio exacto y el acceso |
| Lema (de los carteles) | "Comprometidos con la calidad, la seguridad y el entorno" | ✅ |
| CTA de los carteles | "Pide presupuesto sin compromiso" | ✅ |

### Relación con las webs de referencia

- **estebantolederribos.es** es la marca de Víctor Esteban Berrio (actividad ESTEBANTOLEVENDO). Su aviso legal dice que la sociedad que contrata y ejecuta las obras es **Transportes Albor 2026 S.L.U.** Usa otro teléfono (602 715 803).
- **albor-vaciados.estebantolevendo.chatgpt.site** es una web anterior de "Albor Vaciados y Derribos", alojada en ChatGPT Sites. Usa el contacto de Borja Esteban (650 608 786).
- Sirven como referencia de contenido y estructura, **no como fuente de datos de Albor**. Las incoherencias están en el apartado 9.

---

## 2. Servicios

### 2.1 Lista consolidada (en orden de prioridad)

| # | Servicio | De dónde sale | Notas para la web |
|---|---|---|---|
| 1 | **Derribos y demoliciones** | Reunión, Información.md, cartel | **Servicio estrella.** Es el más demandado y del que hay más material. Derribos controlados, gestión de residuos, retirada de escombros, viviendas, entre medianeras, naves industriales. |
| 2 | **Excavaciones y movimiento de tierras** | Reunión ("Vaciados / limpieza de tierras"), cartel | Excavaciones, explanaciones, cimentaciones, carga de tierras. |
| 3 | **Transportes y servicios especializados** | Reunión, carteles | Bañeras y basculantes, góndola/grúa, camión pluma, transporte de maquinaria. Lema: "Cargas seguras, entregas eficientes". |
| 4 | **Gestión de residuos** | Reunión, cartel de derribos | Retirada de escombros y residuos de obra, traslado a planta o vertedero autorizado. |
| 5 | **Vaciados de naves, locales y viviendas** | Petición del desarrollador, fotos y vídeos | Hay material real de vaciado de un local comercial. |
| 6 | **Limpieza integral de viviendas y exteriores** | Carteles | "Espacios limpios, seguros y listos". Con fotos de antes y después. |
| 7 | **Desbroce y limpieza de parcelas** | Carteles | "Mejora del entorno y prevención de incendios". Con fotos de antes y después. |

> ⚠️ **"Vaciados" tiene dos sentidos.** En la reunión se refiere a la limpieza de tierras (excavación). En el uso comercial significa vaciar naves y locales. Propuesta: **"Excavaciones y movimiento de tierras"** para lo primero y **"Vaciados de naves y locales"** para lo segundo.

> ⚠️ Los servicios 6 y 7 aparecen en los carteles pero no en la reunión. Hay que confirmar si se ofrecen hoy. Pueden ir juntos como "Limpiezas y desbroces".

### 2.2 Restricciones

- ❌ **No vender maquinaria** ni ofrecer compraventa de equipos, stock o lotes. La web anterior en chatgpt.site sí lo hacía; **eso no se traslada**.
- ⚠️ Alquiler o uso de maquinaria: la reunión dice "solo alquiler o uso". Hay que confirmar si **ofrecen alquiler** como servicio o si solo significa que **usan** maquinaria (propia o alquilada). Mientras tanto, la web no ofrece alquiler.

---

## 3. Cobertura geográfica

- Sede en **Mocejón (Toledo)**. En la web conviene decir "Toledo" para el SEO y dar la dirección completa en Contacto y en Google Business Profile. Ya han trabajado en **Barcelona** y en otras comunidades.
- La viabilidad de cada encargo se decide **hablando con el cliente**, según precio, características y logística.
- ⚠️ Los carteles de transportes dicen "Cobertura nacional a toda España". La reunión pide **no afirmar cobertura absoluta**, pero tampoco perder clientes. Texto propuesto:

> **Con base en Toledo, trabajamos en toda España.** Cada encargo se estudia según su ubicación y sus características. Cuéntanos tu obra y te confirmamos la viabilidad sin compromiso.

- Zonas que se pueden nombrar para SEO local (aparecen en las webs de referencia, **pendientes de validar** con el cliente): Toledo y provincia, La Sagra, Madrid y sur de Madrid, Talavera de la Reina, Castilla-La Mancha.

---

## 4. Experiencia y cifras

- ❌ **No inventar cifras.** No se muestran años de experiencia, número de obras ni clientes hasta que el cliente dé datos reales.
- Si no hay datos, **esos apartados no se crean** (ni contadores, ni "más de X años", ni testimonios de relleno).
- ⚠️ estebantolederribos.es dice "más de 15 años de experiencia". Ese dato es de otra marca y no vale para Albor 2026 sin confirmarlo.
- La web antigua de Albor tenía una sección de opiniones con textos de relleno. ❌ No se traslada.

---

## 5. Contacto, datos y RGPD

### 5.1 Reglas

- ❌ **Ningún formulario que envíe o guarde datos** (nombre, email, teléfono) en un servidor o base de datos.
- ❌ Ningún widget de chat que guarde registros en un panel.
- ✅ Botones que abren canales externos desde el dispositivo del cliente:
  - WhatsApp: `https://wa.me/34650608786?text=<mensaje codificado>`
  - Llamada: `tel:+34650608786`
  - Email: `mailto:servicios@albor2026.com?subject=...` (y `transportes@` en la página de transportes)
- ✅ Mensaje de WhatsApp prellenado según la página. Por ejemplo, en Derribos: "Hola, me gustaría pedir presupuesto para un derribo en [localidad]".
- 💡 Opción compatible con las reglas: un "asistente de consulta" que **solo se ejecuta en el navegador**. El usuario elige servicio, municipio, superficie y fecha, y el botón abre WhatsApp con el texto ordenado. No se envía nada al servidor. La web antigua de Albor ya funcionaba así.
- ✅ Barra de contacto fija en el móvil: **Llamar · WhatsApp · Email**.

### 5.2 Textos legales (obligatorios)

| Página | Contenido mínimo | Estado |
|---|---|---|
| Aviso legal (LSSI art. 10) | Razón social, CIF, domicilio, datos registrales, email | ✅ "Transportes Albor 2026, S.L.U., NIF B88762893, Calle El Olmo, 28, 45270 Mocejón (Toledo). Inscrita en el Registro Mercantil de Toledo, hoja TO-50533". ⚠️ Añadir tomo y folio cuando se tengan |
| Política de privacidad (RGPD) | Responsable, finalidad (atender consultas por WhatsApp o email), base jurídica, conservación, derechos, AEPD | ⚠️ Usar texto genérico adaptado si el cliente no tiene uno |
| Política de cookies | Lista real de cookies y su finalidad | Pendiente de saber qué analítica habrá |
| Banner de cookies | Visible, personalizable, con "Rechazar" igual de accesible que "Aceptar" | ✅ Pedido en la reunión |

> Hoy solo existe un texto de "uso legal" informal. Con **Google Ads** (previsto para enero), el banner deberá bloquear las etiquetas hasta que haya consentimiento (Consent Mode v2).

---

## 6. Estructura de la web

### 6.1 Principios

- **Páginas independientes por servicio** ("pestañas individuales"), no una página única con scroll infinito ni carruseles interminables. Es mejor para el SEO (una URL por servicio y palabra clave) y para escalar.
- Web sencilla pero profesional. Los archivos van optimizados (WebP, carga diferida, miniaturas).
- **Derribos y demoliciones destaca de forma sutil:** va primero en el menú, ocupa el hero de la portada, aparece más en los carruseles y la galería y tiene la página más completa.

### 6.2 Mapa del sitio propuesto

```
/                         Inicio (hero de derribos + resumen de servicios + cobertura + CTA)
/derribos-demoliciones    Servicio estrella
/excavaciones             Excavaciones y movimiento de tierras
/transportes              Transportes y servicios especializados
/gestion-residuos         Gestión de residuos y retirada de escombros
/vaciados                 Vaciados de naves, locales y viviendas
/limpiezas                Limpieza integral y desbroce de parcelas (⚠️ confirmar)
/trabajos                 Galería de trabajos reales (fotos y vídeos, filtrable por servicio)
/contacto                 Contacto + cobertura + mapa (sin formulario)
/aviso-legal · /privacidad · /cookies
```

### 6.3 Contenido de cada página de servicio

1. Titular y una frase de valor (pueden salir de los carteles).
2. Qué incluye el servicio (lista breve).
3. Fotos y vídeos reales de esa categoría (ver [[02_Inventario_Multimedia]]).
4. Cómo trabajamos: consulta → visita o valoración → presupuesto por escrito → ejecución → retirada y limpieza.
5. Cobertura (texto del apartado 3).
6. CTA: WhatsApp con mensaje prellenado, llamar y email.

### 6.4 Dos versiones acordadas

| Opción | Descripción | Para quién |
|---|---|---|
| **A. Web sencilla** | Sitio estático (HTML/CSS/JS o generador estático). El cliente cambia contenido de forma manual o pidiéndolo al desarrollador. Coste y mantenimiento mínimos. | Lanzamiento rápido para enero |
| **B. Web profesional con panel** | CMS o panel para que el cliente suba trabajos, fotos y textos sin tocar código. **Sin base de datos de clientes.** | Si el cliente quiere autonomía |

Se trabaja de forma **iterativa**: el cliente plantea necesidades y se van resolviendo por fases.

---

## 7. Identidad visual (extraída de los carteles)

| Elemento | Valor aproximado | Uso |
|---|---|---|
| Azul marino del logo | **`#002050`** (medido en `_originales/logo/logo.jpeg`) | Logo, cabeceras, texto principal |
| Azul marino oscuro (carteles) | `#0D1D3E` / `#001739` | Franjas y pie |
| Gris del logo | **`#7A7A7A`** | "2026", líneas del logo, carretera del símbolo |
| Verde oliva (acento) | entre `#6F8F2F` y `#8AA63C` (solo en los carteles, no en el logo) | Subtítulos, iconos, palabras destacadas |
| Gris claro de fondo | `#E4E2E3` / `#ECF0F9` | Fondos de sección y tarjetas |
| Blanco | `#FFFFFF` | Texto sobre marino y tarjetas |
| Tipografía | Sans-serif condensada, en mayúsculas y negrita para los titulares (estilo Barlow Condensed / Oswald). Sans-serif neutra para el texto. | Por confirmar con el archivo original del logo |
| Iconografía | Iconos de línea blancos dentro de círculos, sobre franja marino | Ventajas: Seguridad garantizada · Puntualidad y compromiso · Cobertura · Rapidez y eficiencia |
| Recurso gráfico | Comparativas **ANTES / DESPUÉS** con etiquetas negras y verdes | Limpiezas, desbroces y derribos |

> ✅ **Logo recibido** (`_originales/logo/logo.jpeg`, 680×644 px, ráster). Variantes generadas:
>
> | Archivo | Uso |
> |---|---|
> | `logo-albor.webp` | Logo recortado sobre fondo blanco |
> | `logo-albor-transparente.png` / `.webp` | Cabecera sobre fondos claros |
> | `logo-albor-blanco.png` | Pie y franjas sobre fondo marino |
> | `simbolo-a.webp` | Solo el símbolo "A" (avatar de redes, versión compacta del menú en móvil) |
> | `favicon.ico`, `favicon-32.png`, `favicon-180.png` (Apple), `favicon-192.png` / `favicon-512.png` (manifest) | Favicons |
>
> ⚠️ El logo es un JPEG de 680 px. Basta para la cabecera, pero **no sirve para imprimir ni para tamaños grandes**, y `favicon-512` sale algo suave porque está ampliado. Conviene pedir el **vectorial (SVG/AI/PDF)** o redibujarlo en SVG.

> ⚠️ Las fotos de los carteles parecen **generadas con IA o de banco de imágenes**, no trabajos reales. En la web conviene dar prioridad a las **fotos reales** del inventario y usar los carteles solo como material promocional o para redes.

---

## 8. SEO, SEM y lanzamiento

- **Fecha objetivo:** web lista para las campañas de **enero de 2027** (Google Ads + Google Maps).
- **Google Business Profile:** dirección conocida (Calle El Olmo, 28, Mocejón). ⚠️ Falta verificar la ficha. Si el domicilio no atiende público, configurarlo como **empresa de servicios con zona de cobertura** y ocultar la dirección.
- **NAP coherente:** nombre, dirección y teléfono deben aparecer exactamente igual en la web, en Google Business Profile y en los directorios.
- **SEO técnico:** una URL por servicio, `title` y `meta description` únicos, encabezados con la palabra clave, `alt` descriptivo en imágenes (los nombres de archivo ya son descriptivos), datos estructurados `LocalBusiness` y `Service`, sitemap.xml, robots.txt, buen rendimiento (WebP, carga diferida).
- **Palabras clave iniciales** (por validar con Keyword Planner):
  - Derribos: *derribos Toledo, demoliciones Toledo, derribo de viviendas, demolición de naves industriales, empresa de derribos cerca de mí*
  - Excavaciones: *excavaciones Toledo, movimiento de tierras Toledo*
  - Transportes: *transporte de áridos, transporte de maquinaria Toledo, camión bañera*
  - Residuos: *retirada de escombros Toledo, gestión de residuos de construcción*
  - Vaciados y limpiezas: *vaciado de naves, vaciado de locales, desbroce de parcelas Toledo*
  - Variantes geográficas: Madrid, Talavera, La Sagra, Castilla-La Mancha (⚠️ validar zonas)
- **Medición de conversiones:** clics en WhatsApp, teléfono y email como eventos, solo con consentimiento.
- La **automatización con IA para redes sociales** es un servicio aparte, remunerado, y **no forma parte de la web**.

---

## 9. Incoherencias detectadas

| # | Incoherencia | Decisión propuesta |
|---|---|---|
| 1 | Los carteles dicen "Cobertura nacional a toda España"; la reunión pide no afirmarlo de forma absoluta | Usar el texto del apartado 3 |
| 2 | La web antigua de Albor vende maquinaria, stock y lotes | ❌ Fuera. Solo servicios |
| 3 | estebantolederribos dice "más de 15 años de experiencia" | No usarlo sin confirmación |
| 4 | Dos teléfonos en circulación: 650 608 786 (Borja, Albor) y 602 715 803 (Esteban, otra marca) | En la web de Albor, **solo el 650 608 786** salvo indicación contraria |
| 5 | "Vaciados" con dos significados | Separar en dos servicios (apartado 2) |
| 6 | Nombre comercial sin decidir | Pendiente de la escritura. Mientras tanto: **ALBOR 2026** en el logo y la razón social en los textos legales |
| 9 | ✅ **Resuelta.** El contrato dice "TRANSPORTES ALBOR S.L.U." y el resto de fuentes "Transportes Albor 2026 S.L.U." | El registro confirma **TRANSPORTES ALBOR 2026 S.L.** (unipersonal). Al contrato le faltaba "2026" |
| 10 | La sociedad se constituyó el 19/05/2026, pero estebantolederribos.es habla de "más de 15 años de experiencia" | Esa experiencia sería, como mucho, de las personas, no de la sociedad. En la web no se dan años de la empresa. Si el cliente quiere, se puede hablar de la experiencia del equipo, con datos que él confirme || 7 | Servicios de limpieza y desbroce solo en los carteles | Confirmar con el cliente |
| 8 | Hay fotos con rótulos de otras empresas (camión "gesmat", camión "V.A.F", excavadora de alquiler) | No usarlas en el hero. Pedir permiso o recortar o difuminar el rótulo |

---

## 10. Pendiente del cliente

- [x] NIF (B88762893) y domicilio fiscal (Calle El Olmo, 28, 45270 Mocejón, Toledo). Recibidos el 20/12/2026.
- [x] Logo en imagen (JPEG). Recibido el 20/12/2026.
- [x] Denominación social y datos registrales: Transportes Albor 2026 S.L. (unipersonal), Registro Mercantil de Toledo, hoja TO-50533.
- [ ] Tomo y folio de la inscripción (escritura o nota simple), para completar el aviso legal.
- [ ] Decidir el nombre comercial que aparecerá en la web.
- [ ] Logo en vectorial (SVG/AI/PDF) y tipografías de marca.
- [ ] Confirmar si el domicilio de Mocejón se puede mostrar en Google Maps (¿atiende público?).
- [ ] Acceso al dominio (Squarespace) y confirmación de que es albor2026.com.
- [ ] Lista detallada de servicios, con descripción de trabajos tipo.
- [ ] Confirmar si ofrecen **alquiler** de maquinaria y si siguen haciendo **limpiezas y desbroces**.
- [ ] Tipos de maquinaria y flota propia (para la sección "Medios", sin precios ni venta).
- [ ] Zonas donde quieren posicionarse (para SEO y Ads).
- [ ] Cifras reales (años, obras), solo si existen.
- [ ] Textos legales propios, o permiso para usar plantillas genéricas adaptadas.
- [ ] Autorización para publicar fotos con rótulos de terceros o de obras de clientes.
- [ ] Más fotos y vídeos reales, sobre todo de **gestión de residuos** y **excavaciones**, que tienen poco material.

## 11. Pendiente del desarrollador

- [ ] Probar los enlaces `wa.me` con mensaje prellenado en Android, iOS y escritorio, y comprobar que el número está dado de alta en WhatsApp Business.
- [ ] Elegir el stack para las opciones A y B.
- [ ] Configurar el dominio y el DNS desde Squarespace.
- [ ] Convertir los vídeos a WebM/MP4 optimizado y generar *posters* (hay que instalar ffmpeg). Ver [[02_Inventario_Multimedia]].
- [ ] Redactar los textos de cada servicio a partir de los carteles y validarlos con el cliente.
- [ ] Implementar el banner de cookies y Consent Mode antes de activar Google Ads.
