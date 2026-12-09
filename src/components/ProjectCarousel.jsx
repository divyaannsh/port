// src/components/ProjectCarousel.jsx
// Full-screen 3D cylindrical carousel: cards sit on a rotating cylinder (CSS 3D, no WebGL) that runs
// past both edges of the screen. The front card carries the full project details and its link.
// Auto-spins slowly; drag/swipe with inertia, arrows, keyboard, or click a card to bring it to the front.
import { useCallback, useEffect, useRef, useState } from 'react';
import styles from './ProjectCarousel.module.css';

const AUTO_SPEED = 0.006;   // deg per ms while auto-spinning
const RESUME_AFTER = 3500;  // ms of rest before auto-spin resumes
const mod = (a, n) => ((a % n) + n) % n;
const clamp = (v, lo, hi) => Math.max(lo, Math.min(hi, v));

// Phones: one big card, its neighbours peeking in. Wider screens: about a third of the width,
// which makes the cylinder wide enough to run off both edges.
const cardWidthFor = (stageW) => (stageW < 700 ? Math.max(260, stageW * 0.8) : clamp(stageW * 0.34, 340, 640));

export default function ProjectCarousel({ projects }) {
  const N = projects.length;
  const step = 360 / N;
  const stageRef = useRef(null);
  const ringRef = useRef(null);
  const cardRefs = useRef([]);
  const sim = useRef({ angle: 0, vel: 0, target: 0, mode: 'auto', restSince: 0, hover: false, drag: null });
  const [cardW, setCardW] = useState(400);
  const [active, setActive] = useState(0);
  const reduced = useRef(typeof window !== 'undefined' && window.matchMedia('(prefers-reduced-motion: reduce)').matches);

  const radius = Math.round(cardW / 2 / Math.tan(Math.PI / N) + Math.max(24, cardW * 0.06));
  const perspective = Math.round(radius * 2.2);

  // card width follows the stage width
  useEffect(() => {
    const el = stageRef.current;
    if (!el) return;
    const ro = new ResizeObserver(([e]) => setCardW(Math.round(cardWidthFor(e.contentRect.width))));
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  const snapTo = useCallback((target) => {
    const s = sim.current;
    s.target = target; s.vel = 0; s.mode = 'snap';
  }, []);
  const nearest = (angle) => Math.round(angle / step) * step;
  const go = useCallback((delta) => snapTo(nearest(sim.current.target ?? sim.current.angle) - delta * step), [snapTo, step]);
  const goTo = useCallback((i) => {
    const s = sim.current;
    const cur = mod(Math.round(-s.angle / step), N);
    let d = i - cur;
    if (d > N / 2) d -= N;
    if (d < -N / 2) d += N;
    snapTo(nearest(s.angle) - d * step);
  }, [N, step, snapTo]);

  // animation loop
  useEffect(() => {
    let raf, last = performance.now();
    const s = sim.current;
    if (reduced.current) s.mode = 'rest';
    const frame = (now) => {
      const dt = Math.min(now - last, 50); last = now;
      if (s.mode === 'auto') {
        if (s.hover) snapTo(nearest(s.angle - step / 2));
        else s.angle -= AUTO_SPEED * dt;
      } else if (s.mode === 'glide') {
        s.angle += s.vel * dt;
        s.vel *= Math.pow(0.94, dt / 16);
        if (Math.abs(s.vel) < 0.02) snapTo(nearest(s.angle));
      } else if (s.mode === 'snap') {
        const diff = s.target - s.angle;
        s.angle += reduced.current ? diff : diff * Math.min(1, dt * 0.01);
        if (Math.abs(diff) < 0.05) { s.angle = s.target; s.mode = 'rest'; s.restSince = now; }
      } else if (s.mode === 'rest' && !s.hover && !reduced.current && now - s.restSince > RESUME_AFTER) {
        s.mode = 'auto';
      }
      if (ringRef.current) ringRef.current.style.transform = `translateZ(${-radius}px) rotateY(${s.angle}deg)`;
      cardRefs.current.forEach((el, i) => {
        if (!el) return;
        const facing = Math.cos(((i * step + s.angle) * Math.PI) / 180); // 1 = front, -1 = back
        el.style.opacity = String(0.25 + 0.75 * Math.max(0, facing) ** 1.5);
        el.style.filter = facing > 0.92 ? 'none' : `brightness(${0.45 + 0.4 * Math.max(0, facing)})`;
        el.style.pointerEvents = facing > 0 ? 'auto' : 'none';
      });
      const idx = mod(Math.round(-s.angle / step), N);
      setActive((prev) => (prev === idx ? prev : idx));
      raf = requestAnimationFrame(frame);
    };
    raf = requestAnimationFrame(frame);
    return () => cancelAnimationFrame(raf);
  }, [N, step, radius, snapTo]);

  // drag / swipe with inertia
  const onPointerDown = (e) => {
    if (e.target.closest('a')) return;            // let the front card's link be clicked
    const s = sim.current;
    s.drag = { x: e.clientX, angle: s.angle, t: performance.now(), lastX: e.clientX, moved: 0 };
    s.mode = 'drag'; s.vel = 0;
    stageRef.current.setPointerCapture(e.pointerId);
  };
  const onPointerMove = (e) => {
    const s = sim.current, d = s.drag;
    if (!d) return;
    const now = performance.now();
    const perPx = step / cardW;                   // one card width = one step
    s.angle = d.angle + (e.clientX - d.x) * perPx;
    s.vel = ((e.clientX - d.lastX) * perPx) / Math.max(now - d.t, 1);
    d.moved = Math.max(d.moved, Math.abs(e.clientX - d.x));
    d.lastX = e.clientX; d.t = now;
  };
  const onPointerUp = (e) => {
    const s = sim.current, d = s.drag;
    if (!d) return;
    s.drag = null;
    if (d.moved < 6) {                             // a click, not a drag
      const card = document.elementFromPoint(e.clientX, e.clientY)?.closest('[data-index]');
      if (card) return goTo(Number(card.dataset.index));
      return snapTo(nearest(s.angle));
    }
    s.mode = 'glide';
  };

  const onKeyDown = (e) => {
    if (e.key === 'ArrowRight') { e.preventDefault(); go(1); }
    if (e.key === 'ArrowLeft') { e.preventDefault(); go(-1); }
  };

  return (
    <div className={styles.wrap} role="region" aria-roledescription="carousel" aria-label="Projects">
      <div
        ref={stageRef}
        className={styles.stage}
        style={{ '--card-w': `${cardW}px`, perspective: `${perspective}px` }}
        tabIndex={0}
        onKeyDown={onKeyDown}
        onPointerDown={onPointerDown}
        onPointerMove={onPointerMove}
        onPointerUp={onPointerUp}
        onPointerCancel={onPointerUp}
        onMouseEnter={() => { sim.current.hover = true; }}
        onMouseLeave={() => { sim.current.hover = false; }}
      >
        <div ref={ringRef} className={styles.ring}>
          {projects.map((proj, i) => {
            const isFront = i === active;
            const hasLink = proj.link && proj.link !== '#';
            return (
              <article
                key={proj.name}
                ref={(el) => { cardRefs.current[i] = el; }}
                data-index={i}
                className={`${styles.card} ${isFront ? styles.front : ''}`}
                style={{ '--accent-c': proj.accent, transform: `rotateY(${i * step}deg) translateZ(${radius}px)` }}
                aria-hidden={!isFront}
              >
                <span className={styles.cardNo} aria-hidden="true">{String(i + 1).padStart(2, '0')}</span>
                <div className={styles.cardTop}>
                  <span className={styles.cat}>// {proj.cat}</span>
                  {proj.isLive && <span className={styles.live}>● Live</span>}
                </div>
                <h3 className={styles.name}>{proj.name}</h3>
                {proj.badge && <div className={styles.badge}>{proj.badge}</div>}
                <div className={styles.desc}>
                  <p>{proj.desc.replace(/\n/g, ' ')}</p>
                </div>
                {proj.stats && (
                  <div className={styles.stats}>
                    {proj.stats.map((s) => <div key={s.label}><b>{s.num}</b><span>{s.label}</span></div>)}
                  </div>
                )}
                <div className={styles.cardFoot}>
                  <div className={styles.stack}>
                    {proj.stack.slice(0, 6).map((s) => <span key={s} className={styles.pill}>{s}</span>)}
                  </div>
                  {hasLink && (
                    <a
                      href={proj.link}
                      target="_blank"
                      rel="noreferrer"
                      className={styles.cta}
                      tabIndex={isFront ? 0 : -1}
                    >
                      {proj.isLive ? 'Live demo ↗' : 'View code ↗'}
                    </a>
                  )}
                </div>
              </article>
            );
          })}
        </div>
        <div className={styles.floor} aria-hidden="true" />
      </div>

      <div className={styles.controls}>
        <button className={styles.arrow} onClick={() => go(-1)} aria-label="Previous project">←</button>
        <span className={styles.counter}>{String(active + 1).padStart(2, '0')} / {String(N).padStart(2, '0')}</span>
        <button className={styles.arrow} onClick={() => go(1)} aria-label="Next project">→</button>
      </div>
      <p className={styles.srOnly} aria-live="polite">{projects[active].name}</p>
    </div>
  );
}
