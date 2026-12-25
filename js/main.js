/* ALBOR 2026 — interacción del sitio. Sin dependencias ni datos enviados a ningún servidor. */
(() => {
  const $ = (s, c = document) => (c || document).querySelector(s);
  const $$ = (s, c = document) => [...(c || document).querySelectorAll(s)];
  const root = document.documentElement;
  const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const WA = '34650608786';
  const pageParts = () => $$('body > .topbar, body > header, body > main, body > footer, body > .mobile-bar, body > .wa-float');
  const setInert = on => pageParts().forEach(el => { el.inert = on; });

  /* ---------- Animación inicial (al entrar o recargar la portada; no al volver desde otra página del sitio) ---------- */
  const intro = $('#intro');
  const hero = $('.hero');
  const startHero = () => hero && requestAnimationFrame(() => hero.classList.add('is-in'));

  if (intro) {
    let internal = false;
    try {
      const nav = performance.getEntriesByType('navigation')[0];
      const fromSite = document.referrer && new URL(document.referrer).origin === location.origin;
      internal = (nav && nav.type === 'back_forward') || (fromSite && !(nav && nav.type === 'reload'));
      if (/[?&]sin-intro\b/.test(location.search) || window.self !== window.top) internal = true; // vista previa del panel
    } catch (e) {}
    if (internal || reduced) {
      intro.remove();            // sus imágenes (data-src) nunca llegan a descargarse
      startHero();
    } else {
      root.style.overflow = 'hidden';
      setInert(true);
      const skip = $('.intro__skip', intro);
      const onKey = e => { if (e.key === 'Escape') finish(); };
      function finish() {
        if (!intro.isConnected || intro.classList.contains('leave')) return;
        removeEventListener('keydown', onKey);
        intro.classList.add('leave');
        setInert(false);
        root.style.overflow = '';
        startHero();
        setTimeout(() => intro.remove(), 700);
      }
      const imgs = $$('img[data-src]', intro);
      imgs.forEach(i => { i.src = i.dataset.src; });
      const ready = Promise.all(imgs.map(i => i.complete ? 1 : new Promise(r => { i.onload = i.onerror = r; })));
      Promise.race([ready, new Promise(r => setTimeout(r, 1000))]).then(() => {
        intro.classList.add('play');
        setTimeout(finish, 3100);
      });
      skip.addEventListener('click', finish);
      addEventListener('keydown', onKey);
      skip.focus({ preventScroll: true });
    }
  } else {
    startHero();
  }

  /* ---------- Cabecera y menú ---------- */
  const header = $('.header');
  const onScroll = () => header && header.classList.toggle('is-scrolled', scrollY > 8);
  addEventListener('scroll', onScroll, { passive: true }); onScroll();

  const toggle = $('.menu-toggle'), nav = $('.nav');
  if (toggle && nav) {
    const setMenu = open => {
      nav.classList.toggle('is-open', open);
      toggle.setAttribute('aria-expanded', open);
      toggle.setAttribute('aria-label', open ? 'Cerrar menú' : 'Abrir menú');
      root.style.overflow = open ? 'hidden' : '';
      if (open) $('a', nav).focus();
    };
    toggle.addEventListener('click', () => setMenu(!nav.classList.contains('is-open')));
    $$('a', nav).forEach(a => a.addEventListener('click', () => setMenu(false)));
    addEventListener('keydown', e => { if (e.key === 'Escape' && nav.classList.contains('is-open')) { setMenu(false); toggle.focus(); } });
  }

  /* ---------- Modo oscuro opcional (el claro es el principal) ---------- */
  const themeBtns = $$('[data-theme-toggle]');
  const themeMeta = $('meta[name="theme-color"]');
  const syncTheme = () => {
    const dark = root.dataset.theme === 'dark';
    themeBtns.forEach(b => b.setAttribute('aria-pressed', dark));
    const logo = document.getElementById('brand-logo');
    if (logo) { logo.dataset.light = logo.dataset.light || logo.getAttribute('src'); const want = dark ? logo.dataset.dark : logo.dataset.light; if (logo.getAttribute('src') !== want) logo.src = want; }
    if (themeMeta) themeMeta.content = dark ? '#0e1a30' : '#002050';
  };
  themeBtns.forEach(b => b.addEventListener('click', () => {
    if (root.dataset.theme === 'dark') delete root.dataset.theme; else root.dataset.theme = 'dark';
    try { root.dataset.theme ? localStorage.setItem('albor-theme', 'dark') : localStorage.removeItem('albor-theme'); } catch (e) {}
    syncTheme();
  addEventListener('storage', e => {
    if (e.key !== 'albor-theme') return;
    if (e.newValue === 'dark') root.dataset.theme = 'dark'; else delete root.dataset.theme;
    syncTheme();
  });
  }));
  syncTheme();

  /* ---------- Aparición al hacer scroll ---------- */
  const hasIO = 'IntersectionObserver' in window;
  if (hasIO) {
    const io = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { e.target.classList.add('is-in'); io.unobserve(e.target); } }), { rootMargin: '0px 0px -8% 0px' });
    $$('.reveal').forEach(el => io.observe(el));
  } else $$('.reveal').forEach(el => el.classList.add('is-in'));

  /* ---------- Animaciones infinitas: solo corren si se ven (anillo, marquesina, radar) ---------- */
  if (hasIO) {
    $$('[data-pause-offscreen]').forEach(box => {
      let visible = false;
      const set = () => box.classList.toggle('is-offscreen', !(visible && !document.hidden));
      new IntersectionObserver(([e]) => { visible = e.isIntersecting; set(); }).observe(box);
      document.addEventListener('visibilitychange', set);
    });
  }
  // Botón para pausar todo el movimiento (WCAG 2.2.2)
  $$('[data-motion-toggle]').forEach(btn => btn.addEventListener('click', () => {
    const paused = root.classList.toggle('motion-paused');
    $$('[data-motion-toggle]').forEach(b => { b.setAttribute('aria-pressed', paused); b.querySelector('span').textContent = paused ? 'Reanudar animación' : 'Pausar animación'; });
    $$('video').forEach(v => paused ? v.pause() : null);
  }));

  /* ---------- Vídeos: solo se cargan y reproducen cuando se ven ---------- */
  const vids = $$('video[data-src]');
  if (vids.length && hasIO) {
    const vio = new IntersectionObserver(es => es.forEach(e => {
      const v = e.target;
      if (e.isIntersecting) {
        if (!v.getAttribute('src')) { v.src = v.dataset.src; v.load(); }
        if (!reduced && !root.classList.contains('motion-paused')) v.play().catch(() => {});
      } else if (!v.paused) v.pause();
    }), { threshold: .35 });
    vids.forEach(v => vio.observe(v));
  }

  /* ---------- Visor de fotos (galerías de las páginas de servicio) ---------- */
  const lb = $('#lightbox');
  const items = $$('[data-full]');
  if (lb && items.length) {
    const lbImg = $('img', lb), lbCap = $('.lightbox__cap', lb);
    let idx = 0, last = null;
    const show = i => {
      const list = items; idx = (i + list.length) % list.length;
      const it = list[idx], im = $('img', it);
      lbImg.src = it.dataset.full; lbImg.alt = im.alt; lbCap.textContent = im.alt;
    };
    const open = it => { last = it; lb.hidden = false; setInert(true); root.style.overflow = 'hidden'; show(items.indexOf(it)); $('.lightbox__close', lb).focus(); };
    const close = () => { lb.hidden = true; lbImg.removeAttribute('src'); setInert(false); root.style.overflow = ''; last && last.focus(); };
    items.forEach(it => it.addEventListener('click', () => open(it)));
    $('.lightbox__close', lb).addEventListener('click', close);
    $('.lightbox__prev', lb).addEventListener('click', () => show(idx - 1));
    $('.lightbox__next', lb).addEventListener('click', () => show(idx + 1));
    lb.addEventListener('click', e => { if (e.target === lb) close(); });
    addEventListener('keydown', e => {
      if (lb.hidden) return;
      if (e.key === 'Escape') close();
      if (e.key === 'ArrowLeft') show(idx - 1);
      if (e.key === 'ArrowRight') show(idx + 1);
      if (e.key === 'Tab') { // retiene el foco dentro del visor
        const f = $$('button', lb); const first = f[0], lastB = f[f.length - 1];
        if (e.shiftKey && document.activeElement === first) { e.preventDefault(); lastB.focus(); }
        else if (!e.shiftKey && document.activeElement === lastB) { e.preventDefault(); first.focus(); }
      }
    });
  }

  /* ---------- Asistente de consulta: arma el mensaje en el navegador ---------- */
  const form = $('#assistant');
  if (form) {
    const build = () => {
      const d = Object.fromEntries(new FormData(form));
      return [
        'Hola, ALBOR. Me gustaría pedir presupuesto:',
        `• Servicio: ${d.servicio}`,
        d.municipio && `• Localidad: ${d.municipio}`,
        d.inmueble && `• Tipo de inmueble/terreno: ${d.inmueble}`,
        d.superficie && `• Superficie o volumen aprox.: ${d.superficie}`,
        d.fecha && `• Fecha prevista: ${d.fecha}`,
        d.detalle && `• Detalles: ${d.detalle}`,
      ].filter(Boolean).join('\n');
    };
    form.addEventListener('submit', e => e.preventDefault());
    $$('[data-via]', form).forEach(btn => btn.addEventListener('click', () => {
      const text = build();
      if (btn.dataset.via === 'mail') location.href = `mailto:servicios@albor2026.com?subject=${encodeURIComponent('Solicitud de presupuesto')}&body=${encodeURIComponent(text)}`;
      else window.open(`https://wa.me/${WA}?text=${encodeURIComponent(text)}`, '_blank', 'noopener');
    }));
    const pre = new URLSearchParams(location.search).get('servicio');
    if (pre && form.servicio) [...form.servicio.options].forEach(o => { if (o.value === pre) o.selected = true; });
  }

  /* ---------- Consentimiento de cookies ----------
     Hoy la web no usa cookies ni analítica. El banner deja preparado el consentimiento
     para cuando se activen Google Ads o Analytics (Consent Mode v2): solo se cargarían
     si el usuario acepta la categoría correspondiente. */
  const KEY = 'albor-consent-v1';
  const banner = $('#cookie');
  if (banner) {
    const read = () => { try { return JSON.parse(localStorage.getItem(KEY)); } catch (e) { return null; } };
    const apply = c => { window.alborConsent = c; /* Aquí se cargarían Analytics/Ads si c.analytics / c.marketing */ };
    const save = c => { try { localStorage.setItem(KEY, JSON.stringify({ ...c, date: new Date().toISOString() })); } catch (e) {} banner.hidden = true; apply(c); };
    const saved = read();
    if (saved) apply(saved); else if (window.self === window.top) setTimeout(() => { banner.hidden = false; }, intro && intro.isConnected ? 3800 : 600);
    $('[data-consent="accept"]', banner).addEventListener('click', () => save({ analytics: true, marketing: true }));
    $('[data-consent="reject"]', banner).addEventListener('click', () => save({ analytics: false, marketing: false }));
    $('[data-consent="config"]', banner).addEventListener('click', e => {
      const prefs = $('.cookie__prefs', banner);
      if (prefs.hidden) { prefs.hidden = false; e.currentTarget.textContent = 'Guardar selección'; }
      else save({ analytics: $('#c-analytics').checked, marketing: $('#c-marketing').checked });
    });
    $$('[data-open-cookies]').forEach(b => b.addEventListener('click', () => { banner.hidden = false; $('button', banner).focus(); }));
  }

  const y = $('#year'); if (y) y.textContent = new Date().getFullYear();
})();
