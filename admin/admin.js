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
    up: '<path d="m6 15 6-6 6 6"/>', play: '<path d="M8 5v14l11-7z"/>', down: '<path d="m6 9 6 6 6-6"/>', x: '<path d="M6 6l12 12M18 6 6 18"/>', plus: '<path d="M12 5v14M5 12h14"/>',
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
  const state = { admin: null, csrf: null, meta: null, content: null, published: null, draft: false, page: 'home', section: null, saving: null, dirty: false, device: 'desktop', showPreview: true };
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
        frame.onload = () => { try { linkPreview(frame); if (same) frame.contentWindow.scrollTo({ top: y, behavior: 'instant' }); focusPreview(!same || 'if-hidden'); } catch {} $('#preview-wrap')?.classList.remove('is-loading'); };
        frame.src = target + '?t=' + Date.now();
      } catch (e) { $('#preview-wrap')?.classList.remove('is-loading'); if (e.message !== 'sesión') toast(e.message, 'error'); }
    }, 150);
  }

  function linkPreview(frame) {
    const doc = frame.contentDocument;
    const st = doc.createElement('style');
    st.textContent = '[data-ed]{cursor:pointer}[data-ed]:hover{outline:3px dashed #7e9a34;outline-offset:-3px}[data-ed].is-editing{outline:3px solid #7e9a34;outline-offset:-3px}';
    doc.head.append(st);
    doc.addEventListener('click', (e) => {
      const el = e.target.closest('[data-ed]');
      if (!el && !e.target.closest('a')) return;
      e.preventDefault(); e.stopPropagation();
      if (!el) return;
      const [page, section] = el.dataset.ed.split('/');
      if (pages().find(p => p.id === page)?.sections?.some(s => s.id === section)) go(page, section);
    }, true);
  }
  function focusPreview(scroll = true) {
    const doc = (() => { try { return $('#preview-frame').contentDocument; } catch { return null; } })();
    if (!doc) return;
    doc.querySelectorAll('.is-editing').forEach(e => e.classList.remove('is-editing'));
    const sec = currentSection(); if (!sec) return;
    const el = doc.querySelector(`[data-ed="${sec.ed || state.page + '/' + sec.id}"]`); if (!el) return;
    el.classList.add('is-editing');
    const box = el.getBoundingClientRect(), away = box.bottom < 90 || box.top > doc.defaultView.innerHeight - 90;
    if (scroll === true || (scroll && away)) { const top = el.getBoundingClientRect().top + doc.defaultView.scrollY - 90; doc.defaultView.scrollTo({ top, behavior: 'instant' }); }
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
    route: () => ({ from: 'TOLEDO', to: 'OBRA', chip: 'Carga → obra', chipStrong: 'Carga entregada' }),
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

  /* ---------- Qué se puede editar en cada página ----------
     Cada página se divide en apartados, en el mismo orden en que se ven en la web.
     `id` coincide con la marca data-ed que pone tools/build.mjs en la vista previa («página/apartado»). */
  const HIDDEN_ICONS = ['menu', 'close', 'left', 'right', 'pause', 'moon', 'sun', 'arrow'];
  const ICON_LIST = () => Object.keys(state.meta.icons).filter(n => !HIDDEN_ICONS.includes(n) && !(n in state.meta.social));
  const show = (k) => ({ path: `home.show.${k}`, type: 'toggle', label: 'Mostrar este bloque en la portada' });
  const head = (p, extra = []) => [{ path: `${p}.eyebrow`, type: 'text', label: 'Antetítulo', help: 'Línea pequeña en verde encima del título.' }, { path: `${p}.title`, type: 'text', label: 'Título' }, ...extra];
  const seo = (p) => ({ id: 'seo', title: 'Buscadores (Google)', help: 'Cómo se presenta esta página en los resultados de búsqueda. No se ve dentro de la web.', fields: [
    { path: `${p}.seo.title`, type: 'text', label: 'Título en Google', help: 'Mejor de menos de 60 letras, con el servicio y la zona.' },
    { path: `${p}.seo.desc`, type: 'textarea', label: 'Descripción en Google', help: 'Una o dos frases, de unas 150 letras.' },
  ] });
  const ctaFields = [{ path: 'cta.title', type: 'text', label: 'Título' }, { path: 'cta.text', type: 'textarea', label: 'Texto' }];
  const homePage = {
    id: 'home', group: 'Páginas', label: 'Inicio', icon: 'home', preview: 'index.html',
    sections: [
      { id: 'hero', title: 'Cabecera', help: 'Lo primero que se ve: titular, botones y anillo de fotos.', fields: [
        { path: 'home.eyebrow', type: 'text', label: 'Antetítulo', help: 'Línea pequeña en verde encima del titular.' },
        { path: 'home.title', type: 'text', label: 'Titular' },
        { path: 'home.accent', type: 'accent', source: 'home.title', label: 'Palabras en verde', help: 'Pulsa las palabras del titular que quieres resaltar.' },
        { path: 'home.lead', type: 'textarea', label: 'Texto de presentación' },
        { path: 'home.ctaPrimary', type: 'text', label: 'Botón de WhatsApp' },
        { path: 'home.ctaSecondary', type: 'text', label: 'Botón secundario' },
        { path: 'home.note', type: 'text', label: 'Nota bajo los botones' },
        { path: 'home.ring', type: 'images', label: 'Fotos del anillo giratorio', help: 'Ocho fotos que giran a la derecha. Arrastra para cambiar el orden.', fixed: 8 },
      ] },
      { id: 'perks', title: 'Ventajas', help: 'Franja azul con cuatro ventajas (seguridad, puntualidad…).', fields: [
        show('perks'),
        { path: 'home.perks', type: 'rows', label: 'Ventajas', cols: [{ type: 'icon', label: 'Icono' }, { type: 'text', label: 'Texto destacado' }, { type: 'text', label: 'Texto pequeño' }], fixed: 4 },
      ] },
      { id: 'services', title: 'Servicios', help: 'Título del bloque y tarjetas de los servicios.', fields: [
        show('services'), ...head('home.servicesHead'), { path: 'home.servicesHead.lead', type: 'textarea', label: 'Texto' },
        { path: 'home.servicesHead.tag', type: 'text', label: 'Etiqueta de la tarjeta grande' }, { path: 'home.servicesHead.more', type: 'text', label: 'Enlace de las tarjetas' },
        { note: 'La foto y el texto de cada tarjeta se cambian aquí:' }, { type: 'serviceLinks', section: 'card' },
        { note: 'Para ordenar u ocultar servicios:' }, { type: 'link', to: ['header', 'menu'], label: 'Ir a Cabecera y menú' },
      ] },
      { id: 'star', title: 'Especialistas en derribos', help: 'Bloque con foto, vídeo, texto y lista de trabajos.', fields: [
        show('star'), ...head('home.star'), { path: 'home.star.lead', type: 'textarea', label: 'Texto informativo' },
        { path: 'home.star.list', type: 'list', label: 'Lista con marcas verdes', min: 1, max: 8 },
        { path: 'home.star.button', type: 'text', label: 'Texto del botón' },
        { path: 'home.star.image', type: 'image', label: 'Foto grande' }, { path: 'home.star.video', type: 'video', label: 'Vídeo pequeño sobre la foto', optional: true },
      ] },
      { id: 'steps', title: 'Cómo trabajamos', help: 'Los cuatro pasos, desde la primera llamada hasta el final.', fields: [
        show('steps'), ...head('steps'),
        { path: 'steps.items', type: 'rows', label: 'Pasos', cols: [{ type: 'icon', label: 'Icono' }, { type: 'text', label: 'Paso' }, { type: 'textarea', label: 'Descripción' }], fixed: 4 },
      ] },
      { id: 'gallery', title: 'Nuestro trabajo, en imágenes', help: 'Cinta de fotos que se desplaza sola.', fields: [
        show('gallery'), ...head('home.gallery'), { path: 'home.gallery.lead', type: 'text', label: 'Texto' },
        { path: 'home.gallery.photos', type: 'images', label: 'Fotos de la cinta', min: 4, max: 20 },
      ] },
      { id: 'coverage', title: 'Cobertura', help: 'Bloque oscuro con el radar y las zonas de trabajo.', fields: [
        show('coverage'), ...head('coverage'), { path: 'coverage.text', type: 'textarea', label: 'Texto', help: 'Este texto también sale en la página de Contacto.' },
        { path: 'coverage.zones', type: 'list', label: 'Zonas', min: 1, max: 10 }, { path: 'coverage.button', type: 'text', label: 'Texto del botón' },
        { path: 'coverage.message', type: 'textarea', label: 'Mensaje de WhatsApp', help: 'Lo que aparece escrito cuando el cliente pulsa el botón.' },
      ] },
      { id: 'cta', ed: 'cta/texto', title: 'Llamada final', help: 'Recuadro «¿Tienes una obra en mente?».', fields: [show('cta'), ...ctaFields, { note: 'El texto es el mismo en todas las páginas: si lo cambias aquí, cambia en todas.' }] },
      { id: 'intro', title: 'Animación inicial', help: 'Presentación de unos 3 segundos al entrar en la web.', fields: [
        { path: 'home.intro.claim', type: 'list', label: 'Palabras bajo el logo', fixed: 3 },
        { path: 'home.intro.tiles', type: 'images', label: 'Mosaico de fotos', help: 'Quince fotos que forman el mosaico de fondo.', fixed: 15 },
        { action: 'intro' },
      ] },
      seo('home'),
    ],
  };
  const servicePage = (s, i) => {
    const p = `services.${i}`;
    return {
      id: s.slug, group: 'Servicios', label: toField(s.nav) + (s.hidden ? ' (oculto)' : ''), icon: s.icon, preview: `${s.slug}.html`,
      sections: [
        { id: 'hero', title: 'Cabecera', help: 'Parte superior, con la foto grande y el texto encima.', fields: [
          { path: `${p}.title`, type: 'text', label: 'Título', help: 'También se usa en las tarjetas y en el pie.' },
          { path: `${p}.claim`, type: 'text', label: 'Antetítulo' }, { path: `${p}.lead`, type: 'textarea', label: 'Texto de presentación' },
          { path: `${p}.hero`, type: 'image', label: 'Foto de fondo' },
          { path: `${p}.design.align`, type: 'align', label: 'Posición del texto' },
          { path: `${p}.design`, type: 'focus', image: `${p}.hero`, label: 'Encuadre de la foto', help: 'Pulsa sobre la parte de la foto que siempre debe verse (en móvil se recorta más).' },
          { path: `${p}.design.shade`, type: 'range', min: 30, max: 130, step: 5, unit: '%', label: 'Oscurecer la foto', help: 'Más oscuro hace el texto más legible; más claro deja ver mejor la foto.' },
          { path: `${p}.msg`, type: 'textarea', label: 'Mensaje de WhatsApp', help: 'Lo que aparece escrito cuando el cliente pulsa «Pedir presupuesto».' },
        ] },
        { id: 'fx', ed: `${s.slug}/hero`, title: 'Animación de entrada', help: 'Elige una animación del catálogo y adapta sus textos y fotos.', fields: [
          { path: `${p}.design.fx`, type: 'fx', service: i },
        ] },
        { id: 'about', title: 'Qué hacemos', help: 'Explicación del servicio, foto y a quién va dirigido.', fields: [
          { path: `${p}.aboutTitle`, type: 'text', label: 'Título' }, { path: `${p}.about`, type: 'list', item: 'textarea', label: 'Párrafos', max: 5, min: 1 },
          { path: `${p}.aboutImg`, type: 'image', label: 'Foto' }, { path: `${p}.design.aboutSide`, type: 'side', label: 'Lado de la foto' },
          { path: `${p}.forWho`, type: 'list', label: 'Para quién', help: 'Etiquetas cortas.', max: 8 },
        ] },
        { id: 'includes', title: 'Qué incluye', help: 'Tarjetas con icono de lo que entra en el servicio.', fields: [
          { path: `${p}.features`, type: 'rows', label: 'Tarjetas', cols: [{ type: 'icon', label: 'Icono' }, { type: 'text', label: 'Título' }, { type: 'textarea', label: 'Descripción' }], blank: ['check', 'Nuevo apartado', 'Descripción'], max: 9 },
        ] },
        { id: 'process', title: 'Cómo trabajamos', help: 'Los pasos de este servicio.', fields: [
          { path: `${p}.processTitle`, type: 'text', label: 'Título' },
          { path: `${p}.process`, type: 'rows', label: 'Pasos', cols: [{ type: 'text', label: 'Paso' }, { type: 'textarea', label: 'Descripción' }], blank: ['Nuevo paso', 'Descripción'], max: 7, min: 2 },
        ] },
        { id: 'gallery', title: 'Galería de fotos', help: 'Si la dejas sin fotos, el bloque no sale en la web.', fields: [
          { path: `${p}.galleryTitle`, type: 'text', label: 'Título' }, { path: `${p}.galleryText`, type: 'text', label: 'Texto' },
          { path: `${p}.photos`, type: 'images', label: 'Fotos', help: 'La primera sale más grande. Arrastra para cambiar el orden.', max: 16 },
        ] },
        { id: 'videos', title: 'Vídeos', help: 'Si lo dejas sin vídeos, el bloque no sale en la web.', fields: [
          { path: `${p}.videos`, type: 'rows', label: 'Vídeos', cols: [{ type: 'video', label: 'Vídeo' }, { type: 'text', label: 'Texto que se lee encima' }], pick: 'video', max: 6 },
        ] },
        { id: 'faq', title: 'Preguntas frecuentes', help: 'Añade aquí lo que más os preguntan los clientes.', fields: [
          { path: `${p}.faq`, type: 'rows', label: 'Preguntas', cols: [{ type: 'text', label: 'Pregunta' }, { type: 'textarea', label: 'Respuesta', help: 'Para enlazar otra página: <a href="contacto.html">texto</a>' }], blank: ['¿Nueva pregunta?', 'Respuesta'], max: 10 },
        ] },
        { id: 'card', title: 'Menú y tarjeta', help: 'Cómo se ve este servicio en el menú y en las tarjetas de la portada.', fields: [
          { path: `${p}.hidden`, type: 'toggle', invert: true, label: 'Mostrar este servicio en la web', help: 'Si lo apagas, no sale en el menú, las tarjetas ni el pie. Su página solo se abre con el enlace directo.' },
          { path: `${p}.nav`, type: 'text', label: 'Nombre en el menú', help: 'Corto, para que quepa.' },
          { path: `${p}.short`, type: 'textarea', label: 'Resumen de la tarjeta' }, { path: `${p}.card`, type: 'image', label: 'Foto de la tarjeta' },
          { path: `${p}.icon`, type: 'icon', label: 'Icono en este panel' },
        ] },
        seo(p),
        { id: 'others', link: ['serviceTexts', 'titulos'], title: 'Títulos comunes', help: '«Qué hacemos», «Qué incluye», «Lo que más nos preguntan»… Son iguales en todos los servicios.' },
      ],
    };
  };
  const T = (k, label) => ({ path: `serviceTexts.${k}`, type: 'text', label });
  const contactPage = { id: 'contact', group: 'Páginas', label: 'Contacto', icon: 'chat', preview: 'contacto.html', sections: [
    { id: 'hero', title: 'Cabecera', help: 'Título y texto de la página.', fields: [...head('contactPage'), { path: 'contactPage.lead', type: 'textarea', label: 'Texto' }] },
    { id: 'cards', title: 'Formas de contacto', help: 'Tarjetas de WhatsApp, teléfono, correos y zona de trabajo.', fields: [
      { path: 'contactPage.waTitle', type: 'text', label: 'Título de WhatsApp' }, { path: 'contactPage.waText', type: 'text', label: 'Texto junto al número de WhatsApp' },
      { path: 'contactPage.phoneTitle', type: 'text', label: 'Título del teléfono' }, { path: 'contactPage.mailTitle', type: 'text', label: 'Título del primer correo' }, { path: 'contactPage.mailTTitle', type: 'text', label: 'Título del segundo correo' },
      { path: 'contactPage.zoneTitle', type: 'text', label: 'Título de la zona' }, { path: 'contactPage.zoneText', type: 'text', label: 'Texto de la zona' }, { path: 'contactPage.coverageTitle', type: 'text', label: 'Título de cobertura' },
      { note: 'Los números y correos se cambian en Datos de empresa.' }, { type: 'link', to: ['company', 'contacto'], label: 'Ir a Datos de empresa' }, { type: 'link', to: ['home', 'coverage'], label: 'Ir al texto de Cobertura' },
    ] },
    { id: 'form', title: 'Asistente de consulta', help: 'Recuadro que prepara el mensaje del cliente. No guarda datos.', fields: [
      { path: 'contactPage.formEyebrow', type: 'text', label: 'Antetítulo' }, { path: 'contactPage.formTitle', type: 'text', label: 'Título' },
    ] },
    seo('contactPage'),
  ] };
  const commonPages = [
    { id: 'header', group: 'Toda la web', label: 'Cabecera y menú', icon: 'grid', preview: 'index.html', sections: [
      { id: 'topbar', title: 'Barra superior', help: 'Línea fina de arriba, con la zona, el teléfono y el correo.', fields: [
        { path: 'header.topbar', type: 'text', label: 'Texto de la izquierda' }, { note: 'El teléfono y el correo salen de Datos de empresa.' }, { type: 'link', to: ['company', 'contacto'], label: 'Ir a Datos de empresa' },
      ] },
      { id: 'menu', title: 'Menú', help: 'Orden de los servicios, cuáles se ven y botón de presupuesto.', fields: [
        { type: 'serviceOrder', label: 'Servicios', help: 'Usa las flechas para cambiar el orden y el interruptor para mostrar u ocultar.' },
        { path: 'header.button', type: 'text', label: 'Botón del menú' }, { path: 'header.message', type: 'textarea', label: 'Mensaje general de WhatsApp', help: 'Lo que aparece escrito al pulsar los botones de WhatsApp que no son de un servicio concreto.' },
      ] },
    ] },
    { id: 'footer', group: 'Toda la web', label: 'Pie de página', icon: 'layers', preview: 'index.html', sections: [
      { id: 'marca', title: 'Texto y redes sociales', help: 'Primera columna: descripción, lema e iconos de redes.', fields: [
        { path: 'footer.text', type: 'textarea', label: 'Descripción' }, { path: 'footer.motto', type: 'text', label: 'Lema' },
        { path: 'footer.socialTitle', type: 'text', label: 'Título de las redes' },
        { path: 'footer.social', type: 'rows', label: 'Redes sociales', help: 'Sin ninguna red, este apartado no sale en la web. Pega la dirección completa del perfil.', cols: [{ type: 'social', label: 'Red' }, { type: 'url', label: 'Dirección del perfil' }], blank: ['instagram', ''], max: 6 },
      ] },
      { id: 'servicios', title: 'Columna de servicios', help: 'La lista se rellena sola con los servicios visibles.', fields: [
        { path: 'footer.servicesTitle', type: 'text', label: 'Título de la columna' }, { type: 'link', to: ['header', 'menu'], label: 'Ordenar u ocultar servicios' },
      ] },
      { id: 'enlaces', title: 'Columna de enlaces', help: 'Enlaces a otras páginas.', fields: [
        { path: 'footer.linksTitle', type: 'text', label: 'Título de la columna' },
        { path: 'footer.links', type: 'rows', label: 'Enlaces', cols: [{ type: 'text', label: 'Texto' }, { type: 'page', label: 'Página o dirección' }], blank: ['Contacto', 'contacto.html'], max: 8 },
      ] },
      { id: 'contacto', title: 'Columna de contacto', help: 'Teléfono, correos y zona de trabajo.', fields: [
        { path: 'footer.contactTitle', type: 'text', label: 'Título de la columna' }, { path: 'footer.zone', type: 'text', label: 'Zona de trabajo', help: 'Si lo dejas vacío, no sale.' },
        { type: 'link', to: ['company', 'contacto'], label: 'Cambiar teléfono y correos' },
      ] },
    ] },
    { id: 'cta', group: 'Toda la web', label: 'Llamada final', icon: 'phone', preview: 'index.html', sections: [
      { id: 'texto', title: 'Texto del recuadro', help: 'Recuadro «¿Tienes una obra en mente?» que cierra las páginas.', fields: ctaFields },
    ] },
    { id: 'serviceTexts', group: 'Toda la web', label: 'Títulos de servicios', icon: 'doc', preview: 'derribos-demoliciones.html', sections: [
      { id: 'titulos', ed: 'derribos-demoliciones/about', title: 'Títulos de los bloques', help: 'Textos que se repiten en las páginas de todos los servicios.', fields: [
        T('heroButton', 'Botón de la cabecera'), T('aboutEyebrow', 'Bloque «Qué hacemos»'), T('forWhoTitle', 'Título de «Para quién»'), T('includesEyebrow', 'Bloque «Qué incluye»'), T('includesTitle', 'Título de «Qué incluye»'), T('includesButton', 'Botón de «Qué incluye»'),
        T('processEyebrow', 'Bloque de los pasos'), T('galleryEyebrow', 'Bloque de la galería'), T('videosEyebrow', 'Bloque de vídeos'), T('videosTitle', 'Título de vídeos'),
      ] },
      { id: 'preguntas', ed: 'derribos-demoliciones/faq', title: 'Textos de las preguntas', help: 'Lo que acompaña a la lista de preguntas frecuentes.', fields: [T('faqEyebrow', 'Antetítulo'), T('faqTitle', 'Título'), T('faqText', 'Texto'), T('faqButton', 'Botón')] },
      { id: 'otros', title: 'Otros servicios', help: 'Bloque que enlaza con otros servicios al final.', fields: [T('othersEyebrow', 'Antetítulo'), T('othersTitle', 'Título')] },
    ] },
    { id: 'company', group: 'Toda la web', label: 'Datos de empresa', icon: 'building', preview: 'contacto.html', sections: [
      { id: 'contacto', ed: 'contact/cards', title: 'Teléfono y correos', help: 'Se usan en toda la web: cabecera, pie, Contacto y botones.', fields: [
        { path: 'company.phone', type: 'text', label: 'Teléfono (como se lee)', help: 'Ejemplo: +34 650 608 786' },
        { path: 'company.tel', type: 'text', label: 'Teléfono para llamar', help: 'Solo números, con +34 delante. Ejemplo: +34650608786' },
        { path: 'company.wa', type: 'text', label: 'Número de WhatsApp', help: 'Solo números, con 34 delante y sin +. Ejemplo: 34650608786' },
        { path: 'company.mail', type: 'text', label: 'Correo de servicios' }, { path: 'company.mailT', type: 'text', label: 'Correo de transportes' },
        { path: 'company.contact', type: 'text', label: 'Persona de contacto' },
      ] },
      { id: 'legal', title: 'Datos fiscales', help: 'La razón social y el NIF salen en el pie. La dirección solo sale en los textos legales.', fields: [
        { path: 'company.legal', type: 'text', label: 'Razón social' }, { path: 'company.nif', type: 'text', label: 'NIF' },
        { path: 'company.street', type: 'text', label: 'Domicilio fiscal' }, { path: 'company.cp', type: 'text', label: 'Código postal' },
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
  const pages = () => [homePage, contactPage, ...state.content.services.map(servicePage), ...commonPages, ...TOOLS];
  const currentPage = () => pages().find(p => p.id === state.page) || homePage;
  const currentSection = () => currentPage().sections?.find(s => s.id === state.section) || null;
  const imgByName = (n) => state.meta.images.find(i => i.name === n);
  const videoName = (path) => String(path || '').split('/').pop().replace(/\.mp4$/, '').replace(/-/g, ' ').replace(/^./, c => c.toUpperCase());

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
    const nav = h('nav', { class: 'side', id: 'side', 'aria-label': 'Secciones del panel' });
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
    stageObserver.disconnect(); stageObserver.observe($('.preview__stage'));
    renderNav();
    renderPage();
    updateStatus();
    if (!currentPage().tool) refreshPreview();
  }
  function renderNav() {
    const box = h('div', { class: 'side__list' });
    const item = (p, sec) => h('button', { type: 'button', class: (sec ? 'side__sub' : 'side__item') + ((sec ? sec.id === state.section : p.id === state.page && !state.section) ? ' is-active' : p.id === state.page && !sec ? ' is-open' : ''),
      'aria-current': p.id === state.page && (sec ? sec.id === state.section : !state.section) ? 'page' : null, onclick: () => go(p.id, sec?.id) }, !sec && svgIcon(p.icon), h('span', {}, sec ? sec.title : p.label));
    const draw = () => {
      const q = norm(search.value.trim());
      if (q.length > 1) {
        const hits = pages().filter(p => p.sections).flatMap(p => p.sections.filter(s => s.fields && norm(sectionText(p, s)).includes(q)).map(s => [p, s]));
        fill(box, h('p', { class: 'side__group' }, hits.length ? 'Resultados' : 'Nada con ese texto'), hits.slice(0, 30).map(([p, s]) => h('button', { type: 'button', class: 'side__item side__hit', onclick: () => go(p.id, s.id) }, h('span', {}, s.title, h('small', {}, p.label)))));
        return;
      }
      let group = '';
      fill(box, pages().map(p => [p.group !== group && h('p', { class: 'side__group' }, group = p.group), item(p),
        p.id === state.page && p.sections && h('div', { class: 'side__subs' }, p.sections.filter(s => !s.link).map(s => item(p, s)))]));
    };
    const search = h('input', { type: 'search', class: 'side__search', placeholder: '¿Qué quieres cambiar?', 'aria-label': 'Buscar un texto o apartado', oninput: draw });
    fill($('#side'), search, box); draw();
  }
  const norm = (t) => String(t).normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase();
  // Texto en el que busca el buscador: título del apartado, nombres de los campos y contenido actual.
  const sectionText = (p, s) => [p.label, s.title, s.help, ...s.fields.flatMap(f => [f.label, f.path && !f.path.endsWith('.design') && JSON.stringify(get(f.path) ?? '')])].filter(Boolean).join(' ');
  function go(id, section = null) {
    save();
    const same = state.page === id && !currentPage().tool;
    state.page = id; state.section = section;
    if (same) { renderNav(); renderPage(); focusPreview(); } else renderShell();
    $('#editor').scrollTop = 0;
  }
  // En modo ordenador la web se dibuja a 1280 px de ancho y se reduce para que quepa.
  function fitPreview() {
    const f = $('#preview-frame'), st = $('.preview__stage'); if (!f || !st) return;
    const k = state.device === 'desktop' ? Math.min(1, st.clientWidth / 1280) : 1;
    f.style.cssText = k < 1 ? `width:1280px;height:${st.clientHeight / k}px;transform:scale(${k})` : '';
  }
  const stageObserver = new ResizeObserver(fitPreview);
  function device(d) { state.device = d; $('#preview-frame').className = 'device-' + d; fitPreview(); setTimeout(() => focusPreview(), 300); $$('.seg button').forEach((b, i) => b.classList.toggle('is-on', (i === 0) === (d === 'desktop'))); }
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

  /* ---------- Página del editor ----------
     Sin apartado elegido se ve la lista de bloques de la página; con uno elegido, solo sus campos. */
  function renderPage() {
    const p = currentPage(), sec = currentSection();
    const ed = $('#editor');
    if (p.tool) { ed.replaceChildren(TOOL_VIEWS[p.id]()); return; }
    if (!sec) {
      fill(ed,
        h('div', { class: 'editor__head' }, h('h1', {}, p.label), h('p', { class: 'muted' }, 'Elige el bloque que quieres cambiar. Están en el mismo orden que en la web. También puedes pulsar directamente sobre la vista previa.')),
        h('div', { class: 'blocks' }, p.sections.map((s, i) => h('button', { type: 'button', class: 'block', onclick: () => s.link ? go(...s.link) : go(p.id, s.id) },
          h('span', { class: 'block__num' }, i + 1), h('span', { class: 'block__text' }, h('strong', {}, s.title), h('span', {}, s.help)),
          s.fields?.some(f => f.type === 'toggle' && !toggleOn(f)) && h('span', { class: 'block__off' }, 'Oculto'), svgIcon('right')))));
      return;
    }
    const list = p.sections.filter(s => !s.link), k = list.indexOf(sec);
    const jump = (s, dir) => s ? h('button', { type: 'button', class: 'btn btn--ghost btn--sm', onclick: () => go(p.id, s.id) }, dir < 0 && svgIcon('left'), s.title, dir > 0 && svgIcon('right')) : h('span');
    fill(ed,
      h('div', { class: 'crumbs' }, h('button', { type: 'button', onclick: () => go(p.id) }, svgIcon('left'), 'Todos los bloques de ' + p.label)),
      h('div', { class: 'editor__head' }, h('h1', {}, sec.title), h('p', { class: 'muted' }, sec.help)),
      h('div', { class: 'card card--plain card__fields' }, sec.fields.map(renderField)),
      h('div', { class: 'jump' }, jump(list[k - 1], -1), jump(list[k + 1], 1)));
  }

  const toggleOn = (f) => f.invert ? !get(f.path) : get(f.path) !== false;
  const fieldWrap = (f, control, extraClass = '') => h('div', { class: 'field ' + extraClass },
    f.label && h('span', { class: 'field__label' }, f.label), f.help && h('p', { class: 'field__help' }, f.help), control);

  function switchBox(on, label, onChange) {
    return h('label', { class: 'switch' }, h('input', { type: 'checkbox', role: 'switch', checked: on, onchange: (e) => onChange(e.target.checked) }), h('span', { class: 'switch__track' }), h('span', {}, label));
  }
  const pageLink = (page, section, label) => h('button', { type: 'button', class: 'btn btn--ghost btn--sm', onclick: () => go(page, section) }, label, svgIcon('right'));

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
    toggle: (f) => h('div', { class: 'field' }, switchBox(toggleOn(f), f.label, (on) => { set(f.path, f.invert ? !on : on); renderNav(); }), f.help && h('p', { class: 'field__help' }, f.help)),
    video: (f) => fieldWrap(f, videoSlot(get(f.path), v => { set(f.path, v); renderPage(); }, f.optional)),
    link: (f) => pageLink(...f.to, f.label),
    serviceLinks: (f) => h('div', { class: 'chips' }, state.content.services.map(s => pageLink(s.slug, f.section, toField(s.nav)))),
    serviceOrder: (f) => {
      const wrap = h('div', { class: 'list' });
      const write = (a) => { set('services', a); renderNav(); };
      const draw = () => { const arr = state.content.services; fill(wrap, arr.map((s, i) => h('div', { class: 'list__row list__row--box' },
        switchBox(!s.hidden, toField(s.nav), (on) => { set(`services.${i}.hidden`, !on); renderNav(); }), rowTools({ fixed: true }, arr, i, () => state.content.services, write, draw)))); };
      draw(); return fieldWrap(f, wrap);
    },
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
              : c.type === 'video' ? videoSlot(v, (x) => { upd(j, x); draw(); })
              : c.type === 'social' ? selectInput(Object.entries(state.meta.social), v, (x) => upd(j, x))
              : c.type === 'page' ? pageInput(v, (x) => upd(j, x))
              : c.type === 'url' ? textInput(v, (x) => upd(j, x.trim()), { type: 'url', placeholder: 'https://' })
              : textInput(v, (x) => upd(j, x));
            return h('div', { class: 'rows__cell rows__cell--' + c.type }, h('span', { class: 'rows__label' }, c.label), c.help && h('span', { class: 'field__help' }, c.help), ctl);
          })),
          rowTools(f, arr, i, read, write, draw));
      }), !f.fixed && (!f.max || arr.length < f.max) && h('button', { type: 'button', class: 'btn btn--ghost btn--sm', onclick: async () => { let row = clone(f.blank || []); if (f.pick === 'video') { const v = await pickVideo(); if (!v) return; row = [v, videoName(v)]; } write([...clone(read() || []), row]); draw(); } }, svgIcon('plus'), 'Añadir'));
    };
    draw(); return wrap;
  }

  function selectInput(opts, value, onPick) { return h('select', { onchange: (e) => onPick(e.target.value) }, opts.map(([v, l]) => h('option', { value: v, selected: v === value }, l))); }
  // Página de la web o dirección externa.
  function pageInput(value, onPick) {
    const own = [['index.html', 'Inicio'], ...state.content.services.map(s => [s.slug + '.html', toField(s.title)]), ['contacto.html', 'Contacto'], ['guia-estilo.html', 'Guía de estilo (demo)']];
    const isOwn = own.some(o => o[0] === value);
    const ext = textInput(isOwn ? '' : value, (v) => onPick(v.trim()), { placeholder: 'https://', hidden: isOwn, 'aria-label': 'Dirección' });
    return h('div', { class: 'list' }, selectInput([...own, ['', 'Otra dirección…']], isOwn ? value : '', (v) => { ext.hidden = v !== ''; if (v) onPick(v); else ext.focus(); }), ext);
  }

  /* Vídeos */
  function videoSlot(value, onPick, optional) {
    return h('div', { class: 'imgslot' }, h('div', { class: 'imgslot__img' }, value ? h('video', { src: '/assets/video/' + value + '#t=0.1', muted: true, playsInline: true, preload: 'metadata', controls: true }) : h('span', { class: 'thumb--missing' }, 'Sin vídeo')),
      h('div', {}, h('p', { class: 'small muted' }, value ? videoName(value) : 'No se muestra ningún vídeo'),
        h('div', { class: 'chips' }, h('button', { type: 'button', class: 'btn btn--ghost btn--sm', onclick: async () => { const v = await pickVideo(); if (v) onPick(v); } }, svgIcon('play'), value ? 'Cambiar vídeo' : 'Elegir vídeo'),
          optional && value && h('button', { type: 'button', class: 'btn btn--ghost btn--sm', onclick: () => onPick('') }, 'Quitar'))));
  }
  function pickVideo() {
    return new Promise((resolve) => {
      let chosen = null;
      const grid = h('div', { class: 'library__grid library__grid--video' });
      const done = h('button', { type: 'button', class: 'btn btn--primary', disabled: true, onclick: () => { resolve(chosen); d.close(); } }, 'Usar este vídeo');
      const draw = () => fill(grid, state.meta.videos.map(v => h('button', { type: 'button', class: 'library__video' + (v.path === chosen ? ' is-on' : ''), 'aria-pressed': String(v.path === chosen),
        onclick: (e) => { chosen = v.path; done.disabled = false; $$('.library__video', grid).forEach(b => { b.classList.toggle('is-on', b === e.currentTarget); b.setAttribute('aria-pressed', String(b === e.currentTarget)); const vid = $('video', b); b === e.currentTarget ? vid.play().catch(() => {}) : vid.pause(); }); } },
        h('video', { src: '/assets/video/' + v.path + '#t=0.1', muted: true, loop: true, playsInline: true, preload: 'metadata' }), v.uploaded && h('span', { class: 'badge' }, 'Subido'), h('span', {}, videoName(v.path)))));
      const d = h('dialog', { class: 'dialog dialog--wide library' },
        h('div', { class: 'library__head' }, h('h2', {}, 'Elige un vídeo'), videoUploader((v) => { chosen = v.path; done.disabled = false; draw(); })),
        h('p', { class: 'muted small' }, 'Vídeos MP4 de hasta 40 MB. Cuanto más cortos, antes carga la web: lo ideal son 10-20 segundos.'),
        grid, h('div', { class: 'dialog__actions' }, h('button', { type: 'button', class: 'btn btn--ghost', onclick: () => d.close() }, 'Cancelar'), done));
      d.addEventListener('close', () => { d.remove(); resolve(null); });
      document.body.append(d); d.showModal(); draw();
    });
  }
  // Comprueba que el navegador puede reproducirlo (los móviles a veces graban en un formato que otros no abren).
  const canPlay = (file) => new Promise((res) => {
    const v = document.createElement('video'), url = URL.createObjectURL(file);
    const end = (ok) => { clearTimeout(t); URL.revokeObjectURL(url); res(ok); };
    const t = setTimeout(() => end(false), 10000);
    v.muted = true; v.preload = 'auto'; v.onloadeddata = () => end(v.videoWidth > 0); v.onerror = () => end(false); v.src = url;
  });
  function videoUploader(onDone) {
    const label = h('span', {}, 'Subir vídeo');
    const input = h('input', { type: 'file', accept: 'video/mp4', hidden: true, onchange: async () => {
      const file = input.files[0]; input.value = ''; if (!file) return;
      if (file.size > 40 * 1024 * 1024) { toast('El vídeo pesa demasiado (máximo 40 MB). Recórtalo antes de subirlo.', 'error'); return; }
      btn.disabled = true; label.textContent = 'Subiendo…';
      try {
        if (!await canPlay(file)) throw new Error('Este vídeo no se puede ver en el navegador. Expórtalo como MP4 (H.264) y vuelve a probar.');
        const res = await fetch('/api/videos?name=' + encodeURIComponent(file.name.replace(/\.[^.]+$/, '')), { method: 'POST', credentials: 'same-origin', headers: { 'Content-Type': 'video/mp4', 'X-CSRF-Token': state.csrf }, body: file });
        const out = await res.json().catch(() => ({})); if (!res.ok) throw new Error(out.error || 'No se ha podido subir el vídeo.');
        state.meta.videos.push(out.video); toast('Vídeo subido.'); onDone(out.video);
      } catch (e) { toast(e.message, 'error'); }
      btn.disabled = false; label.textContent = 'Subir vídeo';
    } });
    const btn = h('button', { type: 'button', class: 'btn btn--primary btn--sm', onclick: () => input.click() }, svgIcon('upload'), label);
    return h('span', {}, btn, input);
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
