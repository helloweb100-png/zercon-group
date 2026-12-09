/* ==========================================================================
   ZERCON GROUP · «Nivel cero»
   Sin librerías: CSS 3D, canvas 2D, IntersectionObserver y un solo bucle rAF.
   ========================================================================== */
const WHATSAPP_NUMBER = "525554191895"; // única fuente del número (formato wa.me, sin +)

(() => {
  'use strict';
  window.__zc = true;

  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => Array.from(r.querySelectorAll(s));
  const clamp = (v, a, b) => Math.min(b, Math.max(a, v));
  const lerp = (a, b, t) => a + (b - a) * t;
  const root = document.documentElement;
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const fine = matchMedia('(pointer: fine)').matches;
  const isDesk = () => innerWidth >= 900;

  /* ---------- WhatsApp ---------- */
  const WA = String(WHATSAPP_NUMBER || '').replace(/\D/g, '');
  const waUrl = (msg) => `https://wa.me/${WA}?text=${encodeURIComponent(msg)}`;
  function setWa(el, msg) {
    el.href = waUrl(msg);
    el.target = '_blank';
    el.rel = 'noopener noreferrer';
  }
  if (WA) {
    $$('[data-wa]').forEach((el) => setWa(el, el.getAttribute('data-wa')));
  } else {
    $$('[data-wa]').forEach((el) => { el.hidden = true; });
    const f = $('#waFloat'); if (f) f.hidden = true;
    const s = $('#formSubmit'); if (s) s.hidden = true;
  }

  /* ---------- Idioma: inglés (base del HTML) + español opcional ----------
     El HTML está escrito en inglés. Cada texto traducible lleva su español pegado al
     mismo elemento: data-es="…" (y data-es-alt / -aria-label / -content / -wa para atributos).
     Los textos que genera este script viven en T. El idioma se recuerda en localStorage y
     se puede forzar con ?lang=es o ?lang=en. Sin JS la página queda en inglés. */
  const T = {
    en: {
      menuOpen: 'Open menu', menuClose: 'Close menu', ruler: 'FFL +',
      errNombre: 'Please enter your name.',
      errTel: 'Please enter a valid phone number (at least 8 digits).',
      errTipo: 'Please choose a project type.',
      noIndicado: 'not specified',
      msgForm: (v) => `Hi, I'm ${v.nombre}. I'd like a quote for: ${v.tipo}. Area: ${v.zona}. Approx. size: ${v.m2}. Details: ${v.det}. My phone: ${v.tel}.`,
      msgAcabado: (tipo, color) => `Hi, I'd like a quote for ${tipo} concrete in ${color}.`,
      acabado: {
        liso: ['Smooth', 'A clean, continuous surface for garages, warehouses and everyday-use floors.', 'smooth'],
        estampado: ['Stamped', 'Patterns that imitate stone or pavers.', 'stamped'],
        tenido: ['Colored', 'Color that gives concrete its character.', 'colored']
      }
    },
    es: {
      menuOpen: 'Abrir menú', menuClose: 'Cerrar menú', ruler: 'NPT +',
      errNombre: 'Escribe tu nombre.',
      errTel: 'Escribe un teléfono válido (mínimo 8 dígitos).',
      errTipo: 'Elige el tipo de proyecto.',
      noIndicado: 'no indicado',
      msgForm: (v) => `Hola, soy ${v.nombre}. Quiero cotizar: ${v.tipo}. Zona: ${v.zona}. Medidas aprox.: ${v.m2}. Detalles: ${v.det}. Mi teléfono: ${v.tel}.`,
      msgAcabado: (tipo, color) => `Hola, quiero cotizar concreto ${tipo} en color ${color}.`,
      acabado: {
        liso: ['Liso', 'Superficie limpia y continua para cocheras, bodegas y pisos de uso diario.', 'liso'],
        estampado: ['Estampado', 'Patrones que imitan piedra o adoquín.', 'estampado'],
        tenido: ['Teñido', 'Color que le da carácter al concreto.', 'teñido']
      }
    }
  };
  const ES_ATTRS = [['data-es-alt', 'alt'], ['data-es-aria-label', 'aria-label'], ['data-es-content', 'content'], ['data-es-wa', 'data-wa']];
  const HERO_DELAYS = [[80, 170, 260], [350, 440, 530]]; // mismos retrasos que el título del HTML
  const heroTitle = $('#h1');
  let lang = 'en';        // idioma que muestra la página ahora
  const langHooks = [];   // cada sección registra aquí lo que debe refrescar al cambiar de idioma

  // Guarda el inglés original (una sola vez, antes de dividir o duplicar nada).
  $$('[data-es]').forEach((el) => el.setAttribute('data-en', el.innerHTML));
  ES_ATTRS.forEach(([es, attr]) => $$(`[${es}]`).forEach((el) => el.setAttribute('data-en-' + attr, el.getAttribute(attr) || '')));
  if (heroTitle) heroTitle.setAttribute('data-en', heroTitle.innerHTML);

  // El título del hero está hecho de palabras sueltas animadas: «línea 1|línea 2», la última palabra va resaltada.
  const heroHtml = (txt) => txt.split('|').map((ln, li) => {
    const ws = ln.split(' ');
    return '<span class="line">' + ws.map((w, i) => {
      const zero = li === 1 && i === ws.length - 1;
      return `<span class="w${zero ? ' w--zero' : ''}"><span style="--d:${HERO_DELAYS[li][i]}ms">${zero ? `<em class="zero">${w}</em>` : w}</span></span>`;
    }).join(' ') + '</span>';
  }).join('');

  function applyLang(l) {
    const es = l === 'es';
    if (l !== lang) {
      lang = l;
      $$('[data-es]').forEach((el) => { el.innerHTML = el.getAttribute(es ? 'data-es' : 'data-en'); });
      ES_ATTRS.forEach(([a, attr]) => $$(`[${a}]`).forEach((el) => el.setAttribute(attr, el.getAttribute(es ? a : 'data-en-' + attr))));
      if (heroTitle) heroTitle.innerHTML = es ? heroHtml(heroTitle.getAttribute('data-es-hero')) : heroTitle.getAttribute('data-en');
      if (WA) $$('[data-wa]').forEach((el) => setWa(el, el.getAttribute('data-wa')));
    }
    root.lang = es ? 'es-MX' : 'en';
    $$('.lang__b').forEach((b) => {
      const on = b.dataset.lang === l;
      b.classList.toggle('is-on', on);
      b.setAttribute('aria-pressed', String(on));
    });
    const bg = $('#burger');
    if (bg) bg.setAttribute('aria-label', T[l][bg.getAttribute('aria-expanded') === 'true' ? 'menuClose' : 'menuOpen']);
  }
  function setLang(l) {
    if (l === lang) return;
    applyLang(l);
    try { localStorage.setItem('zc-lang', l); } catch (e) { /* modo privado */ }
    try {
      const u = new URL(location.href);
      if (l === 'en') u.searchParams.delete('lang'); else u.searchParams.set('lang', l);
      history.replaceState(null, '', u);
    } catch (e) { /* abierto como archivo */ }
    langHooks.forEach((fn) => fn());
  }
  (() => {
    let start = new URLSearchParams(location.search).get('lang');
    if (start !== 'en' && start !== 'es') {
      try { start = localStorage.getItem('zc-lang'); } catch (e) { start = null; }
    }
    applyLang(start === 'es' ? 'es' : 'en');
  })();
  $$('.lang__b').forEach((b) => b.addEventListener('click', () => setLang(b.dataset.lang)));

  /* ---------- Cargador ---------- */
  const loader = $('#loader');
  const pctEl = $('#loaderPct');
  let loaderDone = false;
  const minMs = reduce ? 300 : 1400;
  const t0 = performance.now();
  let loaded = document.readyState === 'complete';
  root.classList.add('is-loading');

  function finishLoader() {
    if (loaderDone) return;
    loaderDone = true;
    if (pctEl) pctEl.textContent = '100';
    if (loader) loader.classList.add('is-out');
    setTimeout(() => root.classList.add('is-ready'), 350);
    setTimeout(() => {
      if (loader) loader.style.display = 'none';
      root.classList.remove('is-loading');
    }, 800);
  }
  function loaderTick() {
    if (loaderDone) return;
    const el = performance.now() - t0;
    if (pctEl) pctEl.textContent = String(Math.round(clamp(el / minMs, 0, 1) * 100)).padStart(3, '0');
    if ((loaded && el >= minMs) || el >= 2200) { finishLoader(); return; }
    requestAnimationFrame(loaderTick);
  }
  window.addEventListener('load', () => { loaded = true; });
  requestAnimationFrame(loaderTick);
  setTimeout(finishLoader, 2300); // respaldo duro

  /* ---------- Revelado + respaldo por geometría ---------- */
  const revealEls = $$('[data-reveal]');
  const show = (el) => el.classList.add('is-in');
  if ('IntersectionObserver' in window) {
    const io = new IntersectionObserver((es) => {
      es.forEach((e) => { if (e.isIntersecting) { show(e.target); io.unobserve(e.target); } });
    }, { threshold: .12, rootMargin: '0px 0px -8% 0px' });
    revealEls.forEach((el) => io.observe(el));
  }
  function geoReveal() {
    const vh = innerHeight;
    revealEls.forEach((el) => {
      if (el.classList.contains('is-in')) return;
      const r = el.getBoundingClientRect();
      if (r.top < vh * .96 && r.bottom > 0) show(el);
    });
  }
  setTimeout(geoReveal, 2000);
  setTimeout(geoReveal, 3500);
  if (reduce) revealEls.forEach(show);

  /* ---------- Manifiesto: palabras ---------- */
  const mText = $('#manifestoText');
  const words = [];
  function splitManifesto() {
    if (!mText) return;
    const walk = (node, inKey) => {
      Array.from(node.childNodes).forEach((n) => {
        if (n.nodeType === 3) {
          const frag = document.createDocumentFragment();
          n.textContent.split(/(\s+)/).forEach((part) => {
            if (!part) return;
            if (/^\s+$/.test(part)) { frag.appendChild(document.createTextNode(' ')); return; }
            const sp = document.createElement('span');
            sp.className = 'word' + (inKey ? ' is-key' : '');
            sp.textContent = part;
            frag.appendChild(sp);
            words.push(sp);
          });
          node.replaceChild(frag, n);
        } else if (n.nodeType === 1) {
          walk(n, n.classList.contains('key'));
        }
      });
    };
    walk(mText, false);
  }
  splitManifesto();

  /* ---------- Marquee: duplicar contenido ---------- */
  const mqRows = $$('.mq__row');
  mqRows.forEach((row) => {
    const tr = $('.mq__track', row);
    if (tr && !tr.dataset.dup) {
      tr.dataset.dup = '1';
      tr.innerHTML += tr.innerHTML;
    }
  });

  /* ---------- Header, menú móvil ---------- */
  const header = $('#header');
  const burger = $('#burger');
  const menu = $('#menu');
  function setMenu(open) {
    if (!menu || !burger) return;
    menu.classList.toggle('is-open', open);
    menu.setAttribute('aria-hidden', String(!open));
    burger.setAttribute('aria-expanded', String(open));
    burger.setAttribute('aria-label', T[lang][open ? 'menuClose' : 'menuOpen']);
    document.body.classList.toggle('menu-open', open);
    root.style.overflow = open ? 'hidden' : '';
  }
  if (burger) burger.addEventListener('click', () => setMenu(burger.getAttribute('aria-expanded') !== 'true'));
  if (menu) menu.addEventListener('click', (e) => { if (e.target.closest('a')) setMenu(false); });
  window.addEventListener('keydown', (e) => { if (e.key === 'Escape') setMenu(false); });

  /* ---------- Nav activa ---------- */
  const navLinks = $$('.nav a');
  const navInd = $('.nav__ind');
  const navSecs = navLinks.map((a) => $(a.getAttribute('href')));
  let navActive = -2;
  function updateNav() {
    const y = innerHeight * .4;
    let idx = -1;
    navSecs.forEach((s, i) => {
      if (!s) return;
      const r = s.getBoundingClientRect();
      if (r.top <= y && r.bottom > y) idx = i;
    });
    if (idx === navActive) return;
    navActive = idx;
    navLinks.forEach((a, i) => a.classList.toggle('is-active', i === idx));
    if (navInd) {
      if (idx < 0) navInd.classList.remove('is-on');
      else {
        const a = navLinks[idx];
        navInd.style.setProperty('--x', a.offsetLeft + 'px');
        navInd.style.setProperty('--w', a.offsetWidth + 'px');
        navInd.classList.add('is-on');
      }
    }
  }

  /* ---------- Hero: canvas ---------- */
  const heroSec = $('#inicio');
  const pointer = { x: 0, y: 0, tx: 0, ty: 0, has: false };
  let heroVisible = true;
  const hero = (() => {
    const cv = $('#heroCanvas');
    if (!cv || !cv.getContext) return null;
    const ctx = cv.getContext('2d');
    if (!ctx) return null;
    let w = 0, h = 0, off = 0, parts = [];
    const spawn = (init) => {
      const navy = Math.random() < .55;
      return {
        x: Math.random() * w, y: init ? Math.random() * h : h + 10,
        r: 1 + Math.random() * 2, vx: .08 + Math.random() * .22, vy: .12 + Math.random() * .32,
        ph: Math.random() * 6.28, c: navy ? 'rgba(28,43,94,.25)' : 'rgba(43,184,200,.45)'
      };
    };
    function size() {
      const dpr = Math.min(devicePixelRatio || 1, 2);
      w = cv.clientWidth; h = cv.clientHeight;
      cv.width = Math.round(w * dpr); cv.height = Math.round(h * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      const n = w >= 900 ? 70 : 28;
      parts = Array.from({ length: n }, () => spawn(true));
    }
    function beam(ox, hor, ang, t, vpx) {
      const a = ang;
      const len = (h * .94 - hor) / Math.cos(a);
      const ex = ox + Math.sin(a) * len, ey = h * .94;
      ctx.save();
      ctx.shadowColor = 'rgba(43,184,200,.9)'; ctx.shadowBlur = 18;
      const g = ctx.createLinearGradient(ox, hor, ex, ey);
      g.addColorStop(0, 'rgba(43,184,200,.85)'); g.addColorStop(1, 'rgba(43,184,200,.35)');
      ctx.strokeStyle = g; ctx.lineWidth = 2;
      ctx.beginPath(); ctx.moveTo(ox, hor); ctx.lineTo(ex, ey); ctx.stroke();
      ctx.restore();
      const rg = ctx.createRadialGradient(ex, ey, 0, ex, ey, 26);
      rg.addColorStop(0, 'rgba(90,219,230,.9)'); rg.addColorStop(1, 'rgba(90,219,230,0)');
      ctx.fillStyle = rg; ctx.beginPath(); ctx.arc(ex, ey, 26, 0, 6.283); ctx.fill();
      ctx.fillStyle = '#fff'; ctx.beginPath(); ctx.arc(ex, ey, 5, 0, 6.283); ctx.fill();
      ctx.fillStyle = 'rgba(43,184,200,1)'; ctx.beginPath(); ctx.arc(ex, ey, 3, 0, 6.283); ctx.fill();
    }
    function draw(t, dt) {
      if (!w || !h) return;
      pointer.x = lerp(pointer.x, pointer.tx, .06); pointer.y = lerp(pointer.y, pointer.ty, .06);
      const hor = h * .56, cx = w / 2 + pointer.x * 24;
      ctx.clearRect(0, 0, w, h);
      const floorH = h - hor, W = w * 1.3;
      off += .0035 * dt;
      const N = 14, frac = off % 1, base = Math.floor(off);
      // bandas de colado
      for (let j = 0; j < N; j++) {
        const z1 = (j + frac) / N, z2 = (j + 1 + frac) / N;
        const y1 = hor + floorH * z1 * z1, y2 = hor + floorH * Math.min(z2, 1.2) * Math.min(z2, 1.2);
        if (((j - base) % 2 + 2) % 2 === 0) {
          const s1 = (y1 - hor) / floorH, s2 = (y2 - hor) / floorH;
          ctx.fillStyle = 'rgba(28,43,94,.035)';
          ctx.beginPath();
          ctx.moveTo(cx - W * s1, y1); ctx.lineTo(cx + W * s1, y1);
          ctx.lineTo(cx + W * s2, y2); ctx.lineTo(cx - W * s2, y2); ctx.closePath(); ctx.fill();
        }
      }
      ctx.strokeStyle = 'rgba(28,43,94,.10)'; ctx.lineWidth = 1;
      // juntas radiales
      const rad = w >= 900 ? 14 : 8;
      ctx.beginPath();
      for (let k = 0; k < rad; k++) {
        const xb = cx + (k / (rad - 1) - .5) * W * 1.6;
        ctx.moveTo(cx, hor); ctx.lineTo(xb, h);
      }
      // transversales
      for (let j = 0; j <= N; j++) {
        const z = (j + frac) / N; if (z > 1.05) continue;
        const y = hor + floorH * z * z, s = (y - hor) / floorH;
        ctx.moveTo(cx - W * s, y); ctx.lineTo(cx + W * s, y);
      }
      ctx.stroke();
      // desvanecimiento al horizonte
      const fg = ctx.createLinearGradient(0, hor, 0, hor + floorH * .45);
      fg.addColorStop(0, 'rgba(238,241,243,1)'); fg.addColorStop(1, 'rgba(238,241,243,0)');
      ctx.fillStyle = fg; ctx.fillRect(0, hor, w, floorH * .45);
      // horizonte
      ctx.strokeStyle = `rgba(43,184,200,${.16 + .1 * Math.sin(t * .0025)})`;
      ctx.lineWidth = 1; ctx.beginPath(); ctx.moveTo(0, hor); ctx.lineTo(w, hor); ctx.stroke();
      // láser(es)
      const tt = t * .001;
      beam(w * .72 + pointer.x * 24, hor, Math.sin(tt * .55) * 34 * Math.PI / 180, t);
      if (w >= 900) beam(w * .24 + pointer.x * 24, hor, Math.sin(tt * .55 + 2.2) * 34 * Math.PI / 180, t);
      // partículas
      for (const p of parts) {
        p.x += p.vx * dt + Math.sin(tt + p.ph) * .25;
        p.y -= p.vy * dt;
        if (p.y < -10 || p.x > w + 10) Object.assign(p, spawn(false), { x: Math.random() * w * .9 });
        ctx.fillStyle = p.c; ctx.beginPath(); ctx.arc(p.x, p.y, p.r, 0, 6.283); ctx.fill();
      }
    }
    size();
    return { size, draw };
  })();

  if (heroSec && 'IntersectionObserver' in window) {
    new IntersectionObserver((es) => { heroVisible = es[0].isIntersecting; }).observe(heroSec);
  }
  window.addEventListener('pointermove', (e) => {
    pointer.tx = (e.clientX / innerWidth - .5) * 2;
    pointer.ty = (e.clientY / innerHeight - .5) * 2;
    pointer.has = true;
    curT.x = e.clientX; curT.y = e.clientY;
  }, { passive: true });
  const zTilt = $('#zTilt');

  /* ---------- Cursor ---------- */
  const cursorEl = $('.cursor');
  const curT = { x: -100, y: -100 }, curP = { x: -100, y: -100 };
  const useCursor = fine && cursorEl && innerWidth >= 1100;
  if (useCursor) {
    document.addEventListener('pointerover', (e) => {
      cursorEl.classList.add('is-on');
      const t = e.target.closest ? e.target : null;
      const wa = t && t.closest('[data-wa]');
      const hov = t && t.closest('a,button,summary,[role="tab"],label,select');
      cursorEl.classList.toggle('is-wa', !!wa && !wa.hidden);
      cursorEl.classList.toggle('is-hover', !!hov && !wa);
    });
    document.addEventListener('pointerleave', () => cursorEl.classList.remove('is-on'));
  }
  // botones magnéticos
  if (fine && !reduce) {
    $$('.btn').forEach((b) => {
      b.addEventListener('pointermove', (e) => {
        if (!isDesk()) return;
        const r = b.getBoundingClientRect();
        const dx = (e.clientX - (r.left + r.width / 2)) / (r.width / 2);
        const dy = (e.clientY - (r.top + r.height / 2)) / (r.height / 2);
        b.style.setProperty('--mx', (clamp(dx, -1, 1) * 8).toFixed(1) + 'px');
        b.style.setProperty('--my', (clamp(dy, -1, 1) * 5).toFixed(1) + 'px');
      });
      b.addEventListener('pointerleave', () => { b.style.setProperty('--mx', '0px'); b.style.setProperty('--my', '0px'); });
    });
  }

  /* ---------- Elementos de scroll ---------- */
  const progressEl = $('.progress');
  const rulerEl = $('.ruler__marker');
  const rulerLabel = $('#rulerLabel');
  const waFloat = $('#waFloat');
  const svc = $('#servicios'), svcTrack = $('#svcTrack'), svcBar = $('#svcBar'), svcWrap = $('.svc__trackwrap');
  const cards = $$('.card', svcTrack || document);
  const anatPin = $('#anatPin'), scene = $('#scene');
  const slabs = $$('.slab'), legendItems = $$('.legend__i'), dots = $$('.legend__dots li');
  const imm = $('#trabajos'), frame = $('#frame'), frameImg = $('.frame__img img'), frameText = $('#frameText'), spots = $('.frame__spots');
  const whyCards = $$('.why__card');
  const procWrap = $('#procList'), lineFill = $('#lineFill'), steps = $$('.step');
  const mzPath = $('#mzPath');
  const footWord = $('#footWord');

  let svcDist = 0, pinOn = false;
  function sizeServices() {
    if (!svc || !svcTrack) return;
    pinOn = isDesk() && !reduce;
    svc.classList.toggle('is-pinned', pinOn);
    if (pinOn) {
      svc.style.height = '';
      requestAnimationFrame(() => {
        const pinH = innerHeight;
        svcDist = Math.max(0, svcTrack.scrollWidth - innerWidth);
        svc.style.height = (pinH + svcDist) + 'px';
        lastSy = -1; // fuerza actualización
      });
    } else {
      svc.style.height = '';
      svcTrack.style.transform = '';
      cards.forEach((c) => c.style.removeProperty('--px'));
    }
  }
  if (svcWrap) {
    svcWrap.addEventListener('scroll', () => {
      if (pinOn) return;
      const max = svcWrap.scrollWidth - svcWrap.clientWidth;
      const p = max > 0 ? svcWrap.scrollLeft / max : 0;
      if (svcBar) svcBar.parentNode.style.setProperty('--cp', String(.12 + p * .88));
    }, { passive: true });
  }

  let anatActive = -1;
  function updateAnatomy(vh) {
    if (!anatPin || !scene) return;
    if (reduce || !root.classList.contains('js')) { scene.style.setProperty('--gap', (isDesk() ? 44 : 34) + 'px'); return; }
    const r = anatPin.getBoundingClientRect();
    const p = clamp(-r.top / Math.max(1, r.height - vh), 0, 1);
    const max = isDesk() ? 66 : 50;
    scene.style.setProperty('--gap', (6 + p * max).toFixed(1) + 'px');
    const a = Math.min(4, Math.floor(p * 5));
    if (a !== anatActive) {
      anatActive = a;
      slabs.forEach((s, i) => s.classList.toggle('is-active', i === a));
      legendItems.forEach((l, i) => l.classList.toggle('is-active', i === a));
      dots.forEach((d, i) => d.classList.toggle('is-on', i <= a));
    }
  }

  let immState = '';
  function updateImmersive(vh) {
    if (!imm || !frame) return;
    if (reduce || !root.classList.contains('js')) return;
    const r = imm.getBoundingClientRect();
    const p = clamp(-r.top / Math.max(1, r.height - vh), 0, 1);
    const k = clamp(p / .7, 0, 1);
    const e = 1 - Math.pow(1 - k, 3);
    frame.style.setProperty('--ci', `${(16 * (1 - e)).toFixed(2)}% ${(20 * (1 - e)).toFixed(2)}%`);
    if (frame.firstElementChild) frame.firstElementChild.style.setProperty('--fs', (1.3 - .3 * e).toFixed(3));
    if (frameImg) frameImg.style.transform = `scale(${(1.3 - .3 * e).toFixed(3)})`;
    const on = p > .55;
    const st = on ? 'on' : 'off';
    if (st !== immState) {
      immState = st;
      if (frameText) frameText.classList.toggle('is-on', on);
      if (spots) spots.classList.toggle('is-on', on);
    }
  }

  function updateWhy() {
    whyCards.forEach((c, i) => {
      const next = whyCards[i + 1];
      if (!next || reduce) return;
      const h = c.offsetHeight;
      const stick = 84 + i * 18;
      const nr = next.getBoundingClientRect();
      const t = clamp((h + stick - nr.top) / Math.max(1, h - 18), 0, 1);
      c.style.transform = `scale(${(1 - .06 * t).toFixed(4)})`;
      c.style.filter = `brightness(${(1 - .22 * t).toFixed(3)})`;
    });
  }

  let wordsLit = [];
  function updateManifesto(vh) {
    if (!mText || !words.length) return;
    const r = mText.getBoundingClientRect();
    const start = vh * .85, end = vh * .4;
    let p = (start - r.top) / ((start - end) + r.height * .6);
    p = clamp(p * 1.15, 0, 1);
    const n = words.length;
    words.forEach((w, i) => {
      const o = .42 + .58 * clamp(p * n - i, 0, 1);
      const rounded = Math.round(o * 100) / 100;
      if (wordsLit[i] !== rounded) {
        wordsLit[i] = rounded;
        w.style.setProperty('--o', rounded);
        if (w.classList.contains('is-key')) w.classList.toggle('is-lit', rounded >= .99);
      }
    });
    if (mzPath) {
      const r2 = mzPath.ownerSVGElement.getBoundingClientRect();
      const p2 = clamp((vh * .9 - r2.top) / (vh * .9 + r2.height * .3), 0, 1);
      mzPath.style.setProperty('--zd', (1 - p2).toFixed(3));
    }
  }

  let stepActive = -1;
  function updateProcess(vh) {
    if (!procWrap || !lineFill) return;
    if (!root.classList.contains('js')) return;
    const r = procWrap.getBoundingClientRect();
    const y = vh * .55 - r.top;
    const f = clamp(y / Math.max(1, r.height), 0, 1);
    lineFill.parentNode.style.setProperty('--lh', (f * 100).toFixed(2) + '%');
    let a = -1;
    steps.forEach((s, i) => {
      const sr = s.getBoundingClientRect();
      if (sr.top - r.top + 14 <= y) a = i;
    });
    if (a !== stepActive) {
      stepActive = a;
      steps.forEach((s, i) => s.classList.toggle('is-active', i <= a));
    }
  }

  /* ---------- Bucle único ---------- */
  let sy = scrollY, lastSy = -1, vel = 0, lastT = performance.now(), geoQueued = false;
  let rx = 0, ry = 0, curInit = false;
  let waShown = false;
  let marqueeRate = 1;
  const doc = document.documentElement;

  function scrollWork(vh) {
    const max = Math.max(1, doc.scrollHeight - vh);
    const p = clamp(sy / max, 0, 1);
    if (progressEl) progressEl.style.setProperty('--sp', p.toFixed(4));
    if (rulerEl) {
      rulerEl.style.setProperty('--rp', (p * 100).toFixed(2) + '%');
      if (rulerLabel) rulerLabel.textContent = T[lang].ruler + (p * 3).toFixed(2);
    }
    if (header) header.classList.toggle('is-scrolled', sy > 24);
    updateNav();

    // servicios (pin horizontal)
    if (svc && svcTrack && pinOn) {
      const r = svc.getBoundingClientRect();
      const pp = clamp(-r.top / Math.max(1, r.height - vh), 0, 1);
      svcTrack.style.transform = `translate3d(${(-pp * svcDist).toFixed(1)}px,0,0)`;
      cards.forEach((c) => {
        const cr = c.getBoundingClientRect();
        const off = (cr.left + cr.width / 2 - innerWidth / 2) / innerWidth;
        c.style.setProperty('--px', (-off * 80).toFixed(1) + 'px');
      });
    }
    updateAnatomy(vh);
    updateImmersive(vh);
    updateWhy();
    updateManifesto(vh);
    updateProcess(vh);

    if (footWord) {
      const fr = footWord.parentNode.getBoundingClientRect();
      const fp = clamp((vh - fr.top) / (vh + fr.height), 0, 1);
      footWord.style.setProperty('--fy', ((.5 - fp) * 40).toFixed(1) + 'px');
    }
    // botón flotante
    if (waFloat && WA) {
      const hh = heroSec ? heroSec.offsetHeight : vh;
      const should = sy > hh - 120;
      if (should !== waShown) { waShown = should; waFloat.classList.toggle('is-visible', should); }
    }
  }

  function loop(now) {
    const dt = Math.min(3, (now - lastT) / 16.667); lastT = now;
    const vh = innerHeight;
    sy = window.scrollY;
    const d = sy - (lastSy < 0 ? sy : lastSy);
    vel = lerp(vel, d, .12);

    if (sy !== lastSy) {
      scrollWork(vh);
      if (!geoQueued) { geoQueued = true; setTimeout(() => { geoQueued = false; geoReveal(); }, 120); }
    }
    lastSy = sy;

    // marquee: skew + aceleración
    if (mqRows.length && !reduce) {
      const sk = clamp(vel * .08, -8, 8);
      const rate = 1 + Math.min(Math.abs(vel), 60) * .06;
      marqueeRate = lerp(marqueeRate, rate, .1);
      mqRows.forEach((row) => {
        row.style.setProperty('--skew', sk.toFixed(2) + 'deg');
        const tr = $('.mq__track', row);
        if (tr && tr.getAnimations) tr.getAnimations().forEach((a) => { a.playbackRate = marqueeRate; });
      });
    }

    // hero
    if (hero && heroVisible && !document.hidden) hero.draw(now, dt);
    if (zTilt && heroVisible && !reduce) {
      rx = lerp(rx, -pointer.y * 8, .06); ry = lerp(ry, pointer.x * 12, .06);
      zTilt.style.setProperty('--rx', rx.toFixed(2) + 'deg');
      zTilt.style.setProperty('--ry', ry.toFixed(2) + 'deg');
    }

    // cursor
    if (useCursor) {
      if (!curInit) { curP.x = curT.x; curP.y = curT.y; curInit = true; }
      curP.x = lerp(curP.x, curT.x, .18); curP.y = lerp(curP.y, curT.y, .18);
      cursorEl.style.transform = `translate3d(${curP.x.toFixed(1)}px,${curP.y.toFixed(1)}px,0) scale(var(--cs,1))`;
    }
    requestAnimationFrame(loop);
  }
  if (reduce) {
    if (hero) hero.draw(0, 0);
    scrollWork(innerHeight);
    window.addEventListener('scroll', () => { sy = scrollY; scrollWork(innerHeight); geoReveal(); }, { passive: true });
  } else {
    requestAnimationFrame(loop);
  }

  // respaldo por geometría en scroll/resize (rAF)
  let geoRaf = 0;
  const geoSchedule = () => { if (geoRaf) return; geoRaf = requestAnimationFrame(() => { geoRaf = 0; geoReveal(); }); };
  window.addEventListener('scroll', geoSchedule, { passive: true });
  window.addEventListener('resize', () => {
    geoSchedule();
    if (hero) hero.size();
    sizeServices();
    navActive = -2; lastSy = -1;
    positionTabsInd();
  });
  window.addEventListener('load', () => { sizeServices(); positionTabsInd(); lastSy = -1; });
  sizeServices();

  // botón flotante: expansión a los 5 s
  if (waFloat && WA) {
    setTimeout(() => {
      waFloat.classList.add('is-expanded');
      setTimeout(() => waFloat.classList.remove('is-expanded'), 6000);
    }, 5000);
  }

  /* ---------- FAQ: uno abierto a la vez ---------- */
  const qas = $$('.qa');
  qas.forEach((d) => d.addEventListener('toggle', () => {
    if (d.open) qas.forEach((o) => { if (o !== d) o.open = false; });
  }));

  /* ---------- Visualizador de acabados ---------- */
  const viewer = $('#viewer');
  if (viewer) {
    const views = $$('.view', viewer);
    const tabs = $$('.tab');
    const tabsWrap = $('.tabs');
    const tint = $('#viewerTint');
    const swatches = $$('.sw');
    const tiltEl = $('#viewerTilt');
    const shine = $('#viewerShine');
    const finTitle = $('#finTitle'), finText = $('#finText'), finName = $('#finName'), finCta = $('#finCta');
    let cur = 'liso', color = '#9AA3AA';
    let curSw = swatches.find((x) => x.classList.contains('is-on')) || swatches[0];
    const cap = (s) => s.charAt(0).toUpperCase() + s.slice(1);

    function update() {
      if (tint) {
        tint.style.setProperty('--tint', color);
        tint.style.background = color;
        tint.style.opacity = cur === 'estampado' ? '.55' : '.7';
      }
      const i = T[lang].acabado[cur];
      const colorName = lang === 'es' ? curSw.dataset.nameEs : curSw.dataset.name;
      if (finTitle) finTitle.textContent = i[0];
      if (finText) finText.textContent = i[1];
      if (finName) finName.textContent = cap(colorName);
      if (finCta) {
        const msg = T[lang].msgAcabado(i[2], colorName);
        finCta.setAttribute('data-wa', msg);
        if (WA) setWa(finCta, msg);
      }
    }
    function setView(v) {
      if (v === cur) return;
      const prev = views.find((x) => x.dataset.view === cur);
      const next = views.find((x) => x.dataset.view === v);
      views.forEach((x) => x.classList.remove('is-prev'));
      if (prev) { prev.classList.remove('is-on'); prev.classList.add('is-prev'); }
      if (next) next.classList.add('is-on');
      setTimeout(() => { if (prev) prev.classList.remove('is-prev'); }, 900);
      cur = v;
      tabs.forEach((t) => {
        const on = t.dataset.view === v;
        t.classList.toggle('is-on', on);
        t.setAttribute('aria-selected', String(on));
        t.tabIndex = on ? 0 : -1;
      });
      positionTabsInd();
      update();
    }
    window.positionTabsInd = null;
    tabs.forEach((t, i) => {
      t.addEventListener('click', () => setView(t.dataset.view));
      t.addEventListener('keydown', (e) => {
        let n = -1;
        if (e.key === 'ArrowRight') n = (i + 1) % tabs.length;
        else if (e.key === 'ArrowLeft') n = (i - 1 + tabs.length) % tabs.length;
        if (n >= 0) { e.preventDefault(); tabs[n].focus(); setView(tabs[n].dataset.view); }
      });
    });
    swatches.forEach((s) => s.addEventListener('click', () => {
      color = s.dataset.color; curSw = s;
      swatches.forEach((x) => { const on = x === s; x.classList.toggle('is-on', on); x.setAttribute('aria-pressed', String(on)); });
      update();
    }));
    // inclinación 3D + brillo
    if (fine && !reduce && tiltEl) {
      viewer.addEventListener('pointermove', (e) => {
        const r = viewer.getBoundingClientRect();
        const x = (e.clientX - r.left) / r.width, y = (e.clientY - r.top) / r.height;
        tiltEl.style.setProperty('--ry', ((x - .5) * 12).toFixed(2) + 'deg');
        tiltEl.style.setProperty('--rx', ((.5 - y) * 12).toFixed(2) + 'deg');
        if (shine) { shine.style.setProperty('--gx', (x * 100).toFixed(1) + '%'); shine.style.setProperty('--gy', (y * 100).toFixed(1) + '%'); }
      });
      viewer.addEventListener('pointerleave', () => { tiltEl.style.setProperty('--ry', '0deg'); tiltEl.style.setProperty('--rx', '0deg'); });
    }
    update();
    langHooks.push(update); // al cambiar de idioma se reescriben título, texto, color y mensaje de WhatsApp
    // el indicador de tabs se expone para el resize
    window.__tabsInd = () => {
      const on = tabs.find((t) => t.classList.contains('is-on'));
      const ind = $('.tabs__ind', tabsWrap);
      if (on && ind) { ind.style.setProperty('--tx', on.offsetLeft + 'px'); ind.style.setProperty('--tw', on.offsetWidth + 'px'); }
    };
  }
  function positionTabsInd() { if (window.__tabsInd) window.__tabsInd(); }
  positionTabsInd();
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(() => { positionTabsInd(); sizeServices(); });

  /* ---------- Formulario → WhatsApp ---------- */
  const form = $('#quoteForm');
  if (form) {
    const okBox = $('#formOk');
    const fields = {
      nombre: $('#f-nombre'), tel: $('#f-tel'), tipo: $('#f-tipo'), zona: $('#f-zona'), m2: $('#f-m2'), det: $('#f-det')
    };
    const setErr = (el, msg) => {
      const wrap = el.closest('.field');
      const err = wrap && $('.field__err', wrap);
      if (!wrap) return;
      wrap.classList.toggle('is-bad', !!msg);
      if (err) err.textContent = msg || '';
      el.setAttribute('aria-invalid', msg ? 'true' : 'false');
    };
    const validate = (silent) => {
      let ok = true, first = null;
      const nombre = fields.nombre.value.trim();
      const tel = fields.tel.value.replace(/\D/g, '');
      if (nombre.length < 2) { setErr(fields.nombre, T[lang].errNombre); ok = false; first = first || fields.nombre; } else setErr(fields.nombre, '');
      if (tel.length < 8) { setErr(fields.tel, T[lang].errTel); ok = false; first = first || fields.tel; } else setErr(fields.tel, '');
      if (!fields.tipo.value) { setErr(fields.tipo, T[lang].errTipo); ok = false; first = first || fields.tipo; } else setErr(fields.tipo, '');
      if (first && !silent) first.focus();
      return ok;
    };
    // si hay un error a la vista al cambiar de idioma, se reescribe en el idioma nuevo (sin mover el foco)
    langHooks.push(() => { if (form.querySelector('.field.is-bad')) validate(true); });
    [fields.nombre, fields.tel, fields.tipo].forEach((el) => el.addEventListener('input', () => { if (el.closest('.field').classList.contains('is-bad')) validate(); }));
    form.addEventListener('submit', (e) => {
      e.preventDefault();
      if (!WA) return;
      if (!validate()) return;
      const g = (el) => (el.value || '').trim() || T[lang].noIndicado;
      const msg = T[lang].msgForm({ nombre: fields.nombre.value.trim(), tipo: fields.tipo.value, zona: g(fields.zona), m2: g(fields.m2), det: g(fields.det), tel: fields.tel.value.trim() });
      if (okBox) okBox.hidden = false;
      setTimeout(() => {
        const a = document.createElement('a');
        a.href = waUrl(msg); a.target = '_blank'; a.rel = 'noopener noreferrer';
        document.body.appendChild(a); a.click(); a.remove();
      }, 600);
      setTimeout(() => { if (okBox) okBox.hidden = true; form.reset(); }, 3200);
    });
  }

  /* ---------- Cambio de idioma: lo que depende del largo de los textos ---------- */
  langHooks.push(() => {
    words.length = 0; wordsLit = []; splitManifesto(); // el manifiesto se vuelve a partir en palabras
    navActive = -2; lastSy = -1;                       // indicador del menú y barra de scroll
    positionTabsInd(); sizeServices();
    if (reduce) { sy = scrollY; scrollWork(innerHeight); }
  });

  /* ---------- Arranque ---------- */
  window.addEventListener('pageshow', () => { lastSy = -1; });
  geoReveal();
})();
