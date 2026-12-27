// Shared visual effects for the redesign. Plain DOM code, started once after React mounts.
// Light on memory: no WebGL, capped canvas resolution, every loop pauses when off-screen or the tab is hidden.

const $$ = (s, r = document) => [...r.querySelectorAll(s)];
const clamp = (v, a, b) => Math.min(b, Math.max(a, v));
const css = (n) => getComputedStyle(document.documentElement).getPropertyValue(n).trim();
export const reduceMotion = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches;
const fine = () => window.matchMedia('(pointer: fine)').matches;
const DPR = () => Math.min(window.devicePixelRatio || 1, 1.5);

/* ---------- toast ---------- */
const ICON_OK = '<svg viewBox="0 0 16 16"><path d="M3 8.5l3 3 7-7"/></svg>';
const ICON_ERR = '<svg viewBox="0 0 16 16"><path d="M8 4v5M8 12h.01"/></svg>';
export function toast(title, sub = '', { type = 'ok', ms = 4000 } = {}) {
  const box = document.getElementById('toasts');
  if (!box) return;
  const t = document.createElement('div');
  t.className = 'toast' + (type === 'err' ? ' err' : '');
  t.setAttribute('role', type === 'err' ? 'alert' : 'status');
  t.innerHTML = `<span class="t-ico">${type === 'err' ? ICON_ERR : ICON_OK}</span><div><b></b><small></small></div><button class="t-close" aria-label="Close">✕</button><span class="t-bar" style="--t:${ms}ms"></span>`;
  t.querySelector('b').textContent = title;
  t.querySelector('small').textContent = sub;
  const close = () => { if (t.classList.contains('closing')) return; t.classList.add('closing'); setTimeout(() => t.remove(), 420); };
  t.querySelector('.t-close').onclick = close;
  box.appendChild(t);
  setTimeout(close, ms);
  const all = $$('.toast:not(.closing)', box);
  if (all.length > 3) all[0].querySelector('.t-close').click();
}

/* ---------- confetti (canvas created only while it runs) ---------- */
export function confetti(x, y) {
  if (reduceMotion()) return;
  const cv = document.createElement('canvas');
  cv.className = 'confetti-canvas';
  document.body.appendChild(cv);
  const d = DPR();
  cv.width = window.innerWidth * d; cv.height = window.innerHeight * d;
  const g = cv.getContext('2d');
  const colors = [css('--a1'), css('--a2'), css('--a3'), '#ffd166', '#ffffff'];
  let pieces = Array.from({ length: 150 }, (_, i) => {
    const a = Math.random() * Math.PI * 2, v = 6 + Math.random() * 10;
    return { x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v - 7, g: 0.28 + Math.random() * 0.12, w: 6 + Math.random() * 6, h: 4 + Math.random() * 6, r: Math.random() * 6, vr: (Math.random() - 0.5) * 0.4, c: colors[i % colors.length], life: 1 };
  });
  const draw = () => {
    g.clearRect(0, 0, cv.width, cv.height);
    pieces = pieces.filter((p) => p.life > 0 && p.y < window.innerHeight + 40);
    for (const p of pieces) {
      p.vx *= 0.985; p.vy = p.vy * 0.985 + p.g; p.x += p.vx; p.y += p.vy; p.r += p.vr; p.life -= 0.006;
      g.save(); g.globalAlpha = clamp(p.life * 1.5, 0, 1); g.translate(p.x * d, p.y * d); g.rotate(p.r);
      g.fillStyle = p.c; g.fillRect(-p.w * d / 2, -p.h * d / 2, p.w * d, p.h * d * Math.abs(Math.cos(p.r * 2)));
      g.restore();
    }
    if (pieces.length) requestAnimationFrame(draw); else cv.remove();
  };
  requestAnimationFrame(draw);
}

/* ---------- theme ---------- */
export const THEMES = [['obsidian', 'Obsidian · Crimson · Cobalt'], ['burgundy', 'Burgundy · Ivory'], ['neon', 'Neon · Cobalt'], ['sage', 'Sage · Ivory']];
export function setTheme(t, e) {
  const apply = () => {
    document.documentElement.dataset.theme = t;
    try { localStorage.setItem('ws-theme', t); } catch (_) {}
    window.dispatchEvent(new Event('themechange'));
  };
  if (!document.startViewTransition || reduceMotion() || !e) return apply();
  const x = e.clientX, y = e.clientY;
  const r = Math.hypot(Math.max(x, window.innerWidth - x), Math.max(y, window.innerHeight - y));
  document.documentElement.classList.add('theme-vt');
  const vt = document.startViewTransition(apply);
  vt.finished.finally(() => document.documentElement.classList.remove('theme-vt'));
  vt.ready.then(() => document.documentElement.animate(
    { clipPath: [`circle(0px at ${x}px ${y}px)`, `circle(${r}px at ${x}px ${y}px)`] },
    { duration: 700, easing: 'cubic-bezier(.22,1,.36,1)', pseudoElement: '::view-transition-new(root)' }));
}

/* ---------- counters ---------- */
function countUp(el) {
  if (el.dataset.done) return;
  el.dataset.done = '1';
  const raw = el.dataset.count;                        // e.g. "1.2", "130", "99.0"
  const end = parseFloat(raw), dec = (raw.split('.')[1] || '').length;
  el.classList.add('pop');
  if (reduceMotion() || !end) { el.textContent = raw; return; }
  const t0 = performance.now(), dur = 1400;
  const step = (t) => {
    const k = clamp((t - t0) / dur, 0, 1), e = k === 1 ? 1 : 1 - Math.pow(2, -10 * k);
    el.textContent = (end * e).toFixed(dec);
    if (k < 1) requestAnimationFrame(step);
  };
  requestAnimationFrame(step);
}

/* ---------- text scramble: mono labels decode into place ---------- */
const GLYPHS = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789#%&*+=/<>';
export function scramble(el, dur = 700) {
  if (!el || reduceMotion() || el.dataset.busy) return;
  const final = el.dataset.text || el.textContent;
  el.dataset.text = final; el.dataset.busy = '1';
  const t0 = performance.now();
  const step = (t) => {
    const k = clamp((t - t0) / dur, 0, 1), n = Math.floor(final.length * k);
    let s = final.slice(0, n);
    for (let i = n; i < final.length; i++) s += /\s/.test(final[i]) ? final[i] : GLYPHS[(Math.random() * GLYPHS.length) | 0];
    el.textContent = s;
    if (k < 1) requestAnimationFrame(step); else { el.textContent = final; delete el.dataset.busy; }
  };
  requestAnimationFrame(step);
}

/* ---------- custom cursor: dot follows the pointer, ring eases after it; the loop sleeps when the ring settles ---------- */
function initCursor(on) {
  const root = document.querySelector('.cursor');
  if (!root || !fine() || reduceMotion()) return () => {};
  const html = document.documentElement;
  const ring = root.querySelector('.c-ring'), dot = root.querySelector('.c-dot'), label = root.querySelector('.c-label');
  let x = 0, y = 0, rx = 0, ry = 0, raf = 0, live = false;
  const loop = () => {
    rx += (x - rx) * 0.2; ry += (y - ry) * 0.2;
    ring.style.transform = `translate3d(${rx.toFixed(1)}px, ${ry.toFixed(1)}px, 0)`;
    raf = Math.abs(x - rx) + Math.abs(y - ry) > 0.3 ? requestAnimationFrame(loop) : 0;
  };
  html.classList.add('has-cursor');
  on(window, 'pointermove', (e) => {
    if (e.pointerType && e.pointerType !== 'mouse') return;
    x = e.clientX; y = e.clientY;
    dot.style.transform = `translate3d(${x}px, ${y}px, 0)`;
    if (!live) { live = true; rx = x; ry = y; root.classList.add('on'); }
    if (!raf) raf = requestAnimationFrame(loop);
  }, { passive: true });
  on(document, 'pointerover', (e) => {
    const t = e.target;
    if (!t || !t.closest) return;
    const field = t.closest('input, textarea, select');
    const lab = !field && t.closest('[data-cursor]');
    const link = !field && !lab && t.closest('a, button, [role="button"], [role="tab"], [role="radio"], label');
    if (lab) label.textContent = lab.dataset.cursor;
    root.classList.toggle('is-label', !!lab);
    root.classList.toggle('is-link', !!link);
    root.classList.toggle('is-text', !!field);
  });
  on(window, 'pointerdown', () => root.classList.add('is-down'));
  on(window, 'pointerup', () => root.classList.remove('is-down'));
  on(document, 'mouseout', (e) => { if (!e.relatedTarget) { live = false; root.classList.remove('on'); } });
  return () => { html.classList.remove('has-cursor'); cancelAnimationFrame(raf); };
}

/* ---------- init all effects; returns a cleanup function ---------- */
export function initFx() {
  const offs = [];
  const on = (t, ev, fn, o) => { t.addEventListener(ev, fn, o); offs.push(() => t.removeEventListener(ev, fn, o)); };

  // pause CSS loops when the tab is hidden
  on(document, 'visibilitychange', () => document.documentElement.classList.toggle('paused', document.hidden));

  // reveal + counters + label decode
  const show = (el) => {
    el.classList.add('in');
    $$('[data-count]', el).forEach(countUp);
    $$('[data-scramble-in]', el).forEach((s) => scramble(s, 800));
  };
  const io = new IntersectionObserver((es) => es.forEach((en) => { if (en.isIntersecting) { show(en.target); io.unobserve(en.target); } }),
    { threshold: 0.12, rootMargin: '0px 0px -6% 0px' });
  $$('.reveal, .big-word, .sh').forEach((el) => io.observe(el));
  const safety = setTimeout(() => $$('.reveal:not(.in), .big-word:not(.in), .sh:not(.in)').forEach((el) => {
    const r = el.getBoundingClientRect();
    if (r.top < window.innerHeight && r.bottom > 0) { show(el); io.unobserve(el); }
  }), 1200);

  // marquees only run while on screen
  const mio = new IntersectionObserver((es) => es.forEach((en) => en.target.classList.toggle('run', en.isIntersecting)));
  $$('.marquee, .band').forEach((el) => mio.observe(el));

  // nav: sliding pill under the section in view
  const links = $$('.menu-link'), pill = document.querySelector('.menu-pill');
  let cur = '';
  const mark = (id) => {
    cur = id;
    let act = null;
    links.forEach((a) => { const m = a.getAttribute('href') === '#' + id; a.classList.toggle('active', m); if (m) act = a; });
    if (!pill) return;
    if (act) { pill.style.width = act.offsetWidth + 'px'; pill.style.transform = `translateX(${act.offsetLeft}px)`; pill.classList.add('on'); }
    else pill.classList.remove('on');
  };
  const sio = new IntersectionObserver((es) => es.forEach((en) => { if (en.isIntersecting) mark(en.target.id); }), { rootMargin: '-45% 0px -50% 0px' });
  $$('main section[id]').forEach((s) => sio.observe(s));
  on(window, 'resize', () => cur && mark(cur), { passive: true });

  // hover decode on small mono links
  on(document, 'pointerover', (e) => {
    const s = e.target.closest && e.target.closest('[data-scramble]');
    if (s && !s.contains(e.relatedTarget)) scramble(s, 450);
  });

  const stopCursor = initCursor(on);

  // cursor glow
  const glow = document.querySelector('.cursor-glow');
  if (glow && fine()) on(window, 'pointermove', (e) => { glow.style.setProperty('--cx', e.clientX + 'px'); glow.style.setProperty('--cy', e.clientY + 'px'); }, { passive: true });

  // tilt + glare, spotlight, magnetic (delegated, so cards rendered later also work)
  if (fine() && !reduceMotion()) {
    on(document, 'pointermove', (e) => {
      const tilt = e.target.closest && e.target.closest('[data-tilt]');
      if (tilt) {
        const max = +tilt.dataset.tiltMax || 8, r = tilt.getBoundingClientRect();
        const px = (e.clientX - r.left) / r.width, py = (e.clientY - r.top) / r.height;
        tilt.classList.add('tilting');
        tilt.style.setProperty('--ry', ((px - 0.5) * max * 2).toFixed(2) + 'deg');
        tilt.style.setProperty('--rx', ((0.5 - py) * max * 2).toFixed(2) + 'deg');
        const gl = tilt.querySelector('.glare');
        if (gl) { gl.style.setProperty('--gx', px * 100 + '%'); gl.style.setProperty('--gy', py * 100 + '%'); }
      }
      const spot = e.target.closest && e.target.closest('.spot');
      if (spot) { const r = spot.getBoundingClientRect(); spot.style.setProperty('--mx', e.clientX - r.left + 'px'); spot.style.setProperty('--my', e.clientY - r.top + 'px'); }
      const mag = e.target.closest && e.target.closest('.magnetic');
      if (mag) { const r = mag.getBoundingClientRect(); mag.style.setProperty('--bx', (e.clientX - r.left - r.width / 2) * 0.22 + 'px'); mag.style.setProperty('--by', (e.clientY - r.top - r.height / 2) * 0.3 + 'px'); }
    }, { passive: true });
    on(document, 'pointerout', (e) => {
      const tilt = e.target.closest && e.target.closest('[data-tilt]');
      if (tilt && !tilt.contains(e.relatedTarget)) { tilt.classList.remove('tilting'); tilt.style.setProperty('--rx', '0deg'); tilt.style.setProperty('--ry', '0deg'); }
      const mag = e.target.closest && e.target.closest('.magnetic');
      if (mag && !mag.contains(e.relatedTarget)) { mag.style.setProperty('--bx', '0px'); mag.style.setProperty('--by', '0px'); }
    });
  }

  // scroll-linked timeline fill + page progress bar
  const tl = document.querySelector('.timeline');
  const bar = document.querySelector('.progress i');
  const onScroll = () => {
    const nav = document.getElementById('nav');
    if (nav) nav.classList.toggle('scrolled', window.scrollY > 30);
    if (bar) { const max = document.documentElement.scrollHeight - window.innerHeight; bar.style.transform = `scaleX(${max > 0 ? clamp(window.scrollY / max, 0, 1).toFixed(4) : 0})`; }
    if (!tl) return;
    const r = tl.getBoundingClientRect();
    const fill = tl.querySelector('.tl-fill');
    if (fill) fill.style.setProperty('--p', clamp((window.innerHeight * 0.6 - r.top) / r.height, 0, 1).toFixed(3));
    $$('.tl-item', tl).forEach((it) => it.classList.toggle('lit', it.getBoundingClientRect().top < window.innerHeight * 0.6));
  };
  on(window, 'scroll', onScroll, { passive: true });
  onScroll();

  return () => { offs.forEach((f) => f()); io.disconnect(); mio.disconnect(); sio.disconnect(); stopCursor(); clearTimeout(safety); };
}
