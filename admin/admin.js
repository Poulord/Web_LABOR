/* Panel de administración de ALBOR 2026.
   Pensado para personas que no programan: cada página de la web se edita con campos explicados,
   los cambios se guardan solos como borrador y la vista previa se actualiza al momento.
   Nada se ve en la web pública hasta pulsar «Publicar». */
(() => {
  'use strict';

  /* ---------- Utilidades ---------- */
  const $ = (s, c = document) => c.querySelector(s);
  // Crea elementos sin usar innerHTML con datos (evita inyectar HTML desde el contenido).
  function h(tag, props = {}, ...kids) {
    const el = document.createElement(tag);
    for (const [k, v] of Object.entries(props || {})) {
      if (v == null || v === false) continue;
      if (k === 'class') el.className = v;
      else if (k === 'style') el.style.cssText = v;
      else if (k.startsWith('on')) el.addEventListener(k.slice(2), v);
      else if (k in el && k !== 'list') el[k] = v;
      else el.setAttribute(k, v === true ? '' : v);
    }
    for (const kid of kids.flat(Infinity)) if (kid != null && kid !== false) el.append(kid.nodeType ? kid : document.createTextNode(String(kid)));
    return el;
  }
  const svgIcon = (name) => {
    const s = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
    s.setAttribute('viewBox', '0 0 24 24'); s.setAttribute('fill', 'none'); s.setAttribute('stroke', 'currentColor');
    s.setAttribute('stroke-width', '1.8'); s.setAttribute('stroke-linecap', 'round'); s.setAttribute('stroke-linejoin', 'round'); s.setAttribute('aria-hidden', 'true');
    // Los iconos vienen del propio servidor (tools/icons.mjs), no del contenido editable.
    const tpl = document.createElementNS('http://www.w3.org/2000/svg', 'g');
    tpl.innerHTML = (state.meta?.icons || {})[name] || UI_ICONS[name] || '';
    s.append(...tpl.childNodes);
    return s;
  };
  const UI_ICONS = {
    up: '<path d="m6 15 6-6 6 6"/>', down: '<path d="m6 9 6 6 6-6"/>', x: '<path d="M6 6l12 12M18 6 6 18"/>', plus: '<path d="M12 5v14M5 12h14"/>',
    upload: '<path d="M12 16V4M6 10l6-6 6 6M4 20h16"/>', image: '<rect x="3" y="4" width="18" height="16" rx="2"/><circle cx="9" cy="10" r="2"/><path d="m21 17-5-5-9 8"/>',
    monitor: '<rect x="3" y="4" width="18" height="12" rx="2"/><path d="M8 20h8M12 16v4"/>', phoneDev: '<rect x="7" y="3" width="10" height="18" rx="2"/><path d="M11 18h2"/>',
    external: '<path d="M14 4h6v6M20 4l-9 9M18 14v5a1 1 0 0 1-1 1H5a1 1 0 0 1-1-1V7a1 1 0 0 1 1-1h5"/>', history: '<path d="M3 12a9 9 0 1 0 3-6.7L3 8"/><path d="M3 3v5h5M12 7v5l3 2"/>',
    users: '<circle cx="9" cy="8" r="3.5"/><path d="M2.5 20a6.5 6.5 0 0 1 13 0M16 4.5a3.5 3.5 0 0 1 0 7M21.5 20a6.5 6.5 0 0 0-4-6"/>', grid: '<rect x="3" y="3" width="7" height="7" rx="1"/><rect x="14" y="3" width="7" height="7" rx="1"/><rect x="3" y="14" width="7" height="7" rx="1"/><rect x="14" y="14" width="7" height="7" rx="1"/>',
    logout: '<path d="M15 4h4a1 1 0 0 1 1 1v14a1 1 0 0 1-1 1h-4M10 16l4-4-4-4M14 12H4"/>', key: '<circle cx="8" cy="15" r="4"/><path d="m11 12 9-9M17 6l3 3"/>', alignL: '<path d="M4 6h16M4 10h10M4 14h16M4 18h10"/>',
    alignC: '<path d="M4 6h16M7 10h10M4 14h16M7 18h10"/>', alignR: '<path d="M4 6h16M10 10h10M4 14h16M10 18h10"/>', drag: '<path d="M9 5h.01M15 5h.01M9 12h.01M15 12h.01M9 19h.01M15 19h.01"/>',
  };
  // Como replaceChildren, pero ignora los huecos (false/null) de las condiciones.
  const fill = (el, ...kids) => el.replaceChildren(...kids.flat(Infinity).filter(k => k != null && k !== false));
  const fmtDate = (t) => new Date(t).toLocaleString('es-ES', { dateStyle: 'medium', timeStyle: 'short' });
  // Los textos se guardan como HTML seguro; en los campos se muestran como texto normal.
  const toField = (v) => String(v ?? '').replace(/&quot;/g, '"').replace(/&lt;/g, '<').replace(/&gt;/g, '>');
  const clone = (o) => JSON.parse(JSON.stringify(o));

  function toast(msg, kind = 'ok') {
    const t = h('div', { class: `toast toast--${kind}` }, msg);
    $('#toasts').append(t);
    setTimeout(() => t.classList.add('out'), kind === 'error' ? 6000 : 2600);
    setTimeout(() => t.remove(), kind === 'error' ? 6500 : 3100);
  }

  async function api(path, { method = 'GET', data } = {}) {
    const r = await fetch(path, {
      method, credentials: 'same-origin',
      headers: { ...(data ? { 'Content-Type': 'application/json' } : {}), ...(state.csrf ? { 'X-CSRF-Token': state.csrf } : {}) },
      body: data ? JSON.stringify(data) : undefined,
    });
    const out = await r.json().catch(() => ({}));
    if (r.status === 401 && path !== '/api/login') { state.admin = null; renderLogin('Tu sesión ha caducado. Vuelve a entrar.'); throw new Error('sesión'); }
    if (!r.ok) throw new Error(out.error || 'No se ha podido completar la acción.');
    return out;
  }

  /* ---------- Estado ---------- */
  const state = { admin: null, csrf: null, meta: null, content: null, published: null, draft: false, page: 'home', saving: null, dirty: false, device: 'desktop', showPreview: true };
  const get = (path, obj = state.content) => path.split('.').reduce((o, k) => (o == null ? undefined : o[k]), obj);
  function set(path, value) {
    const keys = path.split('.'); let o = state.content;
    keys.slice(0, -1).forEach((k, i) => { if (o[k] == null) o[k] = /^\d+$/.test(keys[i + 1]) ? [] : {}; o = o[k]; });
    o[keys.at(-1)] = value;
    changed();
  }

  /* ---------- Guardado automático y vista previa ---------- */
  let saveTimer;
  function changed() {
    state.dirty = true; state.draft = true; updateStatus('Guardando…');
    clearTimeout(saveTimer); saveTimer = setTimeout(save, 900);
  }
  async function save() {
    clearTimeout(saveTimer);
    if (!state.dirty) return;
    state.dirty = false;
    try {
      const r = await api('/api/content', { method: 'PUT', data: { content: state.content } });
      // El servidor limpia los textos: se toma su versión sin tocar lo que se está escribiendo.
      state.content = mergeKeepFocus(r.content);
      updateStatus();
      await refreshPreview();
    } catch (e) { if (e.message !== 'sesión') { updateStatus('No guardado'); toast(e.message, 'error'); } }
  }
  const mergeKeepFocus = (serverContent) => (state.dirty ? state.content : serverContent);

  let previewTimer;
  async function refreshPreview() {
    const frame = $('#preview-frame'); if (!frame || !state.showPreview) return;
    clearTimeout(previewTimer);
    previewTimer = setTimeout(async () => {
      $('#preview-wrap')?.classList.add('is-loading');
      try {
        await api('/api/preview', { method: 'POST' });
        let y = 0; try { y = frame.contentWindow.scrollY; } catch {}
        const target = '/admin/preview/' + currentPage().preview;
        const same = (() => { try { return frame.contentWindow.location.pathname === target; } catch { return false; } })();
        frame.onload = () => { try { if (same) frame.contentWindow.scrollTo(0, y); } catch {} $('#preview-wrap')?.classList.remove('is-loading'); };
        frame.src = target + '?t=' + Date.now();
      } catch (e) { $('#preview-wrap')?.classList.remove('is-loading'); if (e.message !== 'sesión') toast(e.message, 'error'); }
    }, 150);
  }

  function updateStatus(text) {
    const el = $('#status'); if (!el) return;
    el.textContent = text || (state.draft ? 'Cambios sin publicar' : 'Todo publicado');
    el.className = 'status ' + (text ? 'status--busy' : state.draft ? 'status--draft' : 'status--ok');
    const pub = $('#btn-publish'); if (pub) pub.disabled = !state.draft;
    const dis = $('#btn-discard'); if (dis) dis.hidden = !state.draft;
  }

  /* ---------- Catálogo de animaciones ---------- */
  const FX = [
    { id: 'seq', name: 'Secuencia de tomas', desc: 'Dos fotos desde ángulos distintos (una en modo escaneo) y después la foto principal, con capítulos.', icon: 'eye' },
    { id: 'depth', name: 'Capas del terreno', desc: 'El terreno baja por fases mientras un medidor marca la profundidad.', icon: 'terrain' },
    { id: 'route', name: 'Ruta en el mapa', desc: 'Un mapa dibuja la ruta de la base a la obra y el camión la recorre.', icon: 'route' },
    { id: 'sort', name: 'Separación por materiales', desc: 'Columnas de colores que se separan y un gráfico de barras.', icon: 'recycle' },
    { id: 'hud', name: 'Panel de detección', desc: 'Recuadros que marcan objetos de la foto y avisos que se apilan.', icon: 'grid' },
    { id: 'clean', name: 'Antes y después', desc: 'La foto empieza apagada y una barra de luz la deja limpia.', icon: 'leaf' },
    { id: 'none', name: 'Sin animación', desc: 'Solo la foto, con un zoom suave.', icon: 'image' },
  ];
  const FX_DEFAULTS = {
    seq: (s) => ({ shots: [s.photos[0] || s.hero, s.photos[1] || s.card || s.hero], chap: ['La obra', 'El análisis', s.nav] }),
    depth: () => ({ label: 'Cota ±0,00', title: 'Profundidad', unit: 'metros', vals: ['0,0', '-0,9', '-1,8', '-2,7', '-3,5'] }),
    route: () => ({ from: 'BASE · MOCEJÓN', to: 'OBRA', chip: 'Base → obra', chipStrong: 'Carga entregada' }),
    sort: () => ({ title: 'Separación por material', materials: [['Madera', '#b08a5a', .78], ['Metal', '#8da2b8', .46], ['Plástico', '#e0bd45', .9], ['Inertes', '#9c9486', .62], ['Papel', '#5f8fd0', .38]] }),
    hud: () => ({ done: 'Retirado', boxes: [], cards: [] }),
    clean: () => ({ before: 'Antes', after: 'Después' }),
  };
  const FX_FIELDS = {
    seq: [
      { k: 'shots', type: 'images', label: 'Las dos tomas', help: 'Primera toma (en color) y segunda toma (se ve en azul, como un escaneo). Después aparece la foto principal.', fixed: 2 },
      { k: 'chap', type: 'list', label: 'Capítulos', help: 'Tres títulos cortos que se ven en el contador lateral.', fixed: 3 },
    ],
    depth: [
      { k: 'title', type: 'text', label: 'Título del medidor' }, { k: 'unit', type: 'text', label: 'Unidad' },
      { k: 'vals', type: 'list', label: 'Lecturas del medidor', help: 'Valores que va marcando, de arriba a abajo.', fixed: 5 },
      { k: 'label', type: 'text', label: 'Etiqueta de la línea de cota' },
    ],
    route: [
      { k: 'from', type: 'text', label: 'Punto de salida' }, { k: 'to', type: 'text', label: 'Punto de llegada' },
      { k: 'chip', type: 'text', label: 'Aviso final (texto pequeño)' }, { k: 'chipStrong', type: 'text', label: 'Aviso final (texto destacado)' },
    ],
    sort: [
      { k: 'title', type: 'text', label: 'Título del gráfico' },
      { k: 'materials', type: 'rows', label: 'Materiales', help: 'Nombre, color y altura de cada barra.', cols: [{ type: 'text', label: 'Material' }, { type: 'color', label: 'Color' }, { type: 'range', label: 'Altura', min: .1, max: 1, step: .01 }], blank: ['Nuevo', '#7e9a34', .5], max: 7 },
    ],
    hud: [
      { k: 'done', type: 'text', label: 'Estado final de los recuadros', help: 'Por ejemplo «Retirado» o «Hecho».' },
      { k: 'boxes', type: 'rows', label: 'Recuadros sobre la foto', help: 'Posición en % de la foto principal: izquierda, arriba, ancho y alto. Si cambias la foto, revisa las posiciones en la vista previa.', cols: [{ type: 'number', label: 'Izq. %' }, { type: 'number', label: 'Arriba %' }, { type: 'number', label: 'Ancho %' }, { type: 'number', label: 'Alto %' }, { type: 'text', label: 'Objeto' }, { type: 'text', label: 'Estado inicial' }], blank: [40, 40, 20, 20, 'Objeto', 'Para retirar'], max: 4 },
      { k: 'cards', type: 'rows', label: 'Avisos', cols: [{ type: 'text', label: 'Título' }, { type: 'text', label: 'Detalle' }, { type: 'text', label: 'Hora' }], blank: ['Nuevo aviso', 'Detalle', '09:00'], max: 4 },
    ],
    clean: [{ k: 'before', type: 'text', label: 'Etiqueta «antes»' }, { k: 'after', type: 'text', label: 'Etiqueta «después»' }],
  };

  /* ---------- Qué se puede editar en cada página ---------- */
  const ICON_LIST = () => Object.keys(state.meta.icons).filter(n => !['menu', 'close', 'left', 'right', 'pause', 'moon', 'sun', 'arrow'].includes(n));
  const homePage = {
    id: 'home', group: 'Páginas', label: 'Inicio', icon: 'home', preview: 'index.html',
    sections: [
      { title: 'Cabecera', help: 'Lo primero que se ve al entrar en la web.', fields: [
        { path: 'home.eyebrow', type: 'text', label: 'Antetítulo', help: 'Línea pequeña en verde encima del titular.' },
        { path: 'home.title', type: 'text', label: 'Titular' },
        { path: 'home.accent', type: 'accent', source: 'home.title', label: 'Palabras en verde', help: 'Pulsa las palabras del titular que quieres resaltar.' },
        { path: 'home.lead', type: 'textarea', label: 'Texto de presentación' },
        { path: 'home.ctaPrimary', type: 'text', label: 'Botón de WhatsApp' },
        { path: 'home.ctaSecondary', type: 'text', label: 'Botón secundario' },
        { path: 'home.note', type: 'text', label: 'Nota bajo los botones' },
        { path: 'home.ring', type: 'images', label: 'Fotos del anillo giratorio', help: 'Ocho fotos que giran a la derecha de la cabecera. Arrastra para cambiar el orden.', fixed: 8 },
      ] },
      { title: 'Ventajas', help: 'Franja azul con cuatro ventajas bajo la cabecera.', fields: [
        { path: 'home.perks', type: 'rows', label: 'Ventajas', cols: [{ type: 'icon', label: 'Icono' }, { type: 'text', label: 'Texto destacado' }, { type: 'text', label: 'Texto pequeño' }], fixed: 4 },
      ] },
      { title: 'Bloque de servicios', fields: [
        { path: 'home.servicesHead.eyebrow', type: 'text', label: 'Antetítulo' }, { path: 'home.servicesHead.title', type: 'text', label: 'Título' }, { path: 'home.servicesHead.lead', type: 'textarea', label: 'Texto' },
        { note: 'Las tarjetas de cada servicio (foto, título y resumen) se editan en la página de cada servicio, apartado «Menú y tarjeta».' },
      ] },
      { title: 'Servicio destacado', help: 'Bloque con foto y vídeo dedicado a derribos.', fields: [
        { path: 'home.star.eyebrow', type: 'text', label: 'Antetítulo' }, { path: 'home.star.title', type: 'text', label: 'Título' },
        { path: 'home.star.image', type: 'image', label: 'Foto' }, { path: 'home.star.button', type: 'text', label: 'Texto del botón' },
        { note: 'El texto y la lista de este bloque salen de la página «Derribos» (texto de cabecera y «Qué incluye»).' },
      ] },
      { title: 'Galería en movimiento', help: 'Cinta de fotos que se desplaza sola.', fields: [
        { path: 'home.gallery.eyebrow', type: 'text', label: 'Antetítulo' }, { path: 'home.gallery.title', type: 'text', label: 'Título' }, { path: 'home.gallery.lead', type: 'text', label: 'Texto' },
        { path: 'home.gallery.photos', type: 'images', label: 'Fotos de la cinta', min: 4, max: 20 },
      ] },
      { title: 'Animación inicial', help: 'Presentación de unos 3 segundos al entrar en la web.', fields: [
        { path: 'home.intro.claim', type: 'list', label: 'Palabras bajo el logo', fixed: 3 },
        { path: 'home.intro.tiles', type: 'images', label: 'Mosaico de fotos', help: 'Quince fotos que forman el mosaico de fondo.', fixed: 15 },
        { action: 'intro' },
      ] },
    ],
  };
  const servicePage = (s, i) => {
    const p = `services.${i}`;
    return {
      id: s.slug, group: 'Servicios', label: s.nav, icon: s.icon, preview: `${s.slug}.html`,
      sections: [
        { title: 'Menú y tarjeta', help: 'Cómo aparece este servicio en el menú y en las tarjetas de la portada.', fields: [
          { path: `${p}.nav`, type: 'text', label: 'Nombre en el menú' }, { path: `${p}.title`, type: 'text', label: 'Título del servicio' },
          { path: `${p}.short`, type: 'textarea', label: 'Resumen de la tarjeta' }, { path: `${p}.card`, type: 'image', label: 'Foto de la tarjeta' },
          { path: `${p}.icon`, type: 'icon', label: 'Icono' },
        ] },
        { title: 'Cabecera', help: 'Parte superior de la página, con la foto grande.', fields: [
          { path: `${p}.claim`, type: 'text', label: 'Antetítulo' }, { path: `${p}.lead`, type: 'textarea', label: 'Texto de presentación' },
          { path: `${p}.hero`, type: 'image', label: 'Foto de fondo' },
          { path: `${p}.design.align`, type: 'align', label: 'Posición del texto' },
          { path: `${p}.design`, type: 'focus', image: `${p}.hero`, label: 'Encuadre de la foto', help: 'Pulsa sobre la parte de la foto que siempre debe verse (en móvil se recorta más).' },
          { path: `${p}.design.shade`, type: 'range', min: 30, max: 130, step: 5, unit: '%', label: 'Oscurecer la foto', help: 'Más oscuro hace el texto más legible; más claro deja ver mejor la foto.' },
          { path: `${p}.msg`, type: 'textarea', label: 'Mensaje de WhatsApp', help: 'Texto que aparece escrito cuando el cliente pulsa «Pedir presupuesto».' },
        ] },
        { title: 'Animación de entrada', help: 'Elige una animación del catálogo y adapta sus textos y fotos. Dura 5 segundos como mucho.', fields: [
          { path: `${p}.design.fx`, type: 'fx', service: i },
        ] },
        { title: 'Qué hacemos', fields: [
          { path: `${p}.aboutTitle`, type: 'text', label: 'Título' }, { path: `${p}.about`, type: 'list', item: 'textarea', label: 'Párrafos', max: 5, min: 1 },
          { path: `${p}.aboutImg`, type: 'image', label: 'Foto' }, { path: `${p}.design.aboutSide`, type: 'side', label: 'Lado de la foto' },
          { path: `${p}.forWho`, type: 'list', label: 'Para quién', help: 'Etiquetas cortas.', max: 8 },
        ] },
        { title: 'Qué incluye', fields: [
          { path: `${p}.includes`, type: 'list', label: 'Lista corta', help: 'Se usa en la portada para el servicio destacado.', max: 10 },
          { path: `${p}.features`, type: 'rows', label: 'Tarjetas', cols: [{ type: 'icon', label: 'Icono' }, { type: 'text', label: 'Título' }, { type: 'textarea', label: 'Descripción' }], blank: ['check', 'Nuevo apartado', 'Descripción'], max: 9 },
        ] },
        { title: 'Proceso', fields: [
          { path: `${p}.process`, type: 'rows', label: 'Pasos', cols: [{ type: 'text', label: 'Paso' }, { type: 'textarea', label: 'Descripción' }], blank: ['Nuevo paso', 'Descripción'], max: 7, min: 2 },
        ] },
        { title: 'Galería', fields: [
          { path: `${p}.photos`, type: 'images', label: 'Fotos', help: 'La primera sale más grande. Arrastra para cambiar el orden.', max: 16 },
        ] },
        { title: 'Preguntas frecuentes', fields: [
          { path: `${p}.faq`, type: 'rows', label: 'Preguntas', cols: [{ type: 'text', label: 'Pregunta' }, { type: 'textarea', label: 'Respuesta', help: 'Para enlazar otra página: <a href="contacto.html">texto</a>' }], blank: ['¿Nueva pregunta?', 'Respuesta'], max: 10 },
        ] },
      ],
    };
  };
  const commonPages = [
    { id: 'common', group: 'Toda la web', label: 'Bloques comunes', icon: 'layers', preview: 'index.html', sections: [
      { title: 'Cómo trabajamos', help: 'Los cuatro pasos de la portada.', fields: [
        { path: 'steps.eyebrow', type: 'text', label: 'Antetítulo' }, { path: 'steps.title', type: 'text', label: 'Título' },
        { path: 'steps.items', type: 'rows', label: 'Pasos', cols: [{ type: 'icon', label: 'Icono' }, { type: 'text', label: 'Paso' }, { type: 'textarea', label: 'Descripción' }], fixed: 4 },
      ] },
      { title: 'Cobertura', help: 'Bloque oscuro con el radar, en la portada. El texto también sale en Contacto.', fields: [
        { path: 'coverage.eyebrow', type: 'text', label: 'Antetítulo' }, { path: 'coverage.title', type: 'text', label: 'Título' }, { path: 'coverage.text', type: 'textarea', label: 'Texto' },
        { path: 'coverage.zones', type: 'list', label: 'Zonas', max: 10 }, { path: 'coverage.button', type: 'text', label: 'Texto del botón' },
      ] },
      { title: 'Llamada final', help: 'Recuadro «¿Tienes una obra en mente?» al final de las páginas.', fields: [
        { path: 'cta.title', type: 'text', label: 'Título' }, { path: 'cta.text', type: 'textarea', label: 'Texto' },
      ] },
    ] },
    { id: 'company', group: 'Toda la web', label: 'Datos de empresa', icon: 'building', preview: 'contacto.html', sections: [
      { title: 'Contacto', help: 'Aparecen en la cabecera, el pie, Contacto y los botones de llamar y WhatsApp.', fields: [
        { path: 'company.phone', type: 'text', label: 'Teléfono (como se lee)', help: 'Ejemplo: +34 650 608 786' },
        { path: 'company.tel', type: 'text', label: 'Teléfono para llamar', help: 'Solo números, con +34 delante. Ejemplo: +34650608786' },
        { path: 'company.wa', type: 'text', label: 'Número de WhatsApp', help: 'Solo números, con 34 delante y sin +. Ejemplo: 34650608786' },
        { path: 'company.mail', type: 'text', label: 'Correo de servicios' }, { path: 'company.mailT', type: 'text', label: 'Correo de transportes' },
        { path: 'company.contact', type: 'text', label: 'Persona de contacto' },
      ] },
      { title: 'Datos legales', help: 'Se usan en el pie y en los textos legales.', fields: [
        { path: 'company.legal', type: 'text', label: 'Razón social' }, { path: 'company.nif', type: 'text', label: 'NIF' },
        { path: 'company.street', type: 'text', label: 'Dirección' }, { path: 'company.cp', type: 'text', label: 'Código postal' },
        { path: 'company.city', type: 'text', label: 'Localidad' }, { path: 'company.province', type: 'text', label: 'Provincia' },
        { path: 'company.registry', type: 'text', label: 'Registro Mercantil' },
      ] },
    ] },
  ];
  const TOOLS = [
    { id: 'images', group: 'Herramientas', label: 'Fotos', icon: 'image', tool: true },
    { id: 'history', group: 'Herramientas', label: 'Historial', icon: 'history', tool: true },
    { id: 'accounts', group: 'Herramientas', label: 'Cuentas', icon: 'users', tool: true },
  ];
  const pages = () => [homePage, ...state.content.services.map(servicePage), ...commonPages, ...TOOLS];
  const currentPage = () => pages().find(p => p.id === state.page) || homePage;
  const imgByName = (n) => state.meta.images.find(i => i.name === n);

  /* ---------- Acceso ---------- */
  async function boot() {
    try {
      const me = await fetch('/api/me', { credentials: 'same-origin' });
      if (me.ok) { const r = await me.json(); state.admin = r.admin; state.csrf = r.csrf; return start(); }
    } catch {}
    renderLogin();
  }
  async function renderLogin(msg) {
    const status = await fetch('/api/status').then(r => r.json()).catch(() => ({ hasAdmins: true }));
    const err = h('p', { class: 'login__error', role: 'alert' }, msg || '');
    const email = h('input', { type: 'email', name: 'email', autocomplete: 'username', required: true, id: 'l-email' });
    const pass = h('input', { type: 'password', name: 'password', autocomplete: 'current-password', required: true, id: 'l-pass' });
    const btn = h('button', { class: 'btn btn--primary btn--block', type: 'submit' }, 'Entrar');
    const form = h('form', { class: 'login__card', onsubmit: async (e) => {
      e.preventDefault(); btn.disabled = true; err.textContent = '';
      try { const r = await api('/api/login', { method: 'POST', data: { email: email.value, password: pass.value } }); state.admin = r.admin; state.csrf = r.csrf; start(); }
      catch (e2) { err.textContent = e2.message; btn.disabled = false; pass.value = ''; pass.focus(); }
    } },
      h('img', { src: '/assets/logo/logo-albor-transparente.webp', alt: 'ALBOR 2026', class: 'login__logo' }),
      h('h1', {}, 'Panel de la web'),
      h('p', { class: 'muted' }, 'Acceso solo para el equipo de ALBOR.'),
      !status.hasAdmins && h('p', { class: 'notice' }, 'Todavía no hay ninguna cuenta. La primera se crea en el servidor con «npm run admin:crear».'),
      h('label', { for: 'l-email' }, 'Correo'), email,
      h('label', { for: 'l-pass' }, 'Contraseña'), pass,
      err, btn,
      h('p', { class: 'muted small' }, 'Por seguridad, tras 5 intentos fallidos la cuenta se bloquea 15 minutos.'));
    $('#app').replaceChildren(h('main', { class: 'login' }, form));
    $('#app').className = '';
    email.focus();
  }

  async function start() {
    $('#app').className = 'boot'; $('#app').textContent = 'Cargando…';
    const [meta, c] = await Promise.all([api('/api/meta'), api('/api/content')]);
    state.meta = meta; state.content = c.content; state.published = c.published; state.draft = c.draft;
    renderShell();
  }

  /* ---------- Estructura del panel ---------- */
  function renderShell() {
    const nav = h('nav', { class: 'side', 'aria-label': 'Secciones del panel' });
    let group = '';
    for (const p of pages()) {
      if (p.group !== group) { group = p.group; nav.append(h('p', { class: 'side__group' }, group)); }
      nav.append(h('button', { type: 'button', class: 'side__item' + (p.id === state.page ? ' is-active' : ''), 'aria-current': p.id === state.page ? 'page' : null, onclick: () => go(p.id) }, svgIcon(p.icon), h('span', {}, p.label)));
    }
    const top = h('header', { class: 'top' },
      h('div', { class: 'top__brand' }, h('img', { src: '/assets/logo/logo-albor-blanco.webp', alt: '' }), h('span', {}, 'Panel de la web')),
      h('span', { id: 'status', class: 'status' }),
      h('div', { class: 'top__actions' },
        h('button', { type: 'button', class: 'btn btn--ghost btn-preview', 'aria-expanded': 'false', onclick: (e) => { const on = $('#app').classList.toggle('show-preview'); e.currentTarget.setAttribute('aria-expanded', String(on)); } }, svgIcon('eye'), 'Vista previa'),
        h('button', { type: 'button', id: 'btn-discard', class: 'btn btn--ghost', onclick: discard, hidden: true }, 'Descartar cambios'),
        h('button', { type: 'button', id: 'btn-publish', class: 'btn btn--primary', onclick: publish }, 'Publicar'),
        h('details', { class: 'menu' }, h('summary', {}, h('span', { class: 'avatar' }, (state.admin.name || '?')[0].toUpperCase()), h('span', { class: 'menu__name' }, state.admin.name)),
          h('div', { class: 'menu__pop' },
            h('a', { href: '/', target: '_blank', rel: 'noopener' }, svgIcon('external'), 'Ver la web publicada'),
            h('button', { type: 'button', onclick: () => go('accounts') }, svgIcon('key'), 'Cambiar mi contraseña'),
            h('button', { type: 'button', onclick: logout }, svgIcon('logout'), 'Salir')))));
    const main = h('section', { class: 'editor', id: 'editor' });
    const preview = h('section', { class: 'preview', id: 'preview-wrap' },
      h('div', { class: 'preview__bar' },
        h('strong', {}, 'Vista previa'), h('span', { class: 'muted small' }, 'Así quedará al publicar'),
        h('div', { class: 'seg' },
          h('button', { type: 'button', class: state.device === 'desktop' ? 'is-on' : '', title: 'Ordenador', 'aria-label': 'Ver como ordenador', onclick: () => device('desktop') }, svgIcon('monitor')),
          h('button', { type: 'button', class: state.device === 'mobile' ? 'is-on' : '', title: 'Móvil', 'aria-label': 'Ver como móvil', onclick: () => device('mobile') }, svgIcon('phoneDev'))),
        h('button', { type: 'button', class: 'btn btn--ghost btn--sm', title: 'Abrir en otra pestaña', onclick: () => window.open('/admin/preview/' + currentPage().preview, '_blank', 'noopener') }, svgIcon('external'))),
      h('div', { class: 'preview__stage' }, h('iframe', { id: 'preview-frame', title: 'Vista previa de la web', class: 'device-' + state.device })));
    const showing = $('#app').classList.contains('show-preview');
    $('#app').className = 'shell' + (currentPage().tool ? ' shell--wide' : '') + (showing && !currentPage().tool ? ' show-preview' : '');
    $('#app').replaceChildren(top, nav, main, preview);
    renderPage();
    updateStatus();
    if (!currentPage().tool) refreshPreview();
  }
  function go(id) { save(); state.page = id; renderShell(); }
  function device(d) { state.device = d; $('#preview-frame').className = 'device-' + d; $$('.seg button').forEach((b, i) => b.classList.toggle('is-on', (i === 0) === (d === 'desktop'))); }
  const $$ = (s, c = document) => [...c.querySelectorAll(s)];

  async function publish() {
    await save();
    const ok = await confirmDialog('¿Publicar los cambios?', 'La web pública se actualizará ahora con todo lo que ves en la vista previa. La versión anterior queda guardada en el Historial por si quieres recuperarla.', 'Publicar');
    if (!ok) return;
    const b = $('#btn-publish'); b.disabled = true; b.textContent = 'Publicando…';
    try { await api('/api/publish', { method: 'POST' }); state.draft = false; state.published = clone(state.content); toast('Publicado. La web ya muestra los cambios.'); }
    catch (e) { toast(e.message, 'error'); }
    b.textContent = 'Publicar'; updateStatus();
  }
  async function discard() {
    const ok = await confirmDialog('¿Descartar los cambios?', 'Se borrarán todos los cambios que no has publicado y volverás a la versión de la web pública.', 'Descartar', true);
    if (!ok) return;
    clearTimeout(saveTimer); state.dirty = false;
    await api('/api/draft', { method: 'DELETE' });
    const c = await api('/api/content'); state.content = c.content; state.draft = false;
    state.meta = await api('/api/meta');
    renderShell(); toast('Cambios descartados.');
  }
  async function logout() { await save(); await api('/api/logout', { method: 'POST' }).catch(() => {}); state.admin = null; state.csrf = null; renderLogin('Has salido del panel.'); }

  function confirmDialog(title, text, okLabel, danger) {
    return new Promise((resolve) => {
      const d = h('dialog', { class: 'dialog' },
        h('h2', {}, title), h('p', {}, text),
        h('div', { class: 'dialog__actions' },
          h('button', { type: 'button', class: 'btn btn--ghost', onclick: () => { d.close(); resolve(false); } }, 'Cancelar'),
          h('button', { type: 'button', class: 'btn ' + (danger ? 'btn--danger' : 'btn--primary'), onclick: () => { d.close(); resolve(true); } }, okLabel)));
      d.addEventListener('close', () => { d.remove(); resolve(false); });
      document.body.append(d); d.showModal();
    });
  }

  /* ---------- Página del editor ---------- */
  function renderPage() {
    const p = currentPage();
    const ed = $('#editor');
    if (p.tool) { ed.replaceChildren(TOOL_VIEWS[p.id]()); return; }
    ed.replaceChildren(
      h('div', { class: 'editor__head' }, h('h1', {}, p.label), h('p', { class: 'muted' }, 'Los cambios se guardan solos como borrador. Pulsa «Publicar» cuando quieras que se vean en la web.')),
      ...p.sections.map((sec, i) => h('details', { class: 'card', open: isOpen(p.id, i), ontoggle: (e) => setOpen(p.id, i, e.currentTarget.open) },
        h('summary', {}, h('span', { class: 'card__title' }, sec.title), sec.help && h('span', { class: 'card__help' }, sec.help)),
        h('div', { class: 'card__body' }, sec.fields.map(renderField)))));
  }

  // Recuerda qué apartados están abiertos al volver a dibujar la página.
  const opened = {};
  const isOpen = (id, i) => (opened[id] ? opened[id].has(i) : i === 0);
  const setOpen = (id, i, on) => { opened[id] ||= new Set([0]); on ? opened[id].add(i) : opened[id].delete(i); };

  const fieldWrap = (f, control, extraClass = '') => h('div', { class: 'field ' + extraClass },
    f.label && h('label', { class: 'field__label' }, f.label), f.help && h('p', { class: 'field__help' }, f.help), control);

  function renderField(f) {
    if (f.note) return h('p', { class: 'note' }, f.note);
    if (f.action === 'intro') return h('button', { type: 'button', class: 'btn btn--ghost', onclick: async () => { await save(); await api('/api/preview', { method: 'POST' }); window.open('/admin/preview/index.html', '_blank', 'noopener'); } }, svgIcon('external'), 'Ver la animación inicial en otra pestaña');
    const R = RENDER[f.type]; return R(f);
  }

  const RENDER = {
    text: (f) => fieldWrap(f, textInput(get(f.path), v => set(f.path, v))),
    textarea: (f) => fieldWrap(f, textArea(get(f.path), v => set(f.path, v))),
    image: (f) => fieldWrap(f, imageSlot(get(f.path), v => { set(f.path, v); renderPage(); })),
    images: (f) => fieldWrap(f, imageList(f, () => get(f.path), v => set(f.path, v))),
    list: (f) => fieldWrap(f, listEditor(f, () => get(f.path), v => set(f.path, v))),
    rows: (f) => fieldWrap(f, rowsEditor(f, () => get(f.path), v => set(f.path, v))),
    icon: (f) => fieldWrap(f, iconPicker(get(f.path), v => set(f.path, v))),
    range: (f) => fieldWrap(f, rangeInput(f, get(f.path) ?? 100, v => set(f.path, v))),
    align: (f) => fieldWrap(f, segmented([['left', 'Izquierda', 'alignL'], ['center', 'Centro', 'alignC'], ['right', 'Derecha', 'alignR']], get(f.path) || 'left', v => set(f.path, v))),
    side: (f) => fieldWrap(f, segmented([['left', 'Izquierda', 'alignL'], ['right', 'Derecha', 'alignR']], get(f.path) || 'right', v => set(f.path, v))),
    accent: (f) => fieldWrap(f, accentPicker(f)),
    focus: (f) => fieldWrap(f, focusPicker(f)),
    fx: (f) => fxPicker(f),
  };

  function textInput(value, onInput, props = {}) { return h('input', { type: 'text', value: toField(value), oninput: (e) => onInput(e.target.value), ...props }); }
  function textArea(value, onInput) {
    const t = h('textarea', { rows: 3, value: toField(value), oninput: (e) => { grow(e.target); onInput(e.target.value); } });
    requestAnimationFrame(() => grow(t)); return t;
  }
  const grow = (t) => { t.style.height = 'auto'; t.style.height = Math.min(t.scrollHeight + 2, 400) + 'px'; };
  function rangeInput(f, value, onInput) {
    const out = h('output', {}, value + (f.unit || ''));
    return h('div', { class: 'range' }, h('input', { type: 'range', min: f.min, max: f.max, step: f.step, value, oninput: (e) => { out.textContent = e.target.value + (f.unit || ''); onInput(+e.target.value); } }), out);
  }
  function segmented(opts, value, onPick) {
    const wrap = h('div', { class: 'seg seg--text', role: 'radiogroup' });
    for (const [v, label, ic] of opts) wrap.append(h('button', { type: 'button', role: 'radio', 'aria-checked': String(v === value), class: v === value ? 'is-on' : '', onclick: (e) => { $$('button', wrap).forEach(b => { b.classList.remove('is-on'); b.setAttribute('aria-checked', 'false'); }); e.currentTarget.classList.add('is-on'); e.currentTarget.setAttribute('aria-checked', 'true'); onPick(v); } }, svgIcon(ic), label));
    return wrap;
  }

  function iconPicker(value, onPick) {
    const btn = h('button', { type: 'button', class: 'iconpick__btn', title: 'Cambiar icono', 'aria-label': 'Cambiar icono' }, svgIcon(value));
    const grid = h('div', { class: 'iconpick__grid', hidden: true }, ICON_LIST().map(n => h('button', { type: 'button', title: n, class: n === value ? 'is-on' : '', onclick: () => { btn.replaceChildren(svgIcon(n)); grid.hidden = true; $$('button', grid).forEach(b => b.classList.toggle('is-on', b.title === n)); onPick(n); } }, svgIcon(n))));
    btn.onclick = () => { grid.hidden = !grid.hidden; };
    return h('div', { class: 'iconpick' }, btn, grid);
  }

  function accentPicker(f) {
    const words = toField(get(f.source)).split(' ');
    const sel = new Set(get(f.path) || []);
    return h('div', { class: 'chips' }, words.map((w, i) => h('button', { type: 'button', class: 'chip' + (sel.has(i) ? ' is-on' : ''), 'aria-pressed': String(sel.has(i)), onclick: (e) => {
      sel.has(i) ? sel.delete(i) : sel.add(i); e.currentTarget.classList.toggle('is-on'); e.currentTarget.setAttribute('aria-pressed', String(sel.has(i)));
      set(f.path, [...sel].sort((a, b) => a - b));
    } }, w)), h('button', { type: 'button', class: 'btn btn--ghost btn--sm', onclick: () => renderPage() }, 'Actualizar palabras'));
  }

  // Encuadre: se pulsa sobre la foto para marcar el punto que siempre debe verse.
  function focusPicker(f) {
    const d = get(f.path) || {};
    const im = imgByName(get(f.image));
    const dot = h('span', { class: 'focus__dot', style: `left:${d.focusX ?? 50}%;top:${d.focusY ?? 50}%` });
    const box = h('div', { class: 'focus', title: 'Pulsa para elegir el punto importante' }, h('img', { src: '/' + im.thumb, alt: '' }), dot);
    box.onclick = (e) => {
      const r = box.getBoundingClientRect();
      const x = Math.round(Math.max(0, Math.min(100, (e.clientX - r.left) / r.width * 100)));
      const y = Math.round(Math.max(0, Math.min(100, (e.clientY - r.top) / r.height * 100)));
      dot.style.left = x + '%'; dot.style.top = y + '%';
      set(f.path + '.focusX', x); set(f.path + '.focusY', y);
    };
    return h('div', {}, box, h('button', { type: 'button', class: 'btn btn--ghost btn--sm', onclick: () => { dot.style.left = dot.style.top = '50%'; set(f.path + '.focusX', 50); set(f.path + '.focusY', 50); } }, 'Centrar'));
  }

  /* Listas de textos */
  function listEditor(f, read, write) {
    const wrap = h('div', { class: 'list' });
    const draw = () => {
      const arr = read() || [];
      fill(wrap, ...arr.map((v, i) => h('div', { class: 'list__row' },
        f.item === 'textarea' ? textArea(v, (t) => { const a = [...read()]; a[i] = t; write(a); }) : textInput(v, (t) => { const a = [...read()]; a[i] = t; write(a); }),
        rowTools(f, arr, i, read, write, draw))),
        !f.fixed && (!f.max || arr.length < f.max) && h('button', { type: 'button', class: 'btn btn--ghost btn--sm', onclick: () => { write([...read(), '']); draw(); $$('input,textarea', wrap).at(-1)?.focus(); } }, svgIcon('plus'), 'Añadir'));
    };
    draw(); return wrap;
  }
  function rowTools(f, arr, i, read, write, draw) {
    const move = (d) => { const a = [...read()]; [a[i], a[i + d]] = [a[i + d], a[i]]; write(a); draw(); };
    return h('div', { class: 'rowtools' },
      h('button', { type: 'button', title: 'Subir', 'aria-label': 'Subir', disabled: i === 0, onclick: () => move(-1) }, svgIcon('up')),
      h('button', { type: 'button', title: 'Bajar', 'aria-label': 'Bajar', disabled: i === arr.length - 1, onclick: () => move(1) }, svgIcon('down')),
      !f.fixed && h('button', { type: 'button', title: 'Quitar', 'aria-label': 'Quitar', disabled: arr.length <= (f.min || 0), onclick: () => { const a = [...read()]; a.splice(i, 1); write(a); draw(); } }, svgIcon('x')));
  }
  /* Filas con varias columnas (p. ej. icono + título + descripción) */
  function rowsEditor(f, read, write) {
    const wrap = h('div', { class: 'rows' });
    const draw = () => {
      const arr = read() || [];
      fill(wrap, ...arr.map((row, i) => {
        const upd = (j, v) => { const a = clone(read()); a[i][j] = v; write(a); };
        return h('div', { class: 'rows__row' },
          h('div', { class: 'rows__cells' }, f.cols.map((c, j) => {
            const v = row[j];
            const ctl = c.type === 'icon' ? iconPicker(v, (x) => upd(j, x))
              : c.type === 'textarea' ? textArea(v, (x) => upd(j, x))
              : c.type === 'color' ? h('input', { type: 'color', value: v, oninput: (e) => upd(j, e.target.value) })
              : c.type === 'number' ? h('input', { type: 'number', min: 0, max: 100, value: v, oninput: (e) => upd(j, +e.target.value) })
              : c.type === 'range' ? rangeInput(c, v, (x) => upd(j, x))
              : textInput(v, (x) => upd(j, x));
            return h('div', { class: 'rows__cell rows__cell--' + c.type }, h('span', { class: 'rows__label' }, c.label), c.help && h('span', { class: 'field__help' }, c.help), ctl);
          })),
          rowTools(f, arr, i, read, write, draw));
      }), !f.fixed && (!f.max || arr.length < f.max) && h('button', { type: 'button', class: 'btn btn--ghost btn--sm', onclick: () => { write([...clone(read() || []), clone(f.blank)]); draw(); } }, svgIcon('plus'), 'Añadir'));
    };
    draw(); return wrap;
  }

  /* Fotos */
  function thumb(name) {
    const im = imgByName(name);
    return im ? h('img', { src: '/' + im.thumb, alt: im.alt ? toField(im.alt) : name, loading: 'lazy' }) : h('span', { class: 'thumb--missing' }, 'Sin foto');
  }
  function imageSlot(value, onPick) {
    return h('div', { class: 'imgslot' }, h('div', { class: 'imgslot__img' }, thumb(value)),
      h('div', {}, h('p', { class: 'small muted' }, toField(imgByName(value)?.alt) || value),
        h('button', { type: 'button', class: 'btn btn--ghost btn--sm', onclick: async () => { const n = await pickImages(1); if (n) onPick(n[0]); } }, svgIcon('image'), 'Cambiar foto')));
  }
  function imageList(f, read, write) {
    const wrap = h('div', { class: 'imglist' });
    let dragFrom = null;
    const draw = () => {
      const arr = read() || [];
      fill(wrap, ...arr.map((n, i) => h('figure', { class: 'imglist__item', draggable: true, title: 'Arrastra para cambiar el orden',
        ondragstart: () => { dragFrom = i; }, ondragover: (e) => e.preventDefault(),
        ondrop: (e) => { e.preventDefault(); if (dragFrom == null || dragFrom === i) return; const a = [...read()]; const [m] = a.splice(dragFrom, 1); a.splice(i, 0, m); dragFrom = null; write(a); draw(); } },
        thumb(n), h('span', { class: 'imglist__num' }, i + 1),
        h('div', { class: 'imglist__tools' },
          h('button', { type: 'button', title: 'Cambiar', 'aria-label': 'Cambiar foto ' + (i + 1), onclick: async () => { const p = await pickImages(1); if (p) { const a = [...read()]; a[i] = p[0]; write(a); draw(); } } }, svgIcon('image')),
          !f.fixed && h('button', { type: 'button', title: 'Quitar', 'aria-label': 'Quitar foto ' + (i + 1), disabled: arr.length <= (f.min || 0), onclick: () => { const a = [...read()]; a.splice(i, 1); write(a); draw(); } }, svgIcon('x'))))),
        !f.fixed && (!f.max || arr.length < f.max) && h('button', { type: 'button', class: 'imglist__add', onclick: async () => { const p = await pickImages(f.max ? f.max - arr.length : 20); if (p) { write([...read(), ...p]); draw(); } } }, svgIcon('plus'), 'Añadir fotos'));
    };
    draw(); return wrap;
  }

  // Biblioteca: elegir una o varias fotos, o subir nuevas.
  function pickImages(max = 1) {
    return new Promise((resolve) => {
      const chosen = [];
      const grid = h('div', { class: 'library__grid' });
      const search = h('input', { type: 'search', placeholder: 'Buscar por descripción o nombre…', oninput: () => draw() });
      const done = h('button', { type: 'button', class: 'btn btn--primary', disabled: true, onclick: () => { d.close(); resolve(chosen.length ? chosen : null); } }, max === 1 ? 'Usar esta foto' : 'Añadir las seleccionadas');
      const draw = () => {
        const q = search.value.toLowerCase();
        fill(grid, ...state.meta.images.filter(i => !q || (i.name + ' ' + toField(i.alt)).toLowerCase().includes(q)).map(i => h('button', { type: 'button', class: 'library__item' + (chosen.includes(i.name) ? ' is-on' : ''), title: toField(i.alt) || i.name, onclick: () => {
          const k = chosen.indexOf(i.name);
          if (k >= 0) chosen.splice(k, 1); else { if (max === 1) chosen.length = 0; if (chosen.length < max) chosen.push(i.name); }
          done.disabled = !chosen.length; draw();
        } }, h('img', { src: '/' + i.thumb, alt: '', loading: 'lazy' }), i.uploaded && h('span', { class: 'badge' }, 'Subida'), chosen.includes(i.name) && h('span', { class: 'library__check' }, max === 1 ? '✓' : chosen.indexOf(i.name) + 1))));
      };
      const up = uploader(async (img) => { chosen.length = max === 1 ? 0 : chosen.length; chosen.push(img.name); done.disabled = false; draw(); });
      const d = h('dialog', { class: 'dialog dialog--wide library' },
        h('div', { class: 'library__head' }, h('h2', {}, max === 1 ? 'Elige una foto' : 'Elige fotos'), search, up),
        grid,
        h('div', { class: 'dialog__actions' }, h('button', { type: 'button', class: 'btn btn--ghost', onclick: () => { d.close(); resolve(null); } }, 'Cancelar'), done));
      d.addEventListener('close', () => { d.remove(); resolve(null); });
      document.body.append(d); d.showModal(); draw(); search.focus();
    });
  }

  // Sube una foto: se redimensiona en el navegador a WebP (1600, 1024 y 640 px) para que la web siga siendo ligera.
  function uploader(onDone) {
    const input = h('input', { type: 'file', accept: 'image/jpeg,image/png,image/webp', hidden: true, multiple: true, onchange: async () => {
      for (const file of input.files) {
        if (file.size > 30 * 1024 * 1024) { toast(`«${file.name}» pesa demasiado (máximo 30 MB).`, 'error'); continue; }
        const alt = await askText('Describe la foto', 'Una frase corta sobre lo que se ve (se usa para buscadores y personas con discapacidad visual). Ejemplo: «Excavadora cargando tierra en un camión».', file.name.replace(/\.[^.]+$/, '').replace(/[-_]/g, ' '));
        if (alt == null) continue;
        btn.disabled = true; btn.lastChild.textContent = 'Subiendo…';
        await save(); // primero se guarda lo que esté pendiente
        try {
          const data = await resize(file);
          const r = await api('/api/images', { method: 'POST', data: { ...data, name: alt, alt } });
          state.meta.images.push(r.image);
          state.content.images.uploads = r.content.images.uploads; state.content.images.alt[r.image.name] = r.content.images.alt[r.image.name];
          state.draft = true; updateStatus();
          toast('Foto subida.'); await onDone(r.image);
        } catch (e) { toast(e.message, 'error'); }
        btn.disabled = false; btn.lastChild.textContent = 'Subir fotos';
      }
      input.value = '';
    } });
    const btn = h('button', { type: 'button', class: 'btn btn--primary btn--sm', onclick: () => input.click() }, svgIcon('upload'), h('span', {}, 'Subir fotos'));
    return h('span', {}, btn, input);
  }
  async function resize(file) {
    const bmp = await createImageBitmap(file);
    const enc = async (w) => {
      const scale = Math.min(1, w / bmp.width); const cw = Math.round(bmp.width * scale), ch = Math.round(bmp.height * scale);
      const c = document.createElement('canvas'); c.width = cw; c.height = ch;
      c.getContext('2d').drawImage(bmp, 0, 0, cw, ch);
      const blob = await new Promise(r => c.toBlob(r, 'image/webp', .82));
      if (!blob || blob.type !== 'image/webp') throw new Error('Este navegador no puede convertir fotos. Prueba con Chrome, Edge o Firefox.');
      return { data: await new Promise(r => { const fr = new FileReader(); fr.onload = () => r(fr.result); fr.readAsDataURL(blob); }), w: cw, h: ch };
    };
    const full = await enc(1600), thumbI = await enc(640), mid = bmp.width > 1024 ? await enc(1024) : null;
    return { full: full.data, w: full.w, h: full.h, thumb: thumbI.data, tw: thumbI.w, th: thumbI.h, ...(mid ? { mid: mid.data, mw: mid.w, mh: mid.h } : {}) };
  }
  function askText(title, help, value) {
    return new Promise((resolve) => {
      const inp = h('input', { type: 'text', value, maxLength: 200 });
      const d = h('dialog', { class: 'dialog' }, h('h2', {}, title), h('p', { class: 'muted' }, help), inp,
        h('div', { class: 'dialog__actions' }, h('button', { type: 'button', class: 'btn btn--ghost', onclick: () => { d.close(); resolve(null); } }, 'Cancelar'),
          h('button', { type: 'button', class: 'btn btn--primary', onclick: () => { const v = inp.value.trim(); if (!v) { inp.focus(); return; } d.close(); resolve(v); } }, 'Aceptar')));
      d.addEventListener('close', () => { d.remove(); resolve(null); });
      document.body.append(d); d.showModal(); inp.select();
    });
  }

  /* Catálogo de animaciones de un servicio */
  function fxPicker(f) {
    const i = f.service; const s = state.content.services[i];
    const current = get(f.path) || 'none';
    const settings = h('div', { class: 'fx__settings' });
    const drawSettings = (kind) => {
      const fields = FX_FIELDS[kind];
      if (!fields) { fill(settings, ); return; }
      const base = `services.${i}.fxData.${kind}`;
      // Si la animación aún no tiene datos propios, se parte de los valores por defecto.
      const ensure = () => { if (!get(base)) { const def = FX_DEFAULTS[kind](s); const cur = {}; for (const fl of fields) cur[fl.k] = def[fl.k]; set(base, cur); } };
      const read = (k) => get(`${base}.${k}`) ?? FX_DEFAULTS[kind](s)[k];
      const write = (k, v) => { ensure(); set(`${base}.${k}`, v); };
      fill(settings, h('h3', {}, 'Ajustes de «' + FX.find(x => x.id === kind).name + '»'), ...fields.map(fl => {
        if (fl.type === 'text') return fieldWrap(fl, textInput(read(fl.k), v => write(fl.k, v)));
        if (fl.type === 'list') return fieldWrap(fl, listEditor(fl, () => read(fl.k), v => write(fl.k, v)));
        if (fl.type === 'rows') return fieldWrap(fl, rowsEditor(fl, () => read(fl.k), v => write(fl.k, v)));
        if (fl.type === 'images') return fieldWrap(fl, imageList(fl, () => read(fl.k), v => write(fl.k, v)));
        return null;
      }), kind === 'hud' && !(read('boxes') || []).length && h('p', { class: 'note' }, 'Añade recuadros y colócalos sobre los objetos de la foto principal. Ve ajustando las posiciones mirando la vista previa.'));
    };
    const cards = h('div', { class: 'fx' }, FX.map(x => h('button', { type: 'button', class: 'fx__card' + (x.id === current ? ' is-on' : ''), 'aria-pressed': String(x.id === current), onclick: (e) => {
      $$('.fx__card', cards).forEach(b => { b.classList.remove('is-on'); b.setAttribute('aria-pressed', 'false'); });
      e.currentTarget.classList.add('is-on'); e.currentTarget.setAttribute('aria-pressed', 'true');
      set(f.path, x.id); drawSettings(x.id);
    } }, h('span', { class: 'fx__icon' }, svgIcon(x.icon)), h('strong', {}, x.name), h('span', {}, x.desc))));
    drawSettings(current);
    return h('div', {}, cards, settings);
  }

  /* ---------- Herramientas ---------- */
  const TOOL_VIEWS = {
    images() {
      const grid = h('div', { class: 'photos' });
      const draw = () => fill(grid, ...state.meta.images.map(im => h('figure', { class: 'photos__item' },
        h('img', { src: '/' + im.thumb, alt: '', loading: 'lazy' }), im.uploaded && h('span', { class: 'badge' }, 'Subida'),
        h('figcaption', {}, h('label', { class: 'small muted' }, 'Descripción'),
          textArea(im.alt, (v) => { im.alt = v; state.content.images.alt[im.name] = v; changed(); })))));
      draw();
      return h('div', { class: 'tool' },
        h('div', { class: 'editor__head editor__head--row' }, h('div', {}, h('h1', {}, 'Fotos'), h('p', { class: 'muted' }, 'Todas las fotos disponibles. Sube fotos nuevas aquí o desde cualquier campo de foto. La descripción se lee en buscadores y lectores de pantalla.')),
          uploader(() => draw())),
        grid);
    },
    history() {
      const list = h('div', { class: 'history' }, h('p', { class: 'muted' }, 'Cargando…'));
      api('/api/history').then(({ list: items }) => {
        if (!items.length) { fill(list, h('p', { class: 'muted' }, 'Todavía no se ha publicado ningún cambio desde el panel.')); return; }
        fill(list, ...items.map((it, k) => h('div', { class: 'history__row' },
          h('div', {}, h('strong', {}, fmtDate(it.at)), h('span', { class: 'muted small' }, k === 0 ? ' · versión anterior a la última publicación' : ''), it.by && h('p', { class: 'small muted' }, 'Sustituida al publicar ' + it.by)),
          h('button', { type: 'button', class: 'btn btn--ghost btn--sm', onclick: async () => {
            if (!await confirmDialog('¿Recuperar esta versión?', 'Se cargará como borrador para que la revises en la vista previa. La web pública no cambia hasta que pulses «Publicar».', 'Recuperar')) return;
            await api('/api/history/restore', { method: 'POST', data: { id: it.id } });
            const c = await api('/api/content'); state.content = c.content; state.draft = true; state.meta = await api('/api/meta');
            toast('Versión recuperada como borrador.'); go('home');
          } }, 'Recuperar'))));
      }).catch(e => fill(list, h('p', { class: 'error' }, e.message)));
      return h('div', { class: 'tool' }, h('div', { class: 'editor__head' }, h('h1', {}, 'Historial'), h('p', { class: 'muted' }, 'Cada vez que se publica se guarda la versión anterior (las 50 últimas). Puedes recuperar cualquiera.')), list);
    },
    accounts() {
      const list = h('div', { class: 'history' });
      const load = () => api('/api/admins').then(({ list: items, me }) => fill(list, ...items.map(a => h('div', { class: 'history__row' },
        h('div', {}, h('strong', {}, a.name), h('span', { class: 'muted small' }, ' · ' + a.email + (a.id === me ? ' (tú)' : '')), h('p', { class: 'small muted' }, 'Último acceso: ' + (a.lastLogin ? fmtDate(a.lastLogin) : 'nunca'))),
        a.id !== me && h('button', { type: 'button', class: 'btn btn--ghost btn--sm', onclick: async () => {
          const pw = await askPassword(`Borrar la cuenta de ${a.name}`, 'Esa persona dejará de poder entrar en el panel. Escribe tu contraseña para confirmar.');
          if (!pw) return;
          try { await api('/api/admins/' + a.id, { method: 'DELETE', data: { myPassword: pw } }); toast('Cuenta borrada.'); load(); } catch (e) { toast(e.message, 'error'); }
        } }, 'Borrar')))));
      load();
      const nf = { name: h('input', { type: 'text', autocomplete: 'off' }), email: h('input', { type: 'email', autocomplete: 'off' }), password: h('input', { type: 'password', autocomplete: 'new-password' }), mine: h('input', { type: 'password', autocomplete: 'current-password' }) };
      const add = h('form', { class: 'card card--plain form', onsubmit: async (e) => {
        e.preventDefault();
        try { await api('/api/admins', { method: 'POST', data: { name: nf.name.value, email: nf.email.value, password: nf.password.value, myPassword: nf.mine.value } }); toast('Cuenta creada. Comparte la contraseña en persona, no por correo.'); e.target.reset(); load(); }
        catch (e2) { toast(e2.message, 'error'); }
      } }, h('h2', {}, 'Añadir una cuenta'), h('p', { class: 'muted small' }, 'Solo para personas del equipo que vayan a editar la web. Contraseña de al menos 12 caracteres, con letras y números.'),
        h('label', {}, 'Nombre', nf.name), h('label', {}, 'Correo', nf.email), h('label', {}, 'Contraseña de la nueva cuenta', nf.password), h('label', {}, 'Tu contraseña (para confirmar)', nf.mine),
        h('button', { class: 'btn btn--primary', type: 'submit' }, 'Crear cuenta'));
      const pf = { cur: h('input', { type: 'password', autocomplete: 'current-password' }), n1: h('input', { type: 'password', autocomplete: 'new-password' }), n2: h('input', { type: 'password', autocomplete: 'new-password' }) };
      const pass = h('form', { class: 'card card--plain form', onsubmit: async (e) => {
        e.preventDefault();
        if (pf.n1.value !== pf.n2.value) { toast('Las contraseñas nuevas no coinciden.', 'error'); return; }
        try { await api('/api/password', { method: 'POST', data: { current: pf.cur.value, password: pf.n1.value } }); state.csrf = null; renderLogin('Contraseña cambiada. Entra con la nueva.'); }
        catch (e2) { toast(e2.message, 'error'); }
      } }, h('h2', {}, 'Cambiar mi contraseña'), h('label', {}, 'Contraseña actual', pf.cur), h('label', {}, 'Nueva contraseña', pf.n1), h('label', {}, 'Repite la nueva', pf.n2),
        h('button', { class: 'btn btn--primary', type: 'submit' }, 'Cambiar contraseña'));
      return h('div', { class: 'tool' }, h('div', { class: 'editor__head' }, h('h1', {}, 'Cuentas'), h('p', { class: 'muted' }, 'Personas que pueden entrar en este panel. Es lo único que se guarda en la base de datos: no hay datos de clientes.')),
        list, h('div', { class: 'tool__cols' }, add, pass));
    },
  };
  function askPassword(title, text) {
    return new Promise((resolve) => {
      const inp = h('input', { type: 'password', autocomplete: 'current-password' });
      const d = h('dialog', { class: 'dialog' }, h('h2', {}, title), h('p', {}, text), inp,
        h('div', { class: 'dialog__actions' }, h('button', { type: 'button', class: 'btn btn--ghost', onclick: () => { d.close(); resolve(null); } }, 'Cancelar'),
          h('button', { type: 'button', class: 'btn btn--danger', onclick: () => { const v = inp.value; d.close(); resolve(v || null); } }, 'Confirmar')));
      d.addEventListener('close', () => { d.remove(); resolve(null); });
      document.body.append(d); d.showModal(); inp.focus();
    });
  }

  addEventListener('beforeunload', (e) => { if (state.dirty) { save(); e.preventDefault(); } });
  boot();
})();
