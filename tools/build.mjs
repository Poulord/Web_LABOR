// Generador estático de la web ALBOR.
// Uso:  node tools/build.mjs   → escribe los .html en web/
// La carpeta web/ resultante es autónoma: se publica tal cual (sin compilar).
import { writeFileSync, readFileSync, readdirSync, statSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { createHash } from 'node:crypto';
import { fileURLToPath } from 'node:url';

const ROOT = dirname(fileURLToPath(import.meta.url));
const WEB = join(ROOT, '..', 'web');
const media = JSON.parse(readFileSync(join(ROOT, 'media.json'), 'utf8'));
const ver = f => createHash('md5').update(readFileSync(join(WEB, f))).digest('hex').slice(0, 8); // huella para invalidar caché
const DEMO = true; // demo: noindex en todas las páginas

/* ------------------------------------------------------------------ */
/* Datos de empresa (docs/01_Requisitos_Web_ALBOR.md)                  */
/* ------------------------------------------------------------------ */
const CO = {
  brand: 'ALBOR 2026',
  legal: 'Transportes Albor 2026, S.L.U.',
  nif: 'B88762893',
  street: 'Calle El Olmo, 28',
  cp: '45270', city: 'Mocejón', province: 'Toledo',
  registry: 'Registro Mercantil de Toledo, hoja TO-50533',
  phone: '+34 650 608 786', tel: '+34650608786', wa: '34650608786',
  mail: 'servicios@albor2026.com', mailT: 'transportes@albor2026.com',
  contact: 'Borja Esteban',
};
const wa = (t) => `https://wa.me/${CO.wa}?text=${encodeURIComponent(t)}`;
const mailto = (m, s) => `mailto:${m}?subject=${encodeURIComponent(s)}`;

/* ------------------------------------------------------------------ */
/* Iconos (SVG propios, trazo)                                         */
/* ------------------------------------------------------------------ */
const P = {
  phone: '<path d="M5 4h4l2 5-2.5 1.5a11 11 0 0 0 5 5L15 13l5 2v4a2 2 0 0 1-2 2A16 16 0 0 1 3 6a2 2 0 0 1 2-2"/>',
  mail: '<rect x="3" y="5" width="18" height="14" rx="2"/><path d="m3 7 9 6 9-6"/>',
  pin: '<path d="M12 21s-7-6.2-7-12a7 7 0 0 1 14 0c0 5.8-7 12-7 12z"/><circle cx="12" cy="9" r="2.5"/>',
  shield: '<path d="M12 3 4 6v6c0 5 3.5 8 8 9 4.5-1 8-4 8-9V6z"/><path d="m8.5 12 2.5 2.5 4.5-5"/>',
  clock: '<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>',
  route: '<circle cx="6" cy="18" r="2"/><circle cx="18" cy="6" r="2"/><path d="M8 18h6a3 3 0 0 0 0-6h-4a3 3 0 0 1 0-6h6"/>',
  doc: '<path d="M14 3H6a1 1 0 0 0-1 1v16a1 1 0 0 0 1 1h12a1 1 0 0 0 1-1V8z"/><path d="M14 3v5h5M8 13h8M8 17h5"/>',
  check: '<circle cx="12" cy="12" r="9"/><path d="m8 12 3 3 5-6"/>',
  arrow: '<path d="M5 12h14M13 6l6 6-6 6"/>',
  menu: '<path d="M4 7h16M4 12h16M4 17h16"/>',
  close: '<path d="M6 6l12 12M18 6 6 18"/>',
  left: '<path d="m15 6-6 6 6 6"/>',
  right: '<path d="m9 6 6 6-6 6"/>',
  chat: '<path d="M4 5h16v11H8l-4 4z"/><path d="M8 10h8M8 13h5"/>',
  eye: '<path d="M2 12s3.5-7 10-7 10 7 10 7-3.5 7-10 7S2 12 2 12z"/><circle cx="12" cy="12" r="3"/>',
  hammer: '<path d="m14 6 4 4M3 21l9-9M12.5 4.5l7 7-2 2-7-7z"/>',
  digger: '<path d="M3 18h11v-4H8l-2 4M14 14V9h3l3 5v4h-6"/><circle cx="6" cy="19" r="1.5"/><circle cx="17" cy="19" r="1.5"/><path d="M6 10 11 4l3 3"/>',
  truck: '<path d="M2 6h11v10H2zM13 9h4l3 4v3h-7"/><circle cx="6" cy="17.5" r="1.8"/><circle cx="17" cy="17.5" r="1.8"/>',
  recycle: '<path d="m7 19-3-5 2-3.5M17 19l3-5-2-3.5M9 5h6l2 3.5M7 19h10M10 8 12 5M14 15l3 4M10 15l-3 4"/>',
  box: '<path d="M3 8 12 3l9 5v8l-9 5-9-5z"/><path d="m3 8 9 5 9-5M12 13v8"/>',
  leaf: '<path d="M5 19C5 10 11 5 20 4c0 9-5 15-14 15z"/><path d="M5 19 13 11"/>',
  pause: '<rect x="6" y="5" width="4" height="14" rx="1"/><rect x="14" y="5" width="4" height="14" rx="1"/>',
  lock: '<rect x="5" y="10" width="14" height="10" rx="2"/><path d="M8 10V7a4 4 0 0 1 8 0v3"/>',
};
const icon = (n, cls = '') => `<svg ${cls ? `class="${cls}" ` : ''}viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${P[n]}</svg>`;
const waIcon = `<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M12 2a10 10 0 0 0-8.6 15.1L2 22l5-1.3A10 10 0 1 0 12 2zm0 18.2a8.2 8.2 0 0 1-4.2-1.2l-.3-.2-3 .8.8-2.9-.2-.3A8.2 8.2 0 1 1 12 20.2zm4.5-6.1c-.2-.1-1.5-.7-1.7-.8-.2-.1-.4-.1-.6.1l-.8 1c-.1.2-.3.2-.5.1a6.7 6.7 0 0 1-3.3-2.9c-.3-.4.3-.4.8-1.4.1-.2 0-.3 0-.4l-.8-1.8c-.2-.5-.4-.4-.6-.4h-.5a1 1 0 0 0-.7.3 3 3 0 0 0-.9 2.2 5.2 5.2 0 0 0 1.1 2.8 11.9 11.9 0 0 0 4.6 4c1.7.7 2.4.8 3.2.7.5-.1 1.5-.6 1.8-1.2.2-.6.2-1.1.1-1.2l-.4-.2z"/></svg>`;

/* ------------------------------------------------------------------ */
/* Imágenes                                                            */
/* ------------------------------------------------------------------ */
// Textos alternativos (docs/02_Inventario_Multimedia.md)
const ALT = {
  'derribo-vivienda-excavadora-01': 'Excavadora de demolición derribando una vivienda entre escombros',
  'derribo-vivienda-escombros-02': 'Derribo de vivienda con acopio de escombro en primer plano',
  'derribo-vivienda-casco-urbano-03': 'Derribo de una vivienda en casco urbano',
  'derribo-entre-medianeras-carga-04': 'Derribo entre medianeras con carga de escombro en camión',
  'solar-tras-derribo-05': 'Solar limpio tras finalizar un derribo',
  'demolicion-nave-industrial-06': 'Demolición de una nave industrial con cizalla',
  'excavadora-explanada-01': 'Excavadora de gran tonelaje trabajando en una explanada',
  'excavacion-carga-camion-02': 'Excavadora cargando tierra en un camión',
  'excavacion-carga-camion-03': 'Carga de tierras de excavación en camión a contraluz',
  'explanada-movimiento-tierras-04': 'Explanada preparada tras un movimiento de tierras',
  'excavacion-cimentacion-parcela-06': 'Miniexcavadora abriendo cimentación en una parcela',
  'carga-banera-excavadora-01': 'Excavadora cargando un semirremolque bañera',
  'carga-banera-excavadora-02': 'Camión Iveco con bañera durante la carga en obra',
  'carga-banera-excavadora-03': 'Carga de áridos en bañera con excavadora',
  'descarga-basculante-04': 'Semirremolque basculante descargando material',
  'camion-iveco-obra-05': 'Cabeza tractora Iveco en obra',
  'camion-iveco-obra-06': 'Camión con bañera en una explanada de obra',
  'semirremolque-banera-07': 'Semirremolque bañera con lona en camino',
  'camion-iveco-carretera-08': 'Camión con semirremolque en carretera',
  'carga-pala-nave-industrial-09': 'Pala cargadora cargando un camión junto a una nave industrial',
  'grua-carga-gondola-10': 'Grúa cargando una pieza sobre góndola',
  'vaciado-local-contenedores-01': 'Contenedores preparados frente a un local en vaciado',
  'vaciado-local-comercial-02': 'Interior de un local comercial durante el vaciado',
  'vaciado-local-comercial-03': 'Retirada de mobiliario en un local comercial',
  'vivienda-vaciada-limpia-04': 'Vivienda vacía y limpia tras el trabajo',
  'residuos-madera-palets-01': 'Acopio de madera y palets para su retirada',
  'residuos-nave-camion-02': 'Camión en nave con residuos clasificados en sacas',
};
// Fotos que no se publican (inventario: posible banco/IA, baja calidad o rótulos de terceros)
const EXCLUDE = new Set(['derribo-riego-antipolvo-07', 'excavadora-tierra-05', 'camiones-nocturna-14',
  'camion-frigorifico-nocturna-12', 'camion-frigorifico-nocturna-13', 'camion-pluma-carga-maquinaria-11']);

const IMG = {};
for (const [cat, list] of Object.entries(media.img)) for (const m of list) {
  const name = m.file.replace('.webp', '');
  IMG[name] = { ...m, cat, name, full: `assets/img/${cat}/${m.file}`, thumb: `assets/img/${cat}/thumbs/${name}-640.webp`,
    mid: m.mw ? `assets/img/${cat}/thumbs/${name}-1024.webp` : null, alt: ALT[name] || name.replace(/-/g, ' ') };
}
// srcset con 3 tamaños (640 / 1024 / original). `srcset: false` sirve solo la miniatura (p. ej. marquesina).
// En móvil, `sizes` está ajustado para que nunca se descargue la versión de 1600 px.
const img = (name, { cls = '', eager = false, alt, sizes, srcset = true } = {}) => {
  const m = IMG[name]; if (!m) throw new Error('Imagen no encontrada: ' + name);
  const set = [`${m.thumb} ${m.tw}w`, m.mid && `${m.mid} ${m.mw}w`, `${m.full} ${m.w}w`].filter(Boolean).join(', ');
  return `<img ${cls ? `class="${cls}" ` : ''}src="${m.thumb}"${srcset ? ` srcset="${set}" sizes="${sizes || '(max-width: 760px) 92vw, 50vw'}"` : ''} width="${m.tw}" height="${m.th}" alt="${alt ?? m.alt}" ${eager ? 'fetchpriority="high"' : 'loading="lazy"'} decoding="async">`;
};
const video = (cat, file, label) => `<div class="reel"><video data-src="assets/video/${cat}/${file}#t=0.1" muted loop playsinline controls preload="none" aria-label="${label}"></video><span class="reel__label">${label}</span></div>`;

/* ------------------------------------------------------------------ */
/* Servicios                                                           */
/* ------------------------------------------------------------------ */
const SERVICES = [
  {
    slug: 'derribos-demoliciones', nav: 'Derribos', title: 'Derribos y demoliciones', icon: 'hammer', star: true,
    hero: 'derribo-vivienda-excavadora-01', card: 'derribo-vivienda-excavadora-01',
    claim: 'Experiencia, seguridad y garantía',
    short: 'Derribos controlados de viviendas, edificios y naves, con retirada de escombros y entrega del solar limpio.',
    lead: 'Derribamos viviendas, edificios entre medianeras y naves industriales con maquinaria específica de demolición. Planificamos qué se derriba y qué se conserva, protegemos el entorno y dejamos el solar listo para el siguiente paso.',
    includes: ['Derribo total o parcial de viviendas y edificios', 'Demolición de naves y estructuras industriales', 'Derribos entre medianeras en casco urbano', 'Desmontaje de cubiertas, estructuras y elementos metálicos', 'Carga, retirada y transporte de escombros', 'Gestión de residuos a planta autorizada', 'Limpieza y entrega del solar', 'Valoración previa en obra'],
    gallery: ['derribo-vivienda-casco-urbano-03', 'derribo-entre-medianeras-carga-04', 'demolicion-nave-industrial-06', 'derribo-vivienda-escombros-02', 'solar-tras-derribo-05'],
    videos: [['derribos-demoliciones', 'derribo-vivienda-excavadora-01.mp4', 'Derribo de vivienda'], ['derribos-demoliciones', 'demolicion-cizalla-03.mp4', 'Demolición con cizalla'], ['derribos-demoliciones', 'derribo-excavadora-calle-02.mp4', 'Trabajo en casco urbano'], ['derribos-demoliciones', 'derribo-carga-banera-04.mp4', 'Carga de escombro']],
    msg: 'Hola, me gustaría pedir presupuesto para un derribo.',
  },
  {
    slug: 'excavaciones', nav: 'Excavaciones', title: 'Excavaciones y movimiento de tierras', icon: 'digger',
    hero: 'excavadora-explanada-01', card: 'excavacion-carga-camion-02',
    claim: 'Precisión, seguridad y eficiencia',
    short: 'Excavaciones, vaciados de tierras, explanaciones y cimentaciones con maquinaria de gran tonelaje.',
    lead: 'Preparamos el terreno para tu proyecto: excavamos, explanamos y retiramos las tierras sobrantes. Valoramos accesos, profundidad y espacio de maniobra antes de empezar.',
    includes: ['Vaciado y excavación de solares', 'Explanaciones y nivelación de parcelas', 'Zanjas y cimentaciones', 'Carga y transporte de tierras', 'Desbroce previo del terreno', 'Maquinaria adaptada a cada acceso'],
    gallery: ['excavacion-carga-camion-03', 'explanada-movimiento-tierras-04', 'excavacion-cimentacion-parcela-06', 'excavadora-explanada-01'],
    videos: [],
    msg: 'Hola, me gustaría pedir presupuesto para una excavación o movimiento de tierras.',
  },
  {
    slug: 'transportes', nav: 'Transportes', title: 'Transportes y servicios especializados', icon: 'truck',
    hero: 'carga-banera-excavadora-01', card: 'carga-banera-excavadora-02',
    claim: 'Cargas seguras, entregas eficientes',
    short: 'Transporte de áridos, tierras, escombros y cargas especiales con bañeras, basculantes y góndola.',
    lead: 'Contamos con cabezas tractoras y semirremolques bañera y basculante para mover tierras, áridos y escombros, y coordinamos transportes especiales con góndola y grúa.',
    includes: ['Transporte de áridos, tierras y escombros', 'Semirremolques bañera y basculantes', 'Transporte de maquinaria y cargas especiales', 'Carga con grúa y góndola', 'Rutas nacionales según encargo', 'Coordinación con la obra'],
    gallery: ['carga-banera-excavadora-03', 'descarga-basculante-04', 'camion-iveco-carretera-08', 'carga-pala-nave-industrial-09', 'grua-carga-gondola-10', 'semirremolque-banera-07', 'camion-iveco-obra-06'],
    videos: [['transportes', 'descarga-basculante-02.mp4', 'Descarga con basculante'], ['transportes', 'camion-iveco-obra-01.mp4', 'Camión en obra'], ['transportes', 'camion-iveco-nave-04.mp4', 'Carga en nave']],
    msg: 'Hola, me gustaría pedir presupuesto para un transporte.', mail: CO.mailT,
  },
  {
    slug: 'gestion-residuos', nav: 'Residuos', title: 'Gestión de residuos', icon: 'recycle',
    hero: 'residuos-nave-camion-02', card: 'residuos-nave-camion-02',
    claim: 'Retirada responsable de escombros',
    short: 'Retirada, clasificación y traslado de escombros y residuos de obra a planta autorizada.',
    lead: 'Retiramos los residuos que genera tu obra o vaciado, los separamos por tipo y los trasladamos a planta o vertedero autorizado, para que el trabajo termine limpio.',
    includes: ['Retirada de escombros y residuos de construcción', 'Separación por tipo de residuo', 'Traslado a planta o vertedero autorizado', 'Retirada de madera, palets y voluminosos', 'Limpieza final de la zona de trabajo'],
    gallery: ['residuos-madera-palets-01', 'carga-pala-nave-industrial-09'],
    videos: [['gestion-residuos', 'residuos-mixtos-excavadora-02.mp4', 'Residuos mixtos'], ['gestion-residuos', 'planta-residuos-cabina-03.mp4', 'Entrada a planta'], ['gestion-residuos', 'descarga-escombrera-01.mp4', 'Descarga autorizada']],
    msg: 'Hola, me gustaría pedir presupuesto para retirar escombros o residuos.',
  },
  {
    slug: 'vaciados', nav: 'Vaciados', title: 'Vaciados de naves, locales y viviendas', icon: 'box',
    hero: 'vaciado-local-comercial-02', card: 'vaciado-local-comercial-02',
    claim: 'Espacios despejados y listos',
    short: 'Vaciado integral de naves, locales comerciales y viviendas: mobiliario, estanterías y enseres.',
    lead: 'Vaciamos naves, locales y viviendas de forma ordenada: desmontamos, cargamos, retiramos y dejamos el espacio despejado y limpio.',
    includes: ['Vaciado de naves industriales', 'Vaciado de locales comerciales', 'Vaciado de viviendas y trasteros', 'Desmontaje de estanterías y mobiliario', 'Retirada y gestión de residuos', 'Limpieza final'],
    gallery: ['vaciado-local-contenedores-01', 'vaciado-local-comercial-03', 'vivienda-vaciada-limpia-04'],
    videos: [['vaciados-limpiezas', 'vaciado-local-comercial-01.mp4', 'Vaciado de local'], ['vaciados-limpiezas', 'vaciado-pasillo-oficinas-02.mp4', 'Vaciado de oficinas']],
    msg: 'Hola, me gustaría pedir presupuesto para un vaciado.',
  },
  {
    slug: 'limpiezas', nav: 'Limpiezas', title: 'Limpiezas y desbroce de parcelas', icon: 'leaf',
    hero: 'vivienda-vaciada-limpia-04', card: 'vivienda-vaciada-limpia-04',
    claim: 'Espacios limpios, seguros y listos',
    short: 'Limpieza integral de viviendas y exteriores, y desbroce de parcelas para prevenir incendios.',
    lead: 'Limpiamos viviendas, patios y exteriores y desbrozamos parcelas y terrenos. Mejora el entorno, previene incendios y revaloriza tu propiedad.',
    includes: ['Limpieza integral de viviendas', 'Limpieza de patios, muros y exteriores', 'Desbroce de parcelas y terrenos', 'Prevención de incendios', 'Retirada de restos vegetales'],
    gallery: ['vivienda-vaciada-limpia-04'], // faltan fotos reales de desbroce y limpieza
    videos: [],
    msg: 'Hola, me gustaría pedir presupuesto para una limpieza o desbroce.',
    pending: true,
  },
];

/* ------------------------------------------------------------------ */
/* Plantilla común                                                     */
/* ------------------------------------------------------------------ */
const NAV = [...SERVICES.map(s => [s.slug + '.html', s.nav, s.star]), ['trabajos.html', 'Trabajos']];

function layout({ file, title, desc, body, intro = '', bodyClass = '' }) {
  const current = (href) => href === file ? ' aria-current="page"' : '';
  return `<!DOCTYPE html>
<html lang="es" class="no-js">
<head>
<meta charset="utf-8">
<script>document.documentElement.className = 'js';</script>
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${title}</title>
<meta name="description" content="${desc}">
${DEMO ? '<meta name="robots" content="noindex, nofollow">\n' : ''}<meta name="theme-color" content="#002050">
<meta property="og:type" content="website">
<meta property="og:title" content="${title}">
<meta property="og:description" content="${desc}">
<meta property="og:image" content="assets/graficos/og-albor.jpg">
<meta property="og:locale" content="es_ES">
<link rel="icon" href="assets/logo/favicon.ico" sizes="any">
<link rel="icon" type="image/png" sizes="32x32" href="assets/logo/favicon-32.png">
<link rel="apple-touch-icon" href="assets/logo/favicon-180.png">
<link rel="manifest" href="site.webmanifest">
<link rel="preconnect" href="https://fonts.googleapis.com">
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Barlow+Condensed:wght@600;700&family=Barlow:wght@400;600&display=swap">
<link rel="stylesheet" href="css/styles.css?v=${ver('css/styles.css')}">
<script type="application/ld+json">${JSON.stringify({
    '@context': 'https://schema.org', '@type': 'LocalBusiness', name: 'ALBOR 2026', legalName: CO.legal, taxID: CO.nif,
    telephone: CO.tel, email: CO.mail, image: 'assets/graficos/og-albor.jpg', logo: 'assets/logo/logo-albor.webp',
    address: { '@type': 'PostalAddress', streetAddress: CO.street, postalCode: CO.cp, addressLocality: CO.city, addressRegion: CO.province, addressCountry: 'ES' },
    areaServed: 'ES', makesOffer: SERVICES.map(s => ({ '@type': 'Offer', itemOffered: { '@type': 'Service', name: s.title } })),
  })}</script>
<script defer src="js/main.js?v=${ver('js/main.js')}"></script>
</head>
<body class="${bodyClass}">
<a class="skip-link" href="#main">Saltar al contenido</a>
${intro}
<div class="topbar">
  <div class="container">
    <span>Base en ${CO.city} (Toledo) · Obras en toda España, según encargo</span>
    <div class="topbar__links">
      <a href="tel:${CO.tel}">${icon('phone')} ${CO.phone}</a>
      <a href="mailto:${CO.mail}">${icon('mail')} ${CO.mail}</a>
    </div>
  </div>
</div>
<header class="header">
  <div class="container">
    <a class="brand" href="index.html" aria-label="ALBOR 2026, inicio"><img src="assets/logo/logo-albor-transparente.webp" width="577" height="463" alt="ALBOR 2026 · Transportes, servicios, soluciones"></a>
    <button class="menu-toggle" aria-expanded="false" aria-controls="nav" aria-label="Abrir menú">${icon('menu')}</button>
    <nav class="nav" id="nav" aria-label="Principal">
      ${NAV.map(([h, l, star]) => `<a href="${h}"${current(h)}${star ? ' class="nav__star"' : ''}>${l}</a>`).join('\n      ')}
      <a class="btn btn--primary" href="contacto.html"${current('contacto.html')}>Pide presupuesto</a>
    </nav>
  </div>
</header>
<main id="main">
${body}
</main>
${footer()}
<a class="wa-float" href="${wa('Hola, me gustaría pedir presupuesto.')}" target="_blank" rel="noopener" aria-label="Escríbenos por WhatsApp">${waIcon}</a>
<div class="mobile-bar"><div class="container">
  <a href="tel:${CO.tel}">${icon('phone')}Llamar</a>
  <a class="wa" href="${wa('Hola, me gustaría pedir presupuesto.')}" target="_blank" rel="noopener">${waIcon}WhatsApp</a>
  <a href="mailto:${CO.mail}">${icon('mail')}Email</a>
</div></div>
${cookieBanner()}
</body>
</html>
`;
}

function footer() {
  return `<footer class="footer">
  <div class="container">
    <div class="footer__grid">
      <div>
        <img class="footer__logo" src="assets/logo/logo-albor-blanco.webp" width="577" height="463" alt="ALBOR 2026" loading="lazy">
        <p>Derribos, excavaciones, transportes, gestión de residuos y vaciados. Con base en Toledo y obras en toda España según encargo.</p>
        <p class="footer__motto">Calidad · Seguridad · Entorno</p>
      </div>
      <div>
        <h2 class="footer__title">Servicios</h2>
        <ul>${SERVICES.map(s => `<li><a href="${s.slug}.html">${s.title}</a></li>`).join('')}</ul>
      </div>
      <div>
        <h2 class="footer__title">Empresa</h2>
        <ul>
          <li><a href="trabajos.html">Trabajos</a></li>
          <li><a href="contacto.html">Contacto y cobertura</a></li>
          <li><a href="guia-estilo.html">Guía de estilo (demo)</a></li>
        </ul>
      </div>
      <div>
        <h2 class="footer__title">Contacto</h2>
        <ul>
          <li><a href="tel:${CO.tel}">${CO.phone}</a></li>
          <li><a href="mailto:${CO.mail}">${CO.mail}</a></li>
          <li><a href="mailto:${CO.mailT}">${CO.mailT}</a></li>
          <li>${CO.street}<br>${CO.cp} ${CO.city} (${CO.province})</li>
        </ul>
      </div>
    </div>
    <div class="footer__legal">
      <span>© <span id="year">2026</span> ${CO.legal} · NIF ${CO.nif}</span>
      <nav aria-label="Legal">
        <a href="aviso-legal.html">Aviso legal</a>
        <a href="privacidad.html">Privacidad</a>
        <a href="cookies.html">Cookies</a>
        <button class="linkbtn" type="button" data-open-cookies>Configurar cookies</button>
      </nav>
    </div>
  </div>
</footer>`;
}

function cookieBanner() {
  return `<div class="cookie" id="cookie" role="dialog" aria-labelledby="cookie-title" hidden>
  <h2 id="cookie-title">Tu privacidad</h2>
  <p>Ahora mismo esta web solo usa almacenamiento técnico para recordar tu elección. Si en el futuro activamos analítica o publicidad, solo se cargarán con tu permiso. <a href="cookies.html">Más información</a>.</p>
  <div class="cookie__prefs" hidden>
    <label class="toggle">Técnicas (siempre activas)<input type="checkbox" checked disabled></label>
    <label class="toggle">Analítica<input type="checkbox" id="c-analytics"></label>
    <label class="toggle">Publicidad (Google Ads)<input type="checkbox" id="c-marketing"></label>
  </div>
  <div class="cookie__actions">
    <button class="btn btn--primary" type="button" data-consent="reject">Rechazar</button>
    <button class="btn btn--primary" type="button" data-consent="accept">Aceptar</button>
    <button class="btn btn--ghost" type="button" data-consent="config">Configurar</button>
  </div>
</div>`;
}

/* Bloques reutilizables */
const ctaBlock = (msg = 'Hola, me gustaría pedir presupuesto.', mail = CO.mail) => `<section class="section">
  <div class="container">
    <div class="cta reveal">
      <div>
        <h2>¿Tienes una obra en mente?</h2>
        <p>Cuéntanos qué necesitas y dónde. Te respondemos con una valoración sin compromiso.</p>
      </div>
      <div class="btn-row">
        <a class="btn btn--wa" href="${wa(msg)}" target="_blank" rel="noopener">${waIcon} WhatsApp</a>
        <a class="btn btn--light" href="tel:${CO.tel}">${icon('phone')} Llamar</a>
        <a class="btn btn--outline-light" href="${mailto(mail, 'Solicitud de presupuesto')}">${icon('mail')} Email</a>
      </div>
    </div>
  </div>
</section>`;

const STEPS = [
  ['chat', 'Nos cuentas', 'Por WhatsApp, teléfono o email: qué hay que hacer, dónde y cuándo. Si puedes, envía fotos.'],
  ['eye', 'Valoramos', 'Estudiamos accesos, volumen y logística. Si hace falta, visitamos la obra.'],
  ['doc', 'Presupuesto por escrito', 'Te enviamos el alcance y el precio claros. Sin compromiso.'],
  ['check', 'Ejecutamos y limpiamos', 'Realizamos el trabajo, retiramos los residuos y dejamos la zona lista.'],
];
const stepsBlock = (dark = false) => `<section class="section ${dark ? 'section--dark' : 'section--grey'}">
  <div class="container">
    <div class="section-head reveal">
      <span class="eyebrow">Cómo trabajamos</span>
      <h2>Cuatro pasos, sin sorpresas</h2>
    </div>
    <div class="steps">
      ${STEPS.map(([ic, t, d], i) => `<div class="step reveal" style="--d:${i * 0.1}s"><div class="step__icon">${icon(ic)}</div><h3>${t}</h3><p>${d}</p></div>`).join('\n      ')}
    </div>
  </div>
</section>`;

const COVER_TEXT = 'Con base en Toledo, trabajamos en toda España. Cada encargo se estudia según su ubicación y sus características. Cuéntanos tu obra y te confirmamos la viabilidad sin compromiso.';
const radar = () => `<div class="radar" aria-hidden="true" data-pause-offscreen>
  <span class="radar__pulse"></span><span class="radar__pulse"></span><span class="radar__pulse"></span>
  <svg viewBox="0 0 500 500">
    <defs><radialGradient id="rg" cx="50%" cy="50%" r="50%"><stop offset="0" stop-color="#7e9a34" stop-opacity=".35"/><stop offset="1" stop-color="#7e9a34" stop-opacity="0"/></radialGradient></defs>
    <circle cx="250" cy="250" r="240" fill="url(#rg)"/>
    ${[80, 150, 220].map(r => `<circle cx="250" cy="250" r="${r}" fill="none" stroke="currentColor" stroke-opacity=".18" stroke-dasharray="4 6"/>`).join('')}
    <g font-family="Barlow Condensed, Arial Narrow, sans-serif" font-size="17" font-weight="600" letter-spacing="1.5" fill="currentColor" fill-opacity=".75" text-anchor="middle">
      <text x="250" y="160">MADRID</text><text x="120" y="275">TALAVERA</text><text x="365" y="300">CASTILLA-LA MANCHA</text><text x="250" y="45">RESTO DE ESPAÑA, SEGÚN OBRA</text>
    </g>
    <circle cx="250" cy="250" r="14" fill="#7e9a34"/><circle cx="250" cy="250" r="6" fill="#fff"/>
    <text x="250" y="292" text-anchor="middle" font-family="Barlow Condensed, Arial Narrow, sans-serif" font-size="24" font-weight="700" letter-spacing="2" fill="currentColor">TOLEDO</text>
  </svg>
</div>`;

const coverageBlock = () => `<section class="section section--dark">
  <div class="container coverage">
    <div class="reveal">
      <span class="eyebrow">Cobertura</span>
      <h2>Desde Toledo, a donde esté tu obra</h2>
      <p class="lead">${COVER_TEXT}</p>
      <div class="chips"><span class="chip">Toledo y provincia</span><span class="chip">La Sagra</span><span class="chip">Madrid</span><span class="chip">Talavera de la Reina</span><span class="chip">Castilla-La Mancha</span><span class="chip">Resto de España, según obra</span></div>
      <a class="btn btn--wa" href="${wa('Hola, ¿trabajáis en mi zona? La obra está en: ')}" target="_blank" rel="noopener">${waIcon} Consultar mi zona</a>
    </div>
    <div class="reveal" style="--d:.15s;color:#fff">${radar()}</div>
  </div>
</section>`;

/* ------------------------------------------------------------------ */
/* Inicio                                                              */
/* ------------------------------------------------------------------ */
function introOverlay() {
  const tiles = ['derribo-vivienda-excavadora-01', 'carga-banera-excavadora-01', 'derribo-vivienda-casco-urbano-03', 'excavadora-explanada-01', 'demolicion-nave-industrial-06',
    'descarga-basculante-04', 'derribo-entre-medianeras-carga-04', 'vaciado-local-comercial-02', 'derribo-vivienda-escombros-02', 'excavacion-carga-camion-02',
    'residuos-nave-camion-02', 'carga-banera-excavadora-03', 'camion-iveco-carretera-08', 'grua-carga-gondola-10', 'carga-pala-nave-industrial-09'];
  const order = [7, 2, 11, 0, 5, 9, 13, 3, 6, 12, 1, 8, 14, 4, 10]; // aparición dispersa
  return `<div class="intro" id="intro" role="dialog" aria-label="Presentación de ALBOR 2026">
  <div class="intro__mosaic" aria-hidden="true">
    ${tiles.map((n, i) => `<div class="intro__tile" style="--i:${order[i]}"><img data-src="${IMG[n].thumb}" width="${IMG[n].tw}" height="${IMG[n].th}" alt="" decoding="async"></div>`).join('\n    ')}
  </div>
  <div class="intro__shade"></div>
  <svg class="intro__road" aria-hidden="true" viewBox="0 0 1600 900" preserveAspectRatio="xMidYMid slice">
    <path class="road-main" d="M-100 980 C 300 760, 640 540, 820 470 S 1300 300, 1720 120" stroke="#ffffff" stroke-width="7" stroke-opacity=".9"/>
    <path class="road-main" d="M-100 1040 C 340 820, 680 600, 860 528 S 1340 360, 1720 190" stroke="#7e9a34" stroke-width="4"/>
    <path class="road-dash" d="M-100 1010 C 320 790, 660 570, 840 500 S 1320 330, 1720 155" stroke="#bfc4cc" stroke-width="5" stroke-dasharray="40 40"/>
  </svg>
  <div class="intro__center">
    <img class="intro__logo" src="assets/logo/logo-albor-blanco.webp" width="577" height="463" alt="ALBOR 2026">
    <div class="intro__claim">${['Derribos', '·', 'Excavaciones', '·', 'Transportes'].map((w, i) => `<span style="--i:${i}">${w}</span>`).join(' ')}</div>
  </div>
  <button class="intro__skip" type="button">Saltar intro</button>
  <div class="intro__progress"></div>
</div>`;
}

function home() {
  const words = (s, accent = []) => s.split(' ').map((w, i) => `<span class="w${accent.includes(i) ? ' accent' : ''}" style="--i:${i}">${w}</span>`).join(' ');
  const ringPhotos = ['derribo-vivienda-excavadora-01', 'carga-banera-excavadora-02', 'demolicion-nave-industrial-06', 'excavadora-explanada-01',
    'derribo-vivienda-casco-urbano-03', 'vaciado-local-comercial-02', 'derribo-entre-medianeras-carga-04', 'descarga-basculante-04'];
  const ring = ringPhotos.map((n, i) => `<div class="ring__item" style="--a:${i * 45}deg;--r:118%"><div class="ring__disc">${img(n, { alt: '', sizes: '200px', eager: i < 2 })}</div></div>`).join('\n        ');
  const star = SERVICES[0];
  const marqueeImgs = ['derribo-vivienda-casco-urbano-03', 'carga-banera-excavadora-01', 'derribo-entre-medianeras-carga-04', 'excavacion-carga-camion-03', 'demolicion-nave-industrial-06', 'vaciado-local-contenedores-01', 'derribo-vivienda-excavadora-01', 'grua-carga-gondola-10', 'carga-banera-excavadora-02', 'residuos-nave-camion-02', 'derribo-vivienda-escombros-02', 'descarga-basculante-04'];
  const mq = marqueeImgs.map(n => `<div class="marquee__item">${img(n, { srcset: false })}</div>`).join('');

  const body = `
<section class="hero" aria-labelledby="hero-title">
  <div class="container">
    <div>
      <span class="eyebrow hero__fade" style="--d:.1s">Derribos · Excavaciones · Transportes</span>
      <h1 id="hero-title">${words('Derribamos, excavamos y transportamos con seguridad.', [3, 5])}</h1>
      <p class="lead hero__fade">Empresa de demoliciones con base en Toledo. Derribos, movimiento de tierras, transporte, gestión de residuos y vaciados, con presupuesto claro y sin compromiso.</p>
      <div class="btn-row hero__fade" style="--d:1.25s">
        <a class="btn btn--wa" href="${wa('Hola, me gustaría pedir presupuesto.')}" target="_blank" rel="noopener">${waIcon} Pide presupuesto</a>
        <a class="btn btn--ghost" href="#servicios">Ver servicios ${icon('arrow')}</a>
      </div>
      <p class="hero__note hero__fade" style="--d:1.4s">${icon('lock')} Sin formularios: hablas directamente con nosotros por WhatsApp, teléfono o email.</p>
    </div>
    <div class="hero__visual hero__fade" style="--d:.3s">
    <div class="ring-stage" aria-hidden="true" data-pause-offscreen>
      <div class="ring">
        ${ring}
      </div>
    </div>
    <button class="motion-btn" type="button" data-motion-toggle aria-pressed="false">${icon('pause')}<span>Pausar animación</span></button>
    </div>
  </div>
</section>

<section class="perks" aria-label="Por qué ALBOR">
  <div class="container">
    <div class="perk">${`<div class="perk__icon">${icon('shield')}</div>`}<div><strong>Seguridad</strong><span>garantizada</span></div></div>
    <div class="perk"><div class="perk__icon">${icon('clock')}</div><div><strong>Puntualidad</strong><span>y compromiso</span></div></div>
    <div class="perk"><div class="perk__icon">${icon('doc')}</div><div><strong>Presupuesto</strong><span>sin compromiso</span></div></div>
    <div class="perk"><div class="perk__icon">${icon('route')}</div><div><strong>Base en Toledo</strong><span>en toda España, según encargo</span></div></div>
  </div>
</section>

<section class="section" id="servicios">
  <div class="container">
    <div class="section-head reveal">
      <span class="eyebrow">Servicios</span>
      <h2>Todo lo que tu obra necesita, de principio a fin</h2>
      <p class="lead">Un solo equipo para derribar, excavar, transportar, retirar residuos y dejar el espacio listo.</p>
    </div>
    <div class="services">
      ${SERVICES.map((s, i) => `<a class="svc reveal${s.star ? ' svc--star' : ''}" style="--d:${(i % 3) * 0.08}s" href="${s.slug}.html">
        ${img(s.card, { sizes: s.star ? '(max-width:760px) 92vw, 66vw' : '(max-width:760px) 92vw, 33vw', alt: '' })}
        ${s.star ? '<span class="svc__tag">Servicio principal</span>' : ''}
        <h3>${s.title}</h3>
        <p>${s.short}</p>
        <span class="svc__more">Ver servicio ${icon('arrow')}</span>
      </a>`).join('\n      ')}
    </div>
  </div>
</section>

<section class="section section--grey">
  <div class="container split">
    <div class="media-stack reveal">
      <div class="media-stack__main">${img('derribo-vivienda-casco-urbano-03', { sizes: '(max-width:760px) 92vw, 50vw' })}</div>
      <div class="media-stack__float"><video data-src="assets/video/derribos-demoliciones/derribo-vivienda-excavadora-01.mp4#t=0.1" muted loop playsinline preload="none" aria-label="Vídeo de un derribo de vivienda"></video></div>
    </div>
    <div class="reveal" style="--d:.1s">
      <span class="eyebrow">Especialistas en derribos</span>
      <h2>Derribos controlados, de la vivienda a la nave industrial</h2>
      <p class="lead">${star.lead}</p>
      <ul class="checklist checklist--cols">${star.includes.slice(0, 6).map(t => `<li>${icon('check')}<span>${t}</span></li>`).join('')}</ul>
      <a class="btn btn--primary" href="${star.slug}.html">Ver derribos y demoliciones ${icon('arrow')}</a>
    </div>
  </div>
</section>

${stepsBlock(false)}

<section class="section">
  <div class="container">
    <div class="section-head section-head--center reveal">
      <span class="eyebrow">Trabajos reales</span>
      <h2>Nuestro trabajo, en imágenes</h2>
      <p class="lead" style="margin-inline:auto">Fotografías de obras realizadas por nuestro equipo.</p>
    </div>
  </div>
  <div class="marquee reveal" data-pause-offscreen><div class="marquee__track">${mq}${mq.replace(/alt="[^"]*"/g, 'alt=""')}</div></div>
  <div class="container" style="text-align:center;margin-top:2.5rem"><a class="btn btn--ghost" href="trabajos.html">Ver todos los trabajos ${icon('arrow')}</a></div>
</section>

${coverageBlock()}
${ctaBlock()}`;
  return layout({
    file: 'index.html', title: 'ALBOR 2026 · Derribos, demoliciones y transportes en Toledo',
    desc: 'Derribos y demoliciones, excavaciones, transportes, gestión de residuos y vaciados. Base en Toledo, obras en toda España según encargo. Presupuesto sin compromiso.',
    body, intro: introOverlay(), bodyClass: 'home',
  });
}

/* ------------------------------------------------------------------ */
/* Páginas de servicio                                                 */
/* ------------------------------------------------------------------ */
function servicePage(s) {
  const others = SERVICES.filter(o => o !== s);
  const body = `
<section class="page-hero">
  ${img(s.hero, { cls: 'page-hero__bg', eager: true, alt: '', sizes: '(max-width:760px) 380px, 100vw' })}
  <div class="container">
    <div class="breadcrumb"><a href="index.html">Inicio</a> / ${s.title}</div>
    <span class="eyebrow">${s.claim}</span>
    <h1>${s.title}</h1>
    <p class="lead">${s.lead}</p>
    <div class="btn-row" style="margin-top:2rem">
      <a class="btn btn--wa" href="${wa(s.msg)}" target="_blank" rel="noopener">${waIcon} Pedir presupuesto</a>
      <a class="btn btn--outline-light" href="tel:${CO.tel}">${icon('phone')} ${CO.phone}</a>
    </div>
  </div>
</section>
${s.pending ? `<div class="container" style="margin-top:2rem"><p class="dev-note"><strong>Nota de la demo:</strong> este servicio aparece en los carteles, pero en la reunión no se confirmó. Hay que verificarlo con el cliente antes de publicarlo.</p></div>` : ''}
<section class="section">
  <div class="container split">
    <div class="reveal">
      <span class="eyebrow">${s.nav}</span>
      <h2>Qué incluye</h2>
      <ul class="checklist">${s.includes.map(t => `<li>${icon('check')}<span>${t}</span></li>`).join('')}</ul>
      <a class="btn btn--primary" href="contacto.html?servicio=${encodeURIComponent(s.title)}">Preparar mi consulta ${icon('arrow')}</a>
    </div>
    <div class="media-stack reveal" style="--d:.1s">
      <div class="media-stack__main">${img(s.gallery[0])}</div>
      ${s.gallery[1] ? `<div class="media-stack__float">${img(s.gallery[1], { sizes: '240px' })}</div>` : ''}
    </div>
  </div>
</section>
${s.videos.length ? `<section class="section section--grey">
  <div class="container">
    <div class="section-head reveal"><span class="eyebrow">En obra</span><h2>Así trabajamos</h2></div>
    <div class="reels">${s.videos.map(v => video(...v)).join('')}</div>
  </div>
</section>` : ''}
<section class="section">
  <div class="container">
    <div class="section-head reveal"><span class="eyebrow">Galería</span><h2>Trabajos de ${s.nav.toLowerCase()}</h2></div>
    <div class="gallery gallery--static">${s.gallery.map(n => `<figure class="gallery__item reveal">${img(n, { sizes: '(max-width:760px) 92vw, 33vw' })}<figcaption class="gallery__cap">${IMG[n].alt}</figcaption></figure>`).join('')}</div>
    <p style="margin-top:1.5rem"><a href="trabajos.html">Ver la galería completa →</a></p>
  </div>
</section>
${stepsBlock(true)}
<section class="section">
  <div class="container">
    <div class="section-head reveal"><span class="eyebrow">Otros servicios</span><h2>También podemos ayudarte con</h2></div>
    <div class="services">${others.slice(0, 3).map(o => `<a class="svc reveal" href="${o.slug}.html">${img(o.card, { alt: '', sizes: '(max-width:760px) 92vw, 33vw' })}<h3>${o.title}</h3><p>${o.short}</p><span class="svc__more">Ver servicio ${icon('arrow')}</span></a>`).join('')}</div>
  </div>
</section>
${ctaBlock(s.msg, s.mail || CO.mail)}`;
  return layout({ file: s.slug + '.html', title: `${s.title} en Toledo · ALBOR 2026`, desc: `${s.short} Base en Toledo, obras en toda España según encargo.`, body });
}

/* ------------------------------------------------------------------ */
/* Trabajos                                                            */
/* ------------------------------------------------------------------ */
function trabajos() {
  const CATS = [['derribos-demoliciones', 'Derribos'], ['excavaciones-movimiento-tierras', 'Excavaciones'], ['transportes', 'Transportes'], ['gestion-residuos', 'Residuos'], ['vaciados-limpiezas', 'Vaciados y limpiezas']];
  const items = CATS.flatMap(([c]) => media.img[c].map(m => m.file.replace('.webp', '')).filter(n => !EXCLUDE.has(n)));
  const reels = [['derribos-demoliciones', 'derribo-vivienda-excavadora-01.mp4', 'Derribo de vivienda'], ['derribos-demoliciones', 'demolicion-cizalla-03.mp4', 'Demolición con cizalla'], ['transportes', 'descarga-basculante-02.mp4', 'Descarga con basculante'], ['gestion-residuos', 'residuos-mixtos-excavadora-02.mp4', 'Gestión de residuos']];
  const body = `
<section class="page-hero page-hero--plain">
  <div class="container">
    <div class="breadcrumb"><a href="index.html">Inicio</a> / Trabajos</div>
    <span class="eyebrow">Galería</span>
    <h1>Trabajos realizados</h1>
    <p class="lead">Fotos y vídeos de obras reales de nuestro equipo. Las imágenes de clientes solo se publican con autorización.</p>
  </div>
</section>
<section class="section">
  <div class="container">
    <div class="filters" role="group" aria-label="Filtrar por servicio">
      <button class="filter" type="button" data-filter="all" aria-pressed="true">Todos</button>
      ${CATS.map(([c, l]) => `<button class="filter" type="button" data-filter="${c}" aria-pressed="false">${l}</button>`).join('\n      ')}
    </div>
    <h2 class="sr-only">Galería de trabajos</h2>
    <div class="gallery gallery--filter">
      ${items.map(n => `<button class="gallery__item" type="button" data-cat="${IMG[n].cat}" data-full="${IMG[n].full}">${img(n, { sizes: '(max-width:760px) 92vw, 33vw' })}<span class="gallery__cap">${IMG[n].alt}</span></button>`).join('\n      ')}
    </div>
  </div>
</section>
<section class="section section--grey">
  <div class="container">
    <div class="section-head reveal"><span class="eyebrow">Vídeos</span><h2>En obra</h2></div>
    <div class="reels">${reels.map(v => video(...v)).join('')}</div>
  </div>
</section>
<div class="lightbox" id="lightbox" role="dialog" aria-modal="true" aria-label="Visor de imágenes" hidden>
  <button class="lightbox__btn lightbox__close" type="button" aria-label="Cerrar">${icon('close')}</button>
  <button class="lightbox__btn lightbox__prev" type="button" aria-label="Anterior">${icon('left')}</button>
  <figure style="margin:0"><img src="" alt=""><figcaption class="lightbox__cap"></figcaption></figure>
  <button class="lightbox__btn lightbox__next" type="button" aria-label="Siguiente">${icon('right')}</button>
</div>
${ctaBlock()}`;
  return layout({ file: 'trabajos.html', title: 'Trabajos realizados · ALBOR 2026', desc: 'Galería de derribos, excavaciones, transportes, gestión de residuos y vaciados realizados por ALBOR 2026.', body });
}

/* ------------------------------------------------------------------ */
/* Contacto                                                            */
/* ------------------------------------------------------------------ */
function contacto() {
  const mapsQ = encodeURIComponent(`${CO.street}, ${CO.cp} ${CO.city}, ${CO.province}`);
  const body = `
<section class="page-hero page-hero--plain">
  <div class="container">
    <div class="breadcrumb"><a href="index.html">Inicio</a> / Contacto</div>
    <span class="eyebrow">Contacto</span>
    <h1>Cuéntanos tu obra</h1>
    <p class="lead">Habla directamente con nosotros. No usamos formularios que guarden tus datos: tú eliges el canal desde tu propio dispositivo.</p>
  </div>
</section>
<section class="section">
  <div class="container contact-grid">
    <div>
      <div class="contact-cards">
        <a class="contact-card" href="${wa('Hola, me gustaría pedir presupuesto.')}" target="_blank" rel="noopener"><span class="contact-card__icon contact-card__icon--wa">${waIcon}</span><span><strong>WhatsApp</strong><span>${CO.phone} · respuesta directa</span></span></a>
        <a class="contact-card" href="tel:${CO.tel}"><span class="contact-card__icon">${icon('phone')}</span><span><strong>Teléfono</strong><span>${CO.phone} · ${CO.contact}</span></span></a>
        <a class="contact-card" href="${mailto(CO.mail, 'Solicitud de presupuesto')}"><span class="contact-card__icon">${icon('mail')}</span><span><strong>Servicios</strong><span>${CO.mail}</span></span></a>
        <a class="contact-card" href="${mailto(CO.mailT, 'Consulta de transporte')}"><span class="contact-card__icon">${icon('truck')}</span><span><strong>Transportes</strong><span>${CO.mailT}</span></span></a>
        <a class="contact-card" href="https://www.google.com/maps/search/?api=1&query=${mapsQ}" target="_blank" rel="noopener"><span class="contact-card__icon">${icon('pin')}</span><span><strong>Sede</strong><span>${CO.street}, ${CO.cp} ${CO.city} (${CO.province}) · Abrir en Google Maps</span></span></a>
      </div>
      <h2 style="margin-top:3rem;font-size:2rem">Cobertura</h2>
      <p>${COVER_TEXT}</p>
    </div>
    <form class="assistant" id="assistant" method="dialog" novalidate>
      <span class="eyebrow">Asistente de consulta</span>
      <h2>Prepara tu mensaje en 1 minuto</h2>
      <p>Rellena lo que sepas y elige cómo enviarlo. El mensaje se monta en tu navegador y se abre en WhatsApp o en tu correo; <strong>esta web no recibe ni guarda nada</strong>.</p>
      <div class="field"><label for="f-servicio">Servicio</label>
        <select id="f-servicio" name="servicio">${SERVICES.map(s => `<option>${s.title}</option>`).join('')}<option>Otro / varios servicios</option></select></div>
      <div class="field-row">
        <div class="field"><label for="f-municipio">Localidad de la obra</label><input id="f-municipio" name="municipio" placeholder="Ej.: Toledo"></div>
        <div class="field"><label for="f-inmueble">Tipo de inmueble o terreno</label>
          <select id="f-inmueble" name="inmueble"><option value="">— Elegir —</option><option>Vivienda</option><option>Edificio entre medianeras</option><option>Nave industrial</option><option>Local comercial</option><option>Parcela / solar</option><option>Otro</option></select></div>
      </div>
      <div class="field-row">
        <div class="field"><label for="f-superficie">Superficie o volumen aprox.</label><input id="f-superficie" name="superficie" placeholder="Ej.: 120 m², 2 plantas"></div>
        <div class="field"><label for="f-fecha">Fecha prevista</label><input id="f-fecha" name="fecha" placeholder="Ej.: febrero, lo antes posible"></div>
      </div>
      <div class="field"><label for="f-detalle">Detalles</label><textarea id="f-detalle" name="detalle" rows="4" placeholder="Accesos, qué se conserva, si hay amianto, etc. Las fotos puedes enviarlas después por WhatsApp."></textarea></div>
      <p class="privacy-note">${icon('lock')}<span>No pidas ni envíes datos bancarios o DNI por aquí. Al pulsar, se abre una aplicación externa (WhatsApp o tu correo), que aplica sus propias condiciones. Más información en la <a href="privacidad.html">política de privacidad</a>.</span></p>
      <div class="btn-row">
        <button class="btn btn--wa" type="button" data-via="wa">${waIcon} Abrir en WhatsApp</button>
        <button class="btn btn--ghost" type="button" data-via="mail">${icon('mail')} Abrir en mi email</button>
      </div>
    </form>
  </div>
</section>`;
  return layout({ file: 'contacto.html', title: 'Contacto y presupuesto · ALBOR 2026', desc: 'Pide presupuesto sin compromiso por WhatsApp, teléfono o email. ALBOR 2026, Mocejón (Toledo).', body });
}

/* ------------------------------------------------------------------ */
/* Legales                                                             */
/* ------------------------------------------------------------------ */
const pend = (t) => `<span class="pending">[pendiente: ${t}]</span>`;
function legal(file, title, html) {
  const body = `<section class="page-hero page-hero--plain"><div class="container"><div class="breadcrumb"><a href="index.html">Inicio</a> / ${title}</div><h1>${title}</h1></div></section>
<section class="section"><div class="container prose">
<p class="dev-note"><strong>Borrador para la demo.</strong> Hay que revisarlo con una asesoría antes de publicar la web definitiva.</p>
${html}
</div></section>`;
  return layout({ file, title: `${title} · ALBOR 2026`, desc: `${title} de ${CO.legal}`, body });
}
const avisoLegal = () => legal('aviso-legal.html', 'Aviso legal', `
<h2>Titular de la web</h2>
<table>
<tr><th>Denominación social</th><td>${CO.legal}</td></tr>
<tr><th>NIF</th><td>${CO.nif}</td></tr>
<tr><th>Domicilio social</th><td>${CO.street}, ${CO.cp} ${CO.city} (${CO.province})</td></tr>
<tr><th>Datos registrales</th><td>Inscrita en el ${CO.registry}, ${pend('tomo y folio')}</td></tr>
<tr><th>Contacto</th><td><a href="mailto:${CO.mail}">${CO.mail}</a> · <a href="tel:${CO.tel}">${CO.phone}</a></td></tr>
</table>
<h2>Objeto</h2>
<p>Esta web informa sobre los servicios de derribos y demoliciones, excavaciones, transportes, gestión de residuos, vaciados y limpiezas de ALBOR 2026, marca comercial de ${CO.legal}</p>
<h2>Consultas y presupuestos</h2>
<p>Contactar por WhatsApp, teléfono o email no supone contratar ningún servicio ni reservar medios. Cada trabajo se confirma con un presupuesto por escrito, tras valorar la obra.</p>
<h2>Imágenes</h2>
<p>Las fotografías y vídeos muestran trabajos reales del equipo. Las imágenes de obras de clientes solo se publican con su autorización.</p>
<h2>Propiedad intelectual</h2>
<p>Los textos, imágenes, logotipos y diseño de esta web pertenecen a ${CO.legal} o se usan con permiso. No se permite reproducirlos sin autorización.</p>
<h2>Enlaces externos</h2>
<p>Los botones de WhatsApp, correo y Google Maps abren servicios de terceros, que aplican sus propias condiciones.</p>
<h2>Legislación aplicable</h2>
<p>Se aplica la legislación española, en particular la Ley 34/2002 de Servicios de la Sociedad de la Información (LSSI-CE).</p>`);

const privacidad = () => legal('privacidad.html', 'Política de privacidad', `
<h2>Responsable</h2>
<p>${CO.legal} · NIF ${CO.nif} · ${CO.street}, ${CO.cp} ${CO.city} (${CO.province}) · <a href="mailto:${CO.mail}">${CO.mail}</a></p>
<h2>Esta web no recoge datos</h2>
<p>La web no tiene formularios que envíen datos a un servidor ni bases de datos de clientes. El asistente de consulta funciona solo en tu navegador: al pulsar el botón, abre WhatsApp o tu programa de correo con el mensaje preparado, y eres tú quien decide enviarlo.</p>
<h2>Cuando nos escribes o llamas</h2>
<table>
<tr><th>Finalidad</th><td>Atender tu consulta y preparar un presupuesto.</td></tr>
<tr><th>Base jurídica</th><td>Aplicación de medidas precontractuales a petición tuya (art. 6.1.b RGPD).</td></tr>
<tr><th>Datos</th><td>Los que tú nos facilites: nombre, teléfono, email, localidad y descripción de la obra.</td></tr>
<tr><th>Conservación</th><td>Las consultas que no terminan en encargo se eliminan pasado un tiempo razonable ${pend('plazo a definir con el cliente')}. Si hay contrato, se conservan los plazos que marca la ley.</td></tr>
<tr><th>Destinatarios</th><td>No se ceden datos a terceros, salvo obligación legal. WhatsApp (Meta) y el proveedor de correo tratan los mensajes según sus propias políticas.</td></tr>
</table>
<h2>Tus derechos</h2>
<p>Puedes ejercer los derechos de acceso, rectificación, supresión, oposición, limitación y portabilidad escribiendo a <a href="mailto:${CO.mail}">${CO.mail}</a>. Si crees que no hemos atendido bien tu solicitud, puedes reclamar ante la Agencia Española de Protección de Datos (<a href="https://www.aepd.es" target="_blank" rel="noopener">www.aepd.es</a>).</p>`);

const cookies = () => legal('cookies.html', 'Política de cookies', `
<h2>Qué usamos hoy</h2>
<table>
<tr><th>Nombre</th><th>Tipo</th><th>Finalidad</th><th>Duración</th></tr>
<tr><td>albor-consent-v1</td><td>Almacenamiento local (técnico)</td><td>Recordar tu elección sobre cookies</td><td>Hasta que lo borres</td></tr>
<tr><td>albor-intro</td><td>Almacenamiento de sesión (técnico)</td><td>No repetir la animación inicial en la misma visita</td><td>Hasta cerrar el navegador</td></tr>
</table>
<p>No usamos cookies de analítica ni de publicidad. Las tipografías se cargan desde Google Fonts ${pend('alojarlas en el propio servidor antes de publicar, para no enviar la IP a Google')}.</p>
<h2>Si activamos medición o publicidad</h2>
<p>Si en el futuro usamos Google Analytics o Google Ads, estas herramientas solo se cargarán si las aceptas en el banner, y esta política se actualizará antes de activarlas.</p>
<h2>Cambiar tu elección</h2>
<p><button class="btn btn--ghost" type="button" data-open-cookies>Configurar cookies</button></p>`);

/* ------------------------------------------------------------------ */
/* Guía de estilo (referencia interna)                                 */
/* ------------------------------------------------------------------ */
function guia() {
  const sw = [['Azul ALBOR', '#002050', 'Logo, titulares, botón principal'], ['Marino profundo', '#0A1730', 'Franjas, pie, secciones oscuras'], ['Verde oliva', '#7E9A34', 'Acentos, iconos, detalles'], ['Verde texto', '#55701F', 'Texto pequeño en verde (AA)'], ['Verde claro', '#BFD08A', 'Texto en verde sobre marino'], ['Gris logo', '#7A7A7A', '"2026", líneas'], ['Gris fondo', '#F3F4F7', 'Fondos de sección'], ['WhatsApp', '#1FA855', 'Solo botones de WhatsApp']];
  const body = `<section class="page-hero page-hero--plain"><div class="container"><div class="breadcrumb"><a href="index.html">Inicio</a> / Guía de estilo</div><span class="eyebrow">Referencia interna</span><h1>Guía de estilo</h1><p class="lead">Qué estilo y qué contenido tiene la web, según la documentación del proyecto. Página interna de la demo; no se publica en la web definitiva.</p></div></section>
<section class="section"><div class="container">
  <div class="section-head"><span class="eyebrow">Marca</span><h2>Logotipo</h2></div>
  <div class="split" style="align-items:stretch">
    <div style="background:#fff;border:1px solid var(--grey-200);border-radius:var(--radius);padding:2rem;display:grid;place-items:center"><img src="assets/logo/logo-albor-transparente.webp" width="577" height="463" alt="Logo sobre fondo claro" style="max-width:280px"></div>
    <div style="background:var(--navy-deep);border-radius:var(--radius);padding:2rem;display:grid;place-items:center"><img src="assets/logo/logo-albor-blanco.webp" width="577" height="463" alt="Logo sobre fondo oscuro" style="max-width:280px"></div>
  </div>
  <p class="dev-note" style="margin-top:1rem">El logo es un JPEG de 680 px. Para producción hay que pedir el vectorial (SVG, AI o PDF).</p>

  <div class="section-head" style="margin-top:4rem"><span class="eyebrow">Color</span><h2>Paleta</h2></div>
  <div class="swatches">${sw.map(([n, h, u]) => `<div class="swatch"><div class="swatch__color" style="background:${h}"></div><div class="swatch__info"><strong>${n}</strong>${h}<br><span style="color:var(--text-soft)">${u}</span></div></div>`).join('')}</div>

  <div class="section-head" style="margin-top:4rem"><span class="eyebrow">Tipografía</span><h2>Barlow Condensed + Barlow</h2></div>
  <h1 style="color:var(--navy)">Titular H1</h1><h2>Titular H2 de sección</h2><h3>Titular H3 de tarjeta</h3>
  <p class="lead">Texto destacado (lead): frases cortas y directas, de tú, sin presión comercial.</p>
  <p>Texto normal en Barlow. Los titulares van en mayúsculas y condensados, como en los carteles de la empresa.</p>

  <div class="section-head" style="margin-top:4rem"><span class="eyebrow">Componentes</span><h2>Botones</h2></div>
  <div class="btn-row"><a class="btn btn--primary" href="#">Principal</a><a class="btn btn--wa" href="#">${waIcon} WhatsApp</a><a class="btn btn--ghost" href="#">Secundario</a></div>

  <div class="section-head" style="margin-top:4rem"><span class="eyebrow">Contenido</span><h2>Reglas de la documentación</h2></div>
  <ul class="checklist">
    <li>${icon('check')}<span><strong>Derribos y demoliciones es el servicio estrella:</strong> primero en el menú, ocupa el hero, tiene la tarjeta grande y más fotos en carruseles.</span></li>
    <li>${icon('check')}<span><strong>Sin formularios que guarden datos (RGPD):</strong> solo WhatsApp, teléfono y email desde el dispositivo del cliente.</span></li>
    <li>${icon('check')}<span><strong>Una página por servicio:</strong> nada de scroll infinito. Mejor para el SEO y para crecer.</span></li>
    <li>${icon('check')}<span><strong>Cobertura:</strong> "Con base en Toledo, trabajamos en toda España según el encargo". Nunca "cobertura nacional garantizada".</span></li>
    <li>${icon('check')}<span><strong>Sin cifras inventadas:</strong> no hay años de experiencia, número de obras ni testimonios hasta tener datos reales.</span></li>
    <li>${icon('check')}<span><strong>No se vende maquinaria</strong> ni stock: solo servicios.</span></li>
    <li>${icon('check')}<span><strong>Solo fotos reales.</strong> Las de los carteles (IA o banco de imágenes) y las que llevan rótulos de terceros no se publican.</span></li>
  </ul>
  <h3 style="margin-top:2rem">Carteles de referencia (material de redes, no se usan en la web)</h3>
  <div class="gallery">${media.img['carteles-promocionales'].map(m => `<figure class="gallery__item"><img src="assets/img/carteles-promocionales/thumbs/${m.file.replace('.webp', '-640.webp')}" width="${m.tw}" height="${m.th}" alt="Cartel ${m.file.replace('.webp', '').replace(/-/g, ' ')}" loading="lazy"></figure>`).join('')}</div>
</div></section>`;
  return layout({ file: 'guia-estilo.html', title: 'Guía de estilo · ALBOR 2026 (demo)', desc: 'Guía de estilo interna de la demo de ALBOR 2026.', body });
}

/* ------------------------------------------------------------------ */
/* 404, manifest, robots                                               */
/* ------------------------------------------------------------------ */
const notFound = () => layout({ file: '404.html', title: 'Página no encontrada · ALBOR 2026', desc: 'Página no encontrada.', body: `<section class="page-hero page-hero--plain"><div class="container"><span class="eyebrow">Error 404</span><h1>Esta página ya no está en pie</h1><p class="lead">Puede que el enlace sea antiguo. Vuelve al inicio o escríbenos.</p><div class="btn-row" style="margin-top:2rem"><a class="btn btn--light" href="index.html">Ir al inicio</a><a class="btn btn--wa" href="${wa('Hola, ')}" target="_blank" rel="noopener">${waIcon} WhatsApp</a></div></div></section>` });

/* ------------------------------------------------------------------ */
/* Escritura                                                           */
/* ------------------------------------------------------------------ */
const out = {
  'index.html': home(),
  ...Object.fromEntries(SERVICES.map(s => [s.slug + '.html', servicePage(s)])),
  'trabajos.html': trabajos(),
  'contacto.html': contacto(),
  'aviso-legal.html': avisoLegal(),
  'privacidad.html': privacidad(),
  'cookies.html': cookies(),
  'guia-estilo.html': guia(),
  '404.html': notFound(),
  'site.webmanifest': JSON.stringify({ name: 'ALBOR 2026', short_name: 'ALBOR', start_url: 'index.html', display: 'standalone', background_color: '#0a1730', theme_color: '#002050', icons: [{ src: 'assets/logo/favicon-192.png', sizes: '192x192', type: 'image/png' }, { src: 'assets/logo/favicon-512.png', sizes: '512x512', type: 'image/png' }] }, null, 2),
  'robots.txt': DEMO ? 'User-agent: *\nDisallow: /\n' : 'User-agent: *\nAllow: /\n',
};
for (const [f, c] of Object.entries(out)) writeFileSync(join(WEB, f), c);

// Comprobación: toda ruta local referenciada existe
const missing = new Set();
for (const [f, c] of Object.entries(out)) for (const m of c.matchAll(/(?:src|href|data-src|data-full|srcset)="([^"]+)"/g)) {
  for (let p of m[1].split(',').map(x => x.trim().split(' ')[0])) {
    p = p.split('#')[0].split('?')[0];
    if (!p || /^(https?:|mailto:|tel:|data:)/.test(p) || p.startsWith('#')) continue;
    try { statSync(join(WEB, decodeURIComponent(p))); } catch { missing.add(`${f} → ${p}`); }
  }
}
console.log(`Generadas ${Object.keys(out).length} páginas/archivos en web/`);
console.log(missing.size ? 'FALTAN:\n' + [...missing].join('\n') : 'Todas las rutas locales existen.');
