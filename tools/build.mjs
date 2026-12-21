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
  building: '<path d="M4 21V4l8-2v19M12 8h8v13M7 7h2M7 11h2M7 15h2M15 12h2M15 16h2M2 21h20"/>',
  home: '<path d="M3 11 12 4l9 7v10H3z"/><path d="M9 21v-6h6v6"/>',
  factory: '<path d="M3 21V10l6 4v-4l6 4V5h5v16z"/><path d="M7 18h2M12 18h2M17 18h1"/>',
  layers: '<path d="m12 3 9 5-9 5-9-5z"/><path d="m3 13 9 5 9-5"/>',
  crane: '<path d="M7 21V3h2l11 4H9M4 21h8M17 7v5"/><rect x="15" y="12" width="4" height="3" rx=".5"/>',
  terrain: '<path d="M2 19h20M3 15l5-6 4 4 3-3 6 5"/>',
  moon: '<path d="M20 14.5A8 8 0 0 1 9.5 4a8 8 0 1 0 10.5 10.5z"/>',
  sun: '<circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4"/>',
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

/* Contenido ampliado de cada página de servicio.
   - about: título y párrafos de "Qué hacemos"; aboutImg: foto que los acompaña.
   - forWho: casos habituales. features: [icono, título, descripción].
   - process: pasos propios del servicio. faq: [pregunta, respuesta].
   - photos: galería ordenada; la primera es la destacada.
   Reglas: sin cifras, años ni certificaciones inventadas (CONTRIBUTING.md, apartado 6). */
const COVER_FAQ = ['¿Trabajáis fuera de Toledo?', 'Sí. Con base en Toledo, trabajamos en toda España. Cada encargo se estudia según su ubicación y sus características: cuéntanos dónde es la obra y te confirmamos la viabilidad sin compromiso.'];
const CONTENT = {
  'derribos-demoliciones': {
    aboutTitle: 'Derribos planificados, de principio a fin',
    about: [
      'Un derribo bien hecho empieza antes de que entre la máquina. Estudiamos el inmueble, las medianeras, los accesos y el entorno para decidir el método más adecuado: demolición mecánica con excavadora, cizalla o martillo, desmontaje selectivo o una combinación de ambos.',
      'Durante la obra protegemos las construcciones colindantes y la vía pública, controlamos el polvo y separamos los materiales a medida que salen. Al terminar, llevamos el escombro a planta autorizada y te entregamos el solar limpio, listo para construir, vender o vallar.',
    ],
    aboutImg: 'derribo-vivienda-casco-urbano-03',
    forWho: ['Particulares y herencias', 'Comunidades de propietarios', 'Promotoras y constructoras', 'Empresas e industria', 'Administraciones'],
    features: [
      ['building', 'Viviendas y edificios', 'Derribo total o parcial de casas, edificios y construcciones antiguas o en mal estado.'],
      ['home', 'Entre medianeras', 'Demolición en casco urbano, protegiendo las viviendas colindantes y la vía pública.'],
      ['factory', 'Naves industriales', 'Desmontaje de cubiertas, estructuras metálicas y cerramientos de naves y almacenes.'],
      ['layers', 'Derribo selectivo', 'Separación de madera, metal, escombro limpio y otros materiales para gestionarlos correctamente.'],
      ['truck', 'Carga y transporte', 'Retirada del escombro con camiones bañera y basculante, sin intermediarios.'],
      ['check', 'Solar limpio', 'Entrega de la parcela despejada y lista para la siguiente fase del proyecto.'],
    ],
    process: [
      ['Visita y valoración', 'Estudiamos el inmueble, los accesos, las medianeras y el entorno.'],
      ['Presupuesto y plan', 'Te enviamos por escrito el método de derribo, los plazos previstos y la gestión de residuos.'],
      ['Preparación', 'Comprobamos que los suministros estén dados de baja, protegemos los colindantes y señalizamos la zona.'],
      ['Derribo controlado', 'Demolición por fases, con maquinaria específica y control del polvo.'],
      ['Retirada y entrega', 'Llevamos el escombro a planta autorizada y dejamos el solar limpio.'],
    ],
    faq: [
      ['¿Necesito licencia para derribar?', 'Por lo general, sí: el derribo requiere licencia o comunicación previa al ayuntamiento y, según el caso, un proyecto técnico. Cada municipio tiene sus requisitos; te orientamos sobre lo que suele pedirse y nos coordinamos con tu técnico o arquitecto.'],
      ['¿Qué pasa con las viviendas colindantes?', 'En los derribos entre medianeras trabajamos por fases y de forma controlada para no dañar las construcciones vecinas, y protegemos la vía pública mientras dura la obra.'],
      ['¿Os encargáis de los escombros?', 'Sí. Cargamos y transportamos los residuos a planta o vertedero autorizado. Puedes ver el detalle en <a href="gestion-residuos.html">Gestión de residuos</a>.'],
      ['¿Cuánto cuesta un derribo?', 'Depende del tamaño, el tipo de estructura, los accesos y el volumen de residuos. Envíanos fotos y la ubicación por WhatsApp y te damos una valoración sin compromiso.'],
      COVER_FAQ,
    ],
    photos: ['demolicion-nave-industrial-06', 'derribo-entre-medianeras-carga-04', 'derribo-vivienda-escombros-02', 'derribo-vivienda-excavadora-01', 'solar-tras-derribo-05'],
  },
  excavaciones: {
    aboutTitle: 'El terreno, preparado para tu proyecto',
    about: [
      'Excavamos sótanos y cimentaciones, vaciamos solares, abrimos zanjas y explanamos parcelas. Elegimos la maquinaria según el acceso, el espacio de maniobra y el tipo de suelo.',
      'Coordinamos la excavación con el transporte: mientras la máquina trabaja, los camiones retiran las tierras sobrantes. Así la obra avanza sin esperas y sin acumular material en la parcela.',
    ],
    aboutImg: 'excavacion-cimentacion-parcela-06',
    forWho: ['Obra nueva y ampliaciones', 'Promotoras y constructoras', 'Parcelas y fincas', 'Naves y polígonos', 'Caminos y accesos'],
    features: [
      ['digger', 'Vaciado de solares', 'Excavación de sótanos y garajes hasta la cota que marque el proyecto.'],
      ['layers', 'Cimentaciones', 'Zapatas, zanjas corridas y pozos para la estructura.'],
      ['route', 'Zanjas y canalizaciones', 'Apertura de zanjas para saneamiento, agua, electricidad o telecomunicaciones.'],
      ['terrain', 'Explanación y nivelación', 'Preparación de parcelas, plataformas y accesos a la cota necesaria.'],
      ['leaf', 'Desbroce previo', 'Retirada de la vegetación y de la capa superficial antes de excavar.'],
      ['truck', 'Transporte de tierras', 'Retirada de las tierras sobrantes y traslado de áridos a la obra.'],
    ],
    process: [
      ['Estudio del terreno', 'Revisamos el acceso, la superficie, la profundidad y los planos, si los hay.'],
      ['Presupuesto', 'Te enviamos por escrito el alcance, la maquinaria prevista y el plan de retirada de tierras.'],
      ['Replanteo', 'Marcamos la zona de trabajo y las cotas junto a tu técnico o encargado.'],
      ['Excavación y carga', 'Excavamos y cargamos directamente en camión para no acumular tierras.'],
      ['Entrega', 'Dejamos el terreno refinado y listo para la siguiente fase.'],
    ],
    faq: [
      ['¿Podéis trabajar en parcelas con acceso complicado?', 'Elegimos la maquinaria según el ancho del acceso y el espacio de maniobra. Si hay limitaciones, lo valoramos antes de presupuestar.'],
      ['¿Qué hacéis con las tierras que sobran?', 'Las cargamos y transportamos a un destino autorizado o al lugar que nos indiques. Si necesitas aportar tierras o áridos, también los transportamos.'],
      ['¿Podéis encargaros también del derribo previo?', 'Sí. Podemos hacer el derribo, la excavación, el transporte y la gestión de residuos, con un solo interlocutor para toda la obra.'],
      ['¿Qué necesitáis para darme presupuesto?', 'La ubicación, unas fotos de la parcela y, si los tienes, los planos o las medidas aproximadas. Puedes enviarlo todo por WhatsApp.'],
      COVER_FAQ,
    ],
    photos: ['excavacion-carga-camion-03', 'excavacion-carga-camion-02', 'explanada-movimiento-tierras-04', 'excavadora-explanada-01', 'carga-banera-excavadora-03'],
  },
  transportes: {
    aboutTitle: 'Movemos lo que tu obra necesita',
    about: [
      'Trabajamos con cabezas tractoras y semirremolques bañera y basculante para transportar tierras, áridos, escombros y otros materiales a granel, en la provincia de Toledo y en rutas más largas, según encargo.',
      'Para maquinaria y cargas especiales coordinamos el transporte en góndola y la carga con grúa. Planificamos la ruta, los horarios de carga y descarga y el acceso a la obra para que el material llegue cuando se necesita.',
    ],
    aboutImg: 'camion-iveco-carretera-08',
    forWho: ['Constructoras y promotoras', 'Empresas de excavación y derribo', 'Canteras y plantas de áridos', 'Industria y logística', 'Particulares con obra'],
    features: [
      ['truck', 'Bañeras y basculantes', 'Semirremolques para mover tierras, áridos y escombros a granel.'],
      ['layers', 'Áridos y tierras', 'Transporte de zahorra, arena, grava y tierras entre cantera, planta y obra.'],
      ['recycle', 'Escombros y residuos', 'Traslado de residuos de obra a planta o vertedero autorizado.'],
      ['crane', 'Góndola y grúa', 'Transporte de maquinaria pesada y de cargas especiales.'],
      ['route', 'Rutas según encargo', 'Desde Toledo a otros puntos de España, según el volumen y la planificación.'],
      ['clock', 'Coordinación con la obra', 'Ajustamos horarios y viajes al ritmo de la máquina para evitar esperas.'],
    ],
    process: [
      ['Solicitud', 'Nos indicas el material, el volumen aproximado, el origen, el destino y la fecha.'],
      ['Planificación', 'Elegimos el vehículo, la ruta y los horarios de carga y descarga.'],
      ['Presupuesto', 'Te enviamos el precio por escrito antes de empezar.'],
      ['Carga y transporte', 'Cargamos en origen con seguridad y transportamos hasta destino.'],
      ['Descarga', 'Descargamos en el punto acordado: obra, planta, vertedero o nave.'],
    ],
    faq: [
      ['¿Qué tipo de material transportáis?', 'Tierras, áridos, escombros y materiales a granel en bañera o basculante, además de maquinaria y cargas especiales en góndola.'],
      ['¿Podéis hacer varios viajes para una misma obra?', 'Sí. Se puede planificar una rotación de viajes según el ritmo de carga de la obra; lo concretamos al preparar el presupuesto.'],
      ['¿Cómo pido presupuesto de un transporte?', 'Escríbenos por WhatsApp o a transportes@albor2026.com con el material, el volumen, el origen, el destino y la fecha.'],
      COVER_FAQ,
    ],
    photos: ['grua-carga-gondola-10', 'carga-banera-excavadora-02', 'descarga-basculante-04', 'carga-banera-excavadora-03', 'camion-iveco-obra-06',
      'semirremolque-banera-07', 'camion-iveco-obra-05', 'carga-pala-nave-industrial-09'],
  },
  'gestion-residuos': {
    aboutTitle: 'Que tu obra termine limpia',
    about: [
      'Cada obra, derribo o vaciado genera residuos que hay que retirar y gestionar correctamente. Nos encargamos de cargarlos, separarlos por tipo siempre que es posible y llevarlos a planta de tratamiento o vertedero autorizado.',
      'Separar en origen facilita el reciclaje del escombro limpio, la madera o el metal y evita mezclas que complican la gestión. Al terminar, limpiamos la zona de trabajo para que puedas seguir con tu proyecto.',
    ],
    aboutImg: 'residuos-madera-palets-01',
    forWho: ['Obras y reformas', 'Derribos y demoliciones', 'Vaciados de naves y locales', 'Industria y comercio', 'Particulares'],
    features: [
      ['recycle', 'Escombro de obra', 'Retirada de hormigón, ladrillo, tejas y restos cerámicos.'],
      ['layers', 'Separación por tipos', 'Madera, metal, plástico y escombro limpio, cada uno a su destino.'],
      ['box', 'Voluminosos y enseres', 'Muebles, estanterías, palets y restos de vaciados.'],
      ['truck', 'Carga y transporte', 'Carga con maquinaria y traslado en bañera o basculante.'],
      ['shield', 'Destino autorizado', 'Entrega en planta de tratamiento o vertedero autorizado.'],
      ['check', 'Limpieza final', 'La zona de trabajo queda despejada y limpia.'],
    ],
    process: [
      ['Nos cuentas', 'Qué tipo de residuo es, cuánto hay aproximadamente y dónde está.'],
      ['Valoración', 'Con fotos o una visita estimamos el volumen y los medios de carga.'],
      ['Presupuesto', 'Te enviamos el presupuesto por escrito antes de empezar.'],
      ['Retirada', 'Cargamos, separamos y transportamos a un destino autorizado.'],
      ['Zona limpia', 'Terminamos con la limpieza de la zona de trabajo.'],
    ],
    faq: [
      ['¿Qué residuos retiráis?', 'Sobre todo residuos de construcción y demolición: escombro, tierras, madera, metal, palets y voluminosos de obras y vaciados. Si tienes otro tipo de residuo, consúltanos.'],
      ['¿A dónde van los residuos?', 'A plantas de tratamiento o vertederos autorizados, según el tipo de material.'],
      ['¿Retiráis residuos de una obra que no habéis hecho vosotros?', 'Sí. Podemos retirar los residuos de cualquier obra o vaciado, aunque el trabajo lo haya hecho otra empresa.'],
      COVER_FAQ,
    ],
    photos: ['derribo-entre-medianeras-carga-04', 'residuos-nave-camion-02', 'vaciado-local-contenedores-01', 'carga-pala-nave-industrial-09', 'derribo-vivienda-escombros-02'],
  },
  vaciados: {
    aboutTitle: 'Espacios vacíos, limpios y listos',
    about: [
      'Vaciamos naves industriales, locales comerciales, oficinas y viviendas de forma ordenada. Desmontamos estanterías y mobiliario, cargamos todo lo que hay que retirar y lo llevamos a su destino.',
      'Es un servicio pensado para cierres de negocio, cambios de inquilino, herencias, reformas o ventas de inmuebles. Te entregamos el espacio despejado y limpio, sin que tengas que coordinar a varias empresas.',
    ],
    aboutImg: 'vaciado-local-comercial-03',
    forWho: ['Cierre o traslado de negocio', 'Cambio de inquilino', 'Herencias', 'Antes de una reforma', 'Venta o alquiler del inmueble'],
    features: [
      ['factory', 'Naves industriales', 'Retirada de estanterías, maquinaria en desuso, palets y restos de actividad.'],
      ['building', 'Locales y oficinas', 'Mobiliario, mostradores, archivos y equipamiento comercial.'],
      ['home', 'Viviendas y trasteros', 'Muebles, enseres y objetos acumulados.'],
      ['hammer', 'Desmontaje', 'Desmontamos estanterías, muebles e instalaciones para cargarlos con seguridad.'],
      ['recycle', 'Gestión de residuos', 'Cada material se lleva a su destino autorizado.'],
      ['check', 'Limpieza final', 'Entregamos el espacio limpio y listo para su nuevo uso.'],
    ],
    process: [
      ['Nos cuentas', 'Tipo de espacio, superficie aproximada y qué hay que retirar. Mejor con fotos.'],
      ['Valoración', 'Estimamos el volumen, los accesos y los medios necesarios; si hace falta, lo visitamos.'],
      ['Presupuesto', 'Te enviamos el presupuesto por escrito y acordamos la fecha.'],
      ['Vaciado', 'Desmontamos, cargamos y retiramos de forma ordenada.'],
      ['Entrega', 'Limpieza final y espacio listo.'],
    ],
    faq: [
      ['¿Qué pasa con lo que no se quiere retirar?', 'Antes de empezar acordamos contigo qué se retira y qué se queda. Lo que se retira se gestiona según su tipo.'],
      ['¿Cuánto tarda un vaciado?', 'Depende del volumen, los accesos y el tipo de espacio. Te damos una previsión en el presupuesto.'],
      ['¿Tengo que estar presente?', 'No es imprescindible. Basta con acordar el acceso y lo que hay que retirar antes de empezar.'],
      COVER_FAQ,
    ],
    photos: ['vaciado-local-contenedores-01', 'vaciado-local-comercial-02', 'vivienda-vaciada-limpia-04'],
  },
  limpiezas: {
    aboutTitle: 'Viviendas, exteriores y parcelas a punto',
    about: [
      'Hacemos limpiezas integrales de viviendas y de espacios exteriores, como patios, muros y accesos, para dejarlos en condiciones de uso, venta o alquiler.',
      'También desbrozamos parcelas, solares y terrenos. Mantener la vegetación controlada mejora el aspecto de la finca, ayuda a prevenir incendios en los meses secos y evita problemas con vecinos y ayuntamientos.',
    ],
    aboutImg: 'vivienda-vaciada-limpia-04',
    forWho: ['Viviendas tras un vaciado', 'Parcelas y solares', 'Comunidades de propietarios', 'Fincas rústicas', 'Antes de vender o alquilar'],
    features: [
      ['home', 'Limpieza integral de viviendas', 'Limpieza a fondo tras un vaciado o una obra, o antes de entregar la vivienda.'],
      ['building', 'Patios, muros y exteriores', 'Limpieza de la suciedad acumulada en las zonas exteriores.'],
      ['leaf', 'Desbroce de parcelas', 'Eliminación de maleza y matorral en solares y terrenos.'],
      ['shield', 'Prevención de incendios', 'Parcelas y lindes limpios de vegetación seca.'],
      ['recycle', 'Retirada de restos', 'Carga y traslado de los restos vegetales y de los residuos.'],
      ['eye', 'Antes y después', 'Te enseñamos el resultado con fotos del estado inicial y del final.'],
    ],
    process: [
      ['Nos cuentas', 'Qué hay que limpiar o desbrozar, la superficie aproximada y la ubicación.'],
      ['Valoración', 'Con fotos o una visita estimamos el trabajo y los medios.'],
      ['Presupuesto', 'Te enviamos el presupuesto por escrito.'],
      ['Limpieza o desbroce', 'Hacemos el trabajo con los medios adecuados a cada espacio.'],
      ['Retirada', 'Retiramos los restos y dejamos el espacio listo.'],
    ],
    faq: [
      ['¿Cuándo conviene desbrozar una parcela?', 'Lo habitual es hacerlo antes de la época de calor. Muchos ayuntamientos exigen mantener los solares limpios de vegetación seca.'],
      ['¿Retiráis los restos del desbroce?', 'Sí. Cargamos y retiramos los restos vegetales para que la parcela quede limpia.'],
      COVER_FAQ,
    ],
    photos: [], // pendiente: fotos reales de limpiezas y desbroces (antes y después)
  },
};
for (const s of SERVICES) Object.assign(s, CONTENT[s.slug]);

/* ------------------------------------------------------------------ */
/* Plantilla común                                                     */
/* ------------------------------------------------------------------ */
const NAV = [...SERVICES.map(s => [s.slug + '.html', s.nav, s.star])];

function layout({ file, title, desc, body, intro = '', bodyClass = '' }) {
  const current = (href) => href === file ? ' aria-current="page"' : '';
  return `<!DOCTYPE html>
<html lang="es" class="no-js">
<head>
<meta charset="utf-8">
<script>document.documentElement.className = 'js';try{if(localStorage.getItem('albor-theme')==='dark')document.documentElement.dataset.theme='dark'}catch(e){}</script>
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
    <a class="brand" href="index.html" aria-label="ALBOR 2026, inicio"><img id="brand-logo" src="assets/logo/logo-albor-transparente.webp" data-dark="assets/logo/logo-albor-blanco.webp" width="577" height="463" alt="ALBOR 2026 · Transportes, servicios, soluciones"><script>if(document.documentElement.dataset.theme==='dark'){var l=document.getElementById('brand-logo');l.dataset.light=l.getAttribute('src');l.src=l.dataset.dark}</script></a>
    <nav class="nav" id="nav" aria-label="Principal">
      ${NAV.map(([h, l, star]) => `<a href="${h}"${current(h)}${star ? ' class="nav__star"' : ''}>${l}</a>`).join('\n      ')}
      <a class="btn btn--primary" href="contacto.html"${current('contacto.html')}>Pide presupuesto</a>
    </nav>
    <button class="theme-toggle" type="button" data-theme-toggle aria-pressed="false" aria-label="Modo oscuro">${icon('moon', 'i-moon')}${icon('sun', 'i-sun')}</button>
    <button class="menu-toggle" aria-expanded="false" aria-controls="nav" aria-label="Abrir menú">${icon('menu')}</button>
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
      <text x="250" y="160">MADRID</text><text x="120" y="275">TALAVERA</text><text x="345" y="372">CASTILLA-LA MANCHA</text><text x="250" y="45">RESTO DE ESPAÑA, SEGÚN OBRA</text>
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
/* ------------------------------------------------------------------ */
/* Animación de entrada de cada servicio (estilos en styles.css, «.hfx») */
/* ------------------------------------------------------------------ */
// Valores pseudoaleatorios con semilla: el HTML generado es siempre el mismo.
const seeded = (seed) => () => (seed = (seed * 16807) % 2147483647) / 2147483647;
const fmt = (n) => +n.toFixed(2);
// Animaciones de entrada de los servicios (≤ 5 s). Cada página tiene un estilo propio,
// pensado para lo que cuenta ese servicio:
//  - Derribos: secuencia cinematográfica de tomas, con vista de escaneo y capítulos.
//  - Excavaciones: se retiran las capas del terreno mientras un medidor marca la profundidad.
//  - Transportes: mapa con la ruta de la base a la obra; el camión llega y la cámara entra en la foto.
//  - Residuos: el material se separa por tipos y queda resumido en un gráfico de barras.
//  - Vaciados: panel de seguimiento que detecta los enseres y los marca como retirados.
//  - Limpiezas: una pasada de limpieza convierte el «antes» en el «después».
const frameAr = (s) => fmt(IMG[s.hero].w / IMG[s.hero].h);
const fxWrap = (kind, inner) => `<div class="hfx fx-${kind}" aria-hidden="true" data-pause-offscreen>
    ${inner}
  </div>`;

// Secuencia de entrada (≤ 5 s): toma 1 → toma 2 en modo «escaneo» → foto principal.
// mv: movimiento de cámara de cada toma; in: lado por el que entra la toma 2; out: lado por el que entra la foto final.
const SEQ = {
  'derribos-demoliciones': { shots: ['demolicion-nave-industrial-06', 'derribo-entre-medianeras-carga-04'], mv: ['inl', 'up'], in: 'r', out: 'b', chap: ['La nave', 'El análisis', 'El derribo'] },
};
const seqImg = (name, mid) => {
  const m = IMG[name]; if (!m) throw new Error('Imagen no encontrada: ' + name);
  const set = mid && m.mid ? ` srcset="${m.thumb} ${m.tw}w, ${m.mid} ${m.mw}w" sizes="(max-width:760px) 380px, 100vw"` : '';
  return `<img src="${m.thumb}"${set} width="${m.tw}" height="${m.th}" alt="" decoding="async">`;
};
function heroSeq(s) {
  const q = SEQ[s.slug];
  const [a, b] = q.shots;
  return `<div class="seq seq--out-${q.out}" aria-hidden="true">
      <div class="seq__shot"><div class="seq__cam seq__cam--${q.mv[0]}">${seqImg(a, true)}</div></div>
      <div class="seq__shot seq__shot--scan seq--in-${q.in}"><div class="seq__cam seq__cam--${q.mv[1]}">${seqImg(b, false)}</div></div>
      <span class="seq__edge seq__edge--${q.in}" style="--d:1.25s"></span>
    </div>
    <span class="seq__edge seq__edge--${q.out}" style="--d:2.7s" aria-hidden="true"></span>`;
}
function heroChap(s) {
  const q = SEQ[s.slug];
  return `<div class="seq-chap" aria-hidden="true"><ol>${q.chap.map((t, i) => `<li>0${i + 1} — ${t}</li>`).join('')}</ol><span class="seq-chap__dots"><i></i><i></i><i></i></span></div>`;
}

function fxSeq(s) { return fxWrap('seq', heroSeq(s)) + '\n  ' + heroChap(s); }

function fxDepth(s) {
  const vals = ['0,0', '-0,9', '-1,8', '-2,7', '-3,5'];
  const topo = [0, 1, 2, 3, 4].map(i => `<path d="M-50 ${120 + i * 40} C 220 ${70 + i * 42}, 430 ${175 + i * 30}, 650 ${110 + i * 38} S 990 ${60 + i * 46}, 1260 ${130 + i * 36}"/>`).join('');
  return fxWrap('depth', `<span class="depth__soil"></span>
    <div class="fx-frame" style="--ar:${frameAr(s)}"><svg class="depth__topo hfx__loop" viewBox="0 0 1200 400" preserveAspectRatio="none">${topo}</svg><div class="depth__level"><span>Cota ±0,00</span></div></div>`) +
    `\n  <div class="depth-gauge" aria-hidden="true"><div class="depth-gauge__ruler"><b></b></div><div class="depth-gauge__read"><small>Profundidad</small><span class="depth-gauge__win"><span class="depth-gauge__vals">${vals.map(v => `<span>${v}</span>`).join('')}</span></span><small>metros</small></div></div>`;
}

function fxRoute() {
  const d = 'M860 640 C 950 540, 810 470, 990 400 S 1200 360, 1250 290 S 1330 230, 1380 200';
  const roads = ['M-20 620 C 300 560, 600 700, 1620 520', 'M300 -20 C 420 300, 380 600, 520 920', 'M1000 -20 C 1050 300, 1300 500, 1620 640',
    'M-20 300 C 400 260, 900 380, 1620 180', 'M640 920 C 760 700, 1100 760, 1620 860'].map(p => `<path d="${p}"/>`).join('');
  return fxWrap('route', `<div class="route__map"><svg viewBox="0 0 1600 900" preserveAspectRatio="xMidYMid slice">
      <g class="route__roads">${roads}</g>
      <path class="route__path" d="${d}" pathLength="1"/>
      <g class="route__pin"><circle cx="860" cy="640" r="9"/><text x="885" y="650">BASE · MOCEJÓN</text></g>
      <g class="route__pin route__pin--b"><circle cx="1380" cy="200" r="11"/><text x="1290" y="165">OBRA</text></g>
      <g class="route__truck"><circle r="16"/><circle r="6"/><animateMotion dur="1.7s" begin="0.45s" fill="freeze" calcMode="spline" keyTimes="0;1" keySplines=".45 0 .3 1" path="${d}"/></g>
    </svg></div>`) +
    `\n  <div class="route-chip" aria-hidden="true"><span class="route-chip__dot"></span>Base → obra<b>Carga entregada</b></div>`;
}

const MATERIALS = [['Madera', '#b08a5a', .78], ['Metal', '#8da2b8', .46], ['Plástico', '#e0bd45', .9], ['Inertes', '#9c9486', .62], ['Papel', '#5f8fd0', .38]];
function fxSort() {
  return fxWrap('sort', `<div class="sort__slats">${MATERIALS.map(([, c], i) => `<span style="--c:${c};--d:${fmt(1.45 + i * .07)}s"></span>`).join('')}</div>`) +
    `\n  <div class="sort-chart" aria-hidden="true"><p>Separación por material</p><ul>${MATERIALS.map(([n, c, h], i) => `<li style="--c:${c};--h:${h};--d:${fmt(.35 + i * .12)}s"><i></i><span>${n}</span></li>`).join('')}</ul></div>`;
}

// Posiciones en % de la foto original (x, y, ancho, alto, etiqueta, estado).
const HUD = {
  boxes: [[46, 45, 36, 16, 'Mobiliario y enseres', 'Para retirar'], [61, 62, 22, 12, 'Cartón', 'Para reciclar'], [2, 37, 27, 31, 'Expositores', 'Para desmontar']],
  cards: [['Inventario de enseres', 'Muebles · cartón · metal', '08:30'], ['Carga y retirada', 'Separados para reciclar', '10:15'], ['Local vacío', 'Listo para entregar', '13:00']],
};
function fxHud(s) {
  const { boxes, cards } = HUD;
  const pts = boxes.map(([x, y, w, h]) => `${fmt(x + w / 2)},${fmt(y + h / 2)}`).join(' ');
  const box = ([x, y, w, h, label, state], i) =>
    `<div class="hud__box hfx__loop" style="left:${x}%;top:${y}%;width:${w}%;height:${h}%;--d:${fmt(.9 + i * .25)}s;--k:${fmt(2.2 + i * .3)}s;--t:${7 + i * 1.7}s"><span class="hud__tag${y < 10 ? ' hud__tag--in' : ''}"><b>${label}</b><span class="hud__st"><i>${state}</i><i>Retirado</i></span></span></div>`;
  const check = '<svg viewBox="0 0 16 16"><path d="M3 8.5l3 3 7-7"/></svg>';
  return fxWrap('hud', `<div class="fx-frame" style="--ar:${frameAr(s)}">
      <svg class="hud__link" viewBox="0 0 100 100" preserveAspectRatio="none"><polyline points="${pts}" pathLength="1"/></svg>
      ${boxes.map(box).join('\n      ')}
    </div>
    <span class="hud__veil"></span><span class="hud__scan"></span>`) +
    `\n  <ol class="hud-cards" aria-hidden="true">${cards.map(([t, sub, time], i) =>
      `<li style="--d:${fmt(1.7 + i * .45)}s"><span class="hud-cards__ico">${check}</span><span><b>${t}</b><small>${sub}</small></span><time>${time}</time></li>`).join('')}</ol>`;
}

function fxClean(s) {
  const sparks = [[62, 30], [74, 55], [86, 24], [55, 70], [92, 62]].map(([x, y], i) => `<span class="clean__spark" style="left:${x}%;top:${y}%;--d:${fmt(2.2 + i * .18)}s"></span>`).join('');
  return fxWrap('clean', `<div class="clean__dirty">${img(s.hero, { alt: '', sizes: '(max-width:760px) 380px, 100vw' })}</div>
    <span class="clean__bar"><em>Después</em><em>Antes</em></span>${sparks}`);
}

const HERO_FX = { 'derribos-demoliciones': fxSeq, 'excavaciones': fxDepth, 'transportes': fxRoute, 'gestion-residuos': fxSort, 'vaciados': fxHud, 'limpiezas': fxClean };
const heroFx = (s) => HERO_FX[s.slug](s);

// Galería ordenada en mosaico: la primera foto es la destacada (2×2) y el resto se reparten
// para que las filas queden siempre completas (4 columnas en escritorio, 2 en móvil).
function photoGrid(list) {
  const n = list.length, rest = n - 5;
  const span = (i) => {
    if (i === 0) return ' pgrid__item--big';
    if (n === 3) return ' pgrid__item--half';
    if (i >= 5 && (rest === 1 || rest === 2 || (rest === 3 && i === 5))) return rest === 1 ? ' pgrid__item--full' : ' pgrid__item--half';
    return '';
  };
  const mWide = (n - 1) % 2 === 1 ? n - 1 : -1; // en móvil, la última ocupa la fila si queda sola
  return `<div class="pgrid">${list.map((name, i) => `<button class="pgrid__item${span(i)}${i === mWide ? ' pgrid__item--mwide' : ''}" type="button" data-full="${IMG[name].full}" aria-label="Ampliar: ${IMG[name].alt}">${img(name, { sizes: i === 0 ? '(max-width:760px) 92vw, 50vw' : '(max-width:760px) 46vw, 25vw' })}<span class="pgrid__cap">${IMG[name].alt}</span></button>`).join('')}</div>`;
}

const lightbox = () => `<div class="lightbox" id="lightbox" role="dialog" aria-modal="true" aria-label="Visor de imágenes" hidden>
  <button class="lightbox__btn lightbox__close" type="button" aria-label="Cerrar">${icon('close')}</button>
  <button class="lightbox__btn lightbox__prev" type="button" aria-label="Anterior">${icon('left')}</button>
  <figure style="margin:0"><img src="" alt=""><figcaption class="lightbox__cap"></figcaption></figure>
  <button class="lightbox__btn lightbox__next" type="button" aria-label="Siguiente">${icon('right')}</button>
</div>`;

function servicePage(s) {
  const others = SERVICES.filter(o => o !== s);
  // Fondos alternos (blanco / gris) para que las secciones se distingan sin repetir.
  let alt = false; const bg = () => (alt = !alt) ? '' : ' section--grey';
  const sAbout = bg(), sFeat = bg();
  const sGallery = bg(), sVideos = s.videos.length ? bg() : '', sFaq = bg(), sOthers = bg();
  const body = `
<section class="page-hero page-hero--fx page-hero--${s.slug}">
  ${img(s.hero, { cls: 'page-hero__bg', eager: true, alt: '', sizes: '(max-width:760px) 380px, 100vw' })}
  ${heroFx(s)}
  <button class="motion-btn" type="button" data-motion-toggle aria-pressed="false">${icon('pause')}<span>Pausar animación</span></button>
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
<nav class="subnav" aria-label="En esta página">
  <div class="container">
    <a href="#que-hacemos">Qué hacemos</a><a href="#incluye">Qué incluye</a><a href="#proceso">Proceso</a>${s.photos.length ? '<a href="#galeria">Galería</a>' : ''}${s.videos.length ? '<a href="#videos">Vídeos</a>' : ''}<a href="#preguntas">Preguntas</a>
  </div>
</nav>
${s.pending ? `<div class="container" style="margin-top:2rem"><p class="dev-note"><strong>Nota de la demo:</strong> este servicio aparece en los carteles, pero en la reunión no se confirmó. Hay que verificarlo con el cliente antes de publicarlo.</p></div>` : ''}
<section class="section${sAbout}" id="que-hacemos">
  <div class="container split split--about">
    <div class="reveal">
      <span class="eyebrow">Qué hacemos</span>
      <h2>${s.aboutTitle}</h2>
      ${s.about.map(p => `<p class="about__p">${p}</p>`).join('\n      ')}
      <h3 class="mini-title">Para quién</h3>
      <ul class="chips">${s.forWho.map(t => `<li>${t}</li>`).join('')}</ul>
    </div>
    <figure class="about__media reveal" style="--d:.1s">
      ${img(s.aboutImg, { sizes: '(max-width:760px) 92vw, 45vw' })}
      <figcaption>${IMG[s.aboutImg].alt}</figcaption>
    </figure>
  </div>
</section>
<section class="section${sFeat}" id="incluye">
  <div class="container">
    <div class="section-head reveal"><span class="eyebrow">Qué incluye</span><h2>Todo el servicio, con un solo equipo</h2></div>
    <div class="features">${s.features.map(([ic, t, d], i) => `
      <article class="feature reveal" style="--d:${(i % 3) * 0.06}s"><div class="feature__icon">${icon(ic)}</div><h3>${t}</h3><p>${d}</p></article>`).join('')}
    </div>
    <p class="features__cta reveal"><a class="btn btn--primary" href="contacto.html?servicio=${encodeURIComponent(s.title)}">Preparar mi consulta ${icon('arrow')}</a></p>
  </div>
</section>
<section class="section section--dark" id="proceso">
  <div class="container">
    <div class="section-head reveal"><span class="eyebrow">Cómo trabajamos</span><h2>Así es un encargo de ${s.nav.toLowerCase()}</h2></div>
    <ol class="process">${s.process.map(([t, d], i) => `<li class="reveal" style="--d:${i * 0.06}s"><h3>${t}</h3><p>${d}</p></li>`).join('')}</ol>
  </div>
</section>
${s.photos.length ? `<section class="section${sGallery}" id="galeria">
  <div class="container">
    <div class="section-head section-head--row reveal">
      <div><span class="eyebrow">Galería</span><h2>Trabajos de ${s.nav.toLowerCase()}</h2></div>
      <p>Fotos de obras reales de nuestro equipo. Pulsa en una imagen para ampliarla.</p>
    </div>
    ${photoGrid(s.photos)}
  </div>
</section>` : `<div class="container" style="margin-block:3rem"><p class="dev-note"><strong>Galería pendiente:</strong> faltan fotos reales de limpiezas y desbroces (mejor en pares de antes y después). Las imágenes de los carteles no se usan porque no son trabajos reales.</p></div>`}
${s.videos.length ? `<section class="section${sVideos}" id="videos">
  <div class="container">
    <div class="section-head reveal"><span class="eyebrow">En obra</span><h2>Así trabajamos</h2></div>
    <div class="reels" style="--n:${s.videos.length}">${s.videos.map(v => video(...v)).join('')}</div>
  </div>
</section>` : ''}
<section class="section${sFaq}" id="preguntas">
  <div class="container split split--faq">
    <div class="reveal">
      <span class="eyebrow">Preguntas frecuentes</span>
      <h2>Lo que más nos preguntan</h2>
      <p class="lead">¿Tienes otra duda? Escríbenos y te respondemos directamente.</p>
      <a class="btn btn--wa" href="${wa(s.msg)}" target="_blank" rel="noopener">${waIcon} Preguntar por WhatsApp</a>
    </div>
    <div class="faq reveal" style="--d:.1s">${s.faq.map(([q, a], i) => `
      <details${i === 0 ? ' open' : ''}><summary>${q}</summary><p>${a}</p></details>`).join('')}
    </div>
  </div>
</section>
<section class="section${sOthers}">
  <div class="container">
    <div class="section-head reveal"><span class="eyebrow">Otros servicios</span><h2>También podemos ayudarte con</h2></div>
    <div class="services">${others.slice(0, 3).map(o => `<a class="svc reveal" href="${o.slug}.html">${img(o.card, { alt: '', sizes: '(max-width:760px) 92vw, 33vw' })}<h3>${o.title}</h3><p>${o.short}</p><span class="svc__more">Ver servicio ${icon('arrow')}</span></a>`).join('')}</div>
  </div>
</section>
${ctaBlock(s.msg, s.mail || CO.mail)}
${s.photos.length ? lightbox() : ''}`;
  const faqLd = { '@context': 'https://schema.org', '@type': 'FAQPage', mainEntity: s.faq.map(([q, a]) => ({ '@type': 'Question', name: q, acceptedAnswer: { '@type': 'Answer', text: a.replace(/<[^>]+>/g, '') } })) };
  return layout({ file: s.slug + '.html', title: `${s.title} en Toledo · ALBOR 2026`, desc: `${s.short} Base en Toledo, obras en toda España según encargo.`,
    body: body + `\n<script type="application/ld+json">${JSON.stringify(faqLd)}</script>` });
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
<tr><td>albor-theme</td><td>Almacenamiento local (preferencia)</td><td>Recordar si has activado el modo oscuro</td><td>Hasta que lo borres</td></tr>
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
  <h1 style="color:var(--heading)">Titular H1</h1><h2>Titular H2 de sección</h2><h3>Titular H3 de tarjeta</h3>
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
