// Redesigned portfolio. All content comes from ../data/portfolio.js.
import { useEffect, useRef, useState } from 'react';
import { experience, projects, hackathons, openSource, skills, testimonials, caseStudies, profile } from '../data/portfolio';
import { initFx, toast, confetti, setTheme, THEMES, reduceMotion } from './fx';

const Arrow = () => <svg viewBox="0 0 16 16"><path d="M3 8h10M9 4l4 4-4 4" /></svg>;
const Learn = ({ href, children, ...rest }) => (
  <a className="learn" href={href} {...rest}>{children} <span className="learn-arrow"><Arrow /></span></a>
);
const ext = (url) => /^https?:/.test(url || '');
const first = profile.name.split(' ')[0];
const pad = (n) => String(n).padStart(2, '0');
const now = experience[0];

/* project categories for the filter */
const tagOf = (p) => {
  const c = p.cat.toLowerCase();
  const t = [];
  if (/\bai\b|nlp|rag|vision|agent/.test(c)) t.push('ai');
  if (/medical|clinical/.test(c)) t.push('health');
  if (/client/.test(c)) t.push('client');
  if (!t.length || /saas|e-commerce|full-stack|creative|analytics/.test(c)) t.push('build');
  return t;
};
const FILTERS = [['all', 'All'], ['ai', 'Applied AI'], ['health', 'Healthcare'], ['client', 'Client work'], ['build', 'Products & web']];

/* ================= small pieces ================= */
const fmtTime = () => {
  try { return new Intl.DateTimeFormat('en-US', { hour: 'numeric', minute: '2-digit', timeZone: 'Asia/Kolkata' }).format(new Date()); } catch (_) { return ''; }
};
function Clock() {
  const [t, setT] = useState(fmtTime);
  useEffect(() => { const iv = setInterval(() => setT(fmtTime()), 20000); return () => clearInterval(iv); }, []);
  return <span className="clock">{t} IST</span>;
}

/* Section title: words rise out of a mask; {em: '…'} parts use the italic serif. */
function SectionHead({ n, label, title, sub }) {
  let w = 0;
  const out = [];
  title.forEach((seg, si) => {
    const em = typeof seg === 'object';
    (em ? seg.em : seg).split(/(\s+)/).forEach((part, pi) => {
      if (!part) return;
      if (/^\s+$/.test(part)) { out.push(' '); return; }
      out.push(<span className={'mw' + (em ? ' it' : '')} key={si + '-' + pi}><span style={{ '--i': w++ }}>{em ? <em>{part}</em> : part}</span></span>);
    });
  });
  return (
    <header className="sh">
      <div className="sh-meta"><span className="sh-idx">({pad(n)})</span><span className="sh-label" data-scramble-in>{label}</span><i className="sh-rule" /></div>
      <div className={'sh-main' + (sub ? '' : ' solo')}>
        <h2 className="sh-title">{out}</h2>
        {sub && <p className="sh-sub">{sub}</p>}
      </div>
    </header>
  );
}

/* First visit in a session: short count-up, then the curtain lifts. */
function Intro({ onLift, onDone }) {
  const [n, setN] = useState(0);
  const [lift, setLift] = useState(false);
  const cb = useRef({ onLift, onDone });
  cb.current = { onLift, onDone };
  useEffect(() => {
    let raf = 0;
    let t1 = 0;
    const t0 = performance.now();
    const step = (t) => {
      const k = Math.min(1, (t - t0) / 1150);
      setN(Math.round((1 - Math.pow(1 - k, 3)) * 100));
      if (k < 1) { raf = requestAnimationFrame(step); return; }
      setLift(true);
      cb.current.onLift();
      t1 = setTimeout(() => cb.current.onDone(), 1000);
    };
    raf = requestAnimationFrame(step);
    return () => { cancelAnimationFrame(raf); clearTimeout(t1); };
  }, []);
  return (
    <div className={'intro' + (lift ? ' lift' : '')} aria-hidden="true">
      <div className="intro-row"><span>{profile.name}</span><span>Portfolio © {new Date().getFullYear()}</span></div>
      <div className="intro-mid">
        <span className="intro-word"><span>Engineering software</span></span>
        <span className="intro-word"><em>people trust.</em></span>
      </div>
      <div className="intro-row bottom">
        <span className="intro-n">{String(n).padStart(3, '0')}</span>
        <span className="intro-bar"><i style={{ transform: `scaleX(${n / 100})` }} /></span>
      </div>
    </div>
  );
}

/* ================= shell ================= */
function ThemeMenu() {
  const [open, setOpen] = useState(false);
  const [cur, setCur] = useState(() => document.documentElement.dataset.theme || 'obsidian');
  const box = useRef(null);
  useEffect(() => {
    const h = () => setCur(document.documentElement.dataset.theme);
    window.addEventListener('themechange', h);
    return () => window.removeEventListener('themechange', h);
  }, []);
  useEffect(() => {
    if (!open) return undefined;
    const away = (e) => { if (box.current && !box.current.contains(e.target)) setOpen(false); };
    const esc = (e) => { if (e.key === 'Escape') setOpen(false); };
    document.addEventListener('pointerdown', away);
    document.addEventListener('keydown', esc);
    return () => { document.removeEventListener('pointerdown', away); document.removeEventListener('keydown', esc); };
  }, [open]);
  return (
    <div className="tmenu" ref={box}>
      <button className="tm-btn" aria-label="Colour theme" aria-haspopup="true" aria-expanded={open} onClick={() => setOpen(!open)}>
        <span className="theme-dot" data-t={cur} />
      </button>
      <div className={'tm-pop' + (open ? ' open' : '')} role="menu" aria-label="Colour theme">
        <span className="tm-k">Theme</span>
        {THEMES.map(([t, n], k) => (
          <button key={t} role="menuitemradio" aria-checked={cur === t} tabIndex={open ? 0 : -1} style={{ '--i': k }} onClick={(e) => { setTheme(t, e); setOpen(false); }}>
            <span className="theme-dot" data-t={t} /><span>{n}</span>
          </button>
        ))}
      </div>
    </div>
  );
}

function Nav() {
  const [open, setOpen] = useState(false);
  useEffect(() => { document.body.classList.toggle('menu-open', open); }, [open]);
  const links = [['#work', 'Work'], ['#experience', 'Experience'], ['#projects', 'Projects'], ['#opensource', 'Open source'], ['#skills', 'Skills'], ['#contact', 'Contact']];
  return (
    <>
      <header className="nav-wrap">
        <nav className="nav" id="nav" aria-label="Main">
          <a href="#top" className="logo" aria-label="Home"><span className="logo-mark" /><span>{first}<b>.</b></span></a>
          <ul className="menu">
            <li className="menu-pill" aria-hidden="true" />
            {links.map(([h, l]) => <li key={h}><a className="menu-link" href={h}><span className="roll" data-t={l}><span>{l}</span></span></a></li>)}
          </ul>
          <ThemeMenu />
          <a href={profile.resume} className="btn btn-sm btn-light magnetic nav-cta" download><span>Résumé</span></a>
          <button className="burger" aria-label="Menu" aria-expanded={open} onClick={() => setOpen(!open)}><i /><i /></button>
        </nav>
      </header>
      <div className={'mnav' + (open ? ' open' : '')} aria-hidden={!open}>
        <nav aria-label="Mobile">
          {links.map(([h, l], i) => <a key={h} href={h} style={{ '--i': i }} onClick={() => setOpen(false)}>{l}</a>)}
          <a href={profile.resume} download style={{ '--i': links.length }} onClick={() => setOpen(false)}>Résumé ↓</a>
          <div className="mnav-themes" aria-label="Colour theme">
            {THEMES.map(([t, n]) => <button key={t} className="theme-dot" data-t={t} aria-label={n} onClick={(e) => setTheme(t, e)} />)}
          </div>
        </nav>
      </div>
    </>
  );
}

/* ================= hero ================= */
const SWAP = ['LLM agents', 'clinical software', 'RAG systems', 'voice AI', 'full-stack apps'];
function Hero({ ready }) {
  const [i, setI] = useState(0);
  const [phase, setPhase] = useState('');
  useEffect(() => {
    if (!ready || reduceMotion()) return undefined;
    let t2 = 0;
    const iv = setInterval(() => {
      setPhase('out');
      t2 = setTimeout(() => { setI((x) => (x + 1) % SWAP.length); setPhase('pre'); requestAnimationFrame(() => requestAnimationFrame(() => setPhase(''))); }, 480);
    }, 2800);
    return () => { clearInterval(iv); clearTimeout(t2); };
  }, [ready]);
  return (
    <section className={'hero' + (ready ? ' is-in' : '')} id="top">
      <div className="container">
        <div className="hero-meta hr" style={{ '--d': '.05s' }}>
          <a href="#contact" className="avail"><span className="pulse-dot" />Available for SDE &amp; AI engineer roles</a>
          <span className="hm">{profile.location}</span>
          <span className="hm"><Clock /></span>
        </div>
        <div className="hero-grid">
          <div className="hero-copy">
            <h1 className="headline">
              <span className="line" style={{ '--i': 0 }}><span>I build</span></span>
              <span className="line swap-line" style={{ '--i': 1 }}><span><em className={'swap ' + phase}>{SWAP[i]}</em></span></span>
              <span className="line" style={{ '--i': 2 }}><span>people trust.</span></span>
            </h1>
            <p className="lead hr" style={{ '--d': '.45s' }}>
              I’m <b>{profile.name}</b>, a software engineer in {profile.location}. I ship <b>medical-device software used in hospitals</b> and <b>LLM agents with guardrails</b>, from signal processing to the UI.
            </p>
            <div className="cta-row hr" style={{ '--d': '.55s' }}>
              <a href="#work" className="btn btn-primary magnetic"><span>See my work</span><Arrow /></a>
              <Learn href={profile.resume} download>Download résumé</Learn>
            </div>
          </div>
          <div className="hero-visual hr" style={{ '--d': '.25s' }}>
            <div className="portrait" data-tilt data-tilt-max="6">
              <div className="arch"><div className="glare" /></div>
              <div className="cut"><img src="/divyansh-portrait.webp" alt={profile.name} width="1088" height="1120" fetchpriority="high" decoding="async" /></div>
              <div className="float f1"><span className="f-ico gm">♥</span><div><b>1.2M ECGs</b><small>evaluated on CardioX</small></div></div>
              <div className="float f2"><span className="f-ico wa">✓</span><div><b>3 hospitals</b><small>500+ patients a day</small></div></div>
              <div className="float f3"><b>10-agent</b><small>SiteSmith voice → website</small></div>
            </div>
          </div>
        </div>
        <div className="hero-foot hr" style={{ '--d': '.7s' }}>
          <span className="scroll-cue" aria-hidden="true"><i />Scroll</span>
          <span className="hero-social">
            <a href={profile.github} target="_blank" rel="noopener noreferrer" data-scramble>GitHub ↗</a>
            <a href={profile.linkedin} target="_blank" rel="noopener noreferrer" data-scramble>LinkedIn ↗</a>
            <a href={`mailto:${profile.email}`} data-scramble>Email ↗</a>
          </span>
          <span className="now"><span className="now-k">Now</span>{now.role} · {now.company}</span>
        </div>
      </div>
      <div className="marquee" aria-hidden="true"><div className="marquee-track">
        {[0, 1].map((k) => ['Python', 'PyQt5', 'LangGraph', 'RAG', 'Claude API', 'Whisper', 'React', 'TypeScript', 'Node.js', 'FastAPI', 'AWS', 'HL7', 'IEC 62304'].map((t) => [<span key={k + t}>{t}</span>, <span key={k + t + 's'}>✦</span>]))}
      </div></div>
    </section>
  );
}

function Stats() {
  const s = [['1.2', 'M', 'ECGs evaluated on CardioX'], ['99.0', '%', 'HR agreement vs GE 12SL'], ['130', 'K', 'lines in a production app'], ['3', '', 'hospitals, 500+ patients/day']];
  return (
    <section className="stats container" aria-label="Highlights">
      {s.map(([n, u, l], k) => (
        <div className="stat reveal" key={l} style={{ '--d': `${k * 0.08}s` }}>
          <span className="st-idx">{pad(k + 1)}</span>
          <div className="st-val"><span className="num" data-count={n}>0</span><span className="unit">{u}</span></div>
          <p>{l}</p>
        </div>
      ))}
    </section>
  );
}

/* ================= case studies ================= */
function CaseStudies() {
  return (
    <section className="section container" id="work">
      <SectionHead n={1} label="Selected work" title={['Problems I’ve ', { em: 'actually solved' }, '.']} sub="Problem → what I built → the hard part → the result." />
      <div className="cases">
        {caseStudies.map((c, k) => (
          <article className="case-card spot reveal" key={c.name} style={{ '--acc': c.accent }}>
            <div className="cc-head">
              <span className="cc-n">{pad(k + 1)}</span>
              <div><h3>{c.name}</h3><p className="cc-cat">{c.cat}</p></div>
              {c.link ? <a className="btn btn-ghost btn-sm" href={c.link} target="_blank" rel="noopener noreferrer">{c.linkLabel || 'Open ↗'}</a> : <span className="cc-note">{c.linkNote}</span>}
            </div>
            <div className={c.cover ? 'cc-intro' : undefined}>
              <p className="cc-sum">{c.summary}</p>
              {c.cover && <figure className="cc-cover"><img src={c.cover} alt={`${c.name} preview`} loading="lazy" decoding="async" width="960" height="600" /></figure>}
            </div>
            <div className="cc-grid">
              <div><h4>Problem</h4><p>{c.problem}</p></div>
              <div><h4>What I built</h4><p>{c.built}</p></div>
              <div><h4>The hard part</h4><p>{c.hard}</p></div>
            </div>
            <div className="cc-metrics">{c.metrics.map((m) => <div key={m.label}><strong>{m.num}</strong><span>{m.label}</span></div>)}</div>
            <div className="chips">{c.stack.map((s) => <span key={s}>{s}</span>)}</div>
          </article>
        ))}
      </div>
    </section>
  );
}

/* ================= experience ================= */
function Experience() {
  const [open, setOpen] = useState(0);
  return (
    <section className="section container" id="experience">
      <SectionHead n={2} label="Experience" title={['Where I’ve ', { em: 'been building' }, '.']} sub="Medical devices, applied AI and client products since 2023." />
      <ol className="timeline">
        <div className="tl-line"><i className="tl-fill" /></div>
        {experience.map((e, k) => (
          <li className="tl-item reveal" key={e.company}>
            <span className="tl-dot" />
            <span className="tl-when">{e.period} · {e.location}</span>
            <div className="tl-top">
              <div><h3>{e.role}</h3><p className="tl-org">{e.company}</p></div>
              {e.impact && <div className="tl-impact"><strong>{e.impact.num}</strong><span>{e.impact.label}</span></div>}
            </div>
            <p>{e.desc}</p>
            <div className="chips">{e.tags.map((t) => <span key={t}>{t}</span>)}</div>
            <button className="q exp-toggle" aria-expanded={open === k} onClick={() => setOpen(open === k ? -1 : k)}>
              {open === k ? 'Hide details' : `Show ${e.highlights.length} highlights`}<span className="plus" />
            </button>
            <div className="a"><div><ul className="checks exp-list">{e.highlights.map((h) => <li key={h}>{h}</li>)}</ul></div></div>
          </li>
        ))}
      </ol>
    </section>
  );
}

/* ================= projects ================= */
function Projects() {
  const [f, setF] = useState('all');
  const [sel, setSel] = useState(null);
  const dlg = useRef(null);
  const bar = useRef(null);
  const [pill, setPill] = useState({ w: 0, x: 0 });
  const list = projects.map((p) => ({ ...p, tags: tagOf(p) }));
  const count = (k) => (k === 'all' ? list.length : list.filter((p) => p.tags.includes(k)).length);

  useEffect(() => {
    const move = () => { const b = bar.current && bar.current.querySelector('[aria-selected="true"]'); if (b) setPill({ w: b.offsetWidth, x: b.offsetLeft - 4 }); };
    move(); window.addEventListener('resize', move);
    return () => window.removeEventListener('resize', move);
  }, [f]);
  useEffect(() => {
    const d = dlg.current; if (!d) return;
    if (sel && !d.open) { d.showModal(); document.body.classList.add('menu-open'); }
    if (!sel && d.open) d.close();
  }, [sel]);
  const close = () => {
    const d = dlg.current; d.classList.add('closing');
    setTimeout(() => { d.classList.remove('closing'); setSel(null); document.body.classList.remove('menu-open'); }, 280);
  };
  const pick = (k) => {
    if (document.startViewTransition && !reduceMotion()) document.startViewTransition(() => setF(k)); else setF(k);
  };

  return (
    <section className="section container" id="projects">
      <SectionHead n={3} label="Projects" title={['Everything ', { em: 'I’ve shipped' }, '.']} sub="Filter by area. Click any project for the full story." />
      <div className="filters-row reveal">
        <div className="filters" ref={bar} role="tablist" aria-label="Filter projects">
          {FILTERS.map(([k, l]) => <button key={k} role="tab" aria-selected={f === k} onClick={() => pick(k)}>{l}<sup>{count(k)}</sup></button>)}
          <span className="filter-pill" style={{ width: pill.w, transform: `translateX(${pill.x}px)` }} />
        </div>
      </div>
      <div className="projects">
        {list.filter((p) => f === 'all' || p.tags.includes(f)).map((p) => (
          <article key={p.name} className="project spot" data-cursor="View" style={{ '--acc': p.accent, viewTransitionName: 'p-' + p.name.replace(/[^a-z0-9]/gi, '') }}
            tabIndex={0} role="button" aria-label={`Open ${p.name}`} onClick={() => setSel(p)} onKeyDown={(e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); setSel(p); } }}>
            <div className={'p-art acc-art' + (p.cover ? ' has-cover' : '')}>
              {p.cover && <img className="p-cover" src={p.cover} alt="" loading="lazy" decoding="async" width="960" height="600" />}
              <span className="p-kind">{p.cat.split('—')[0].trim()}</span>
              {p.isLive && <span className="live-dot">● Live</span>}
              {!p.cover && <b>{p.name}</b>}
              {!p.cover && p.badge && <span className="p-stat">{p.badge.replace(/^\S+\s/, '')}</span>}
            </div>
            <div className="p-body">
              {p.cover && <h3>{p.name}</h3>}
              {p.cover && p.badge && <p className="p-badge">{p.badge.replace(/^\S+\s/, '')}</p>}
              <p>{p.desc.split('\n').pop().split('. ')[0]}.</p>
              <div className="chips">{p.stack.slice(0, 4).map((s) => <span key={s}>{s}</span>)}</div>
              <span className="p-open">Details <span className="learn-arrow"><Arrow /></span></span>
            </div>
          </article>
        ))}
      </div>

      <dialog className="case" ref={dlg} onCancel={(e) => { e.preventDefault(); close(); }} onClick={(e) => { if (e.target === dlg.current) close(); }} aria-label={sel ? sel.name : 'Project'}>
        {sel && (
          <>
            <button className="case-close" onClick={close} aria-label="Close">✕</button>
            <div className={'case-art acc-art' + (sel.cover ? ' has-cover' : '')} style={{ '--acc': sel.accent }}>
              {sel.cover ? <img className="p-cover" src={sel.cover} alt={`${sel.name} preview`} decoding="async" width="960" height="600" /> : <b>{sel.name}</b>}
            </div>
            <div className="case-body">
              <span className="case-kind">{sel.cat}</span>
              <h2>{sel.name}</h2>
              {sel.badge && <p className="case-role">{sel.badge}</p>}
              {sel.stats && <div className="case-stats">{sel.stats.map((s) => <div key={s.label}><strong>{s.num}</strong><span>{s.label}</span></div>)}</div>}
              {sel.desc.split('\n').map((para) => <p className="case-p" key={para}>{para}</p>)}
              <div className="chips">{sel.stack.map((s) => <span key={s}>{s}</span>)}</div>
              <div className="case-actions">
                {ext(sel.link) && <a className="btn btn-primary" href={sel.link} target="_blank" rel="noopener noreferrer"><span>{/github/.test(sel.link) ? 'View code' : 'Open live'}</span><Arrow /></a>}
                <a className="btn btn-ghost" href="#contact" onClick={close}>Talk about this</a>
              </div>
            </div>
          </>
        )}
      </dialog>
    </section>
  );
}

/* ================= hackathons, skills, testimonials ================= */
function Hackathons() {
  return (
    <section className="section container">
      <SectionHead n={4} label="Hackathons & leadership" title={['Beyond ', { em: 'the day job' }, '.']} />
      <div className="bento hack">
        {hackathons.map((h, k) => (
          <article className="card spot reveal" data-tilt data-tilt-max="5" key={h.name} style={{ '--d': `${k * 0.08}s`, '--acc': h.color }}>
            <span className="hk-badge">{h.badge}</span>
            <h3>{h.name}</h3>
            <p className="hk-org">{h.org} · {h.period}</p>
            <p>{h.desc}</p>
          </article>
        ))}
      </div>
    </section>
  );
}

function OpenSource() {
  return (
    <section className="section container" id="opensource">
      <SectionHead n={5} label="Open source" title={['Code other people ', { em: 'merged' }, '.']} sub="Public contributions to biomedical signal-processing projects on GitHub." />
      <div className="bento oss">
        {openSource.map((o, k) => (
          <a className="card spot reveal oss-card" data-tilt data-tilt-max="4" href={o.url} target="_blank" rel="noopener noreferrer" key={o.url} style={{ '--d': `${k * 0.08}s` }} data-cursor="View">
            <div className="oss-top">
              <span className="oss-repo">{o.repo} · {o.kind}</span>
              <span className={'oss-status ' + (o.status === 'Merged' ? 'is-merged' : 'is-open')}>{o.status}</span>
            </div>
            <h3>{o.title}</h3>
            <p>{o.desc}</p>
            <div className="oss-foot">
              <ul className="oss-tags">{o.tags.map((t) => <li key={t}>{t}</li>)}</ul>
              <span className="learn">On GitHub <span className="learn-arrow"><Arrow /></span></span>
            </div>
          </a>
        ))}
      </div>
    </section>
  );
}

function Skills() {
  return (
    <section className="section container" id="skills">
      <SectionHead n={6} label="Skills" title={['The ', { em: 'toolbox' }, '.']} sub="What I use day to day, grouped by where it gets used." />
      <div className="skillset">
        {skills.map((g, k) => (
          <div className="skl-col reveal" key={g.label} style={{ '--d': `${k * 0.08}s`, '--acc': g.color }}>
            <div className="skl-head"><span className="skl-n">{pad(k + 1)}</span><h3>{g.label.replace('// ', '')}</h3></div>
            <ul>{g.items.map((it) => <li key={it.name}>{it.name}</li>)}</ul>
          </div>
        ))}
      </div>
    </section>
  );
}

/* Big moving line that leads into contact. */
function Band() {
  const items = ['Available for work', 'Let’s build something people trust'];
  return (
    <a href="#contact" className="band" data-cursor="Say hi" aria-label="Go to the contact form">
      <div className="band-track" aria-hidden="true">
        {[0, 1].map((k) => (
          <span className="band-set" key={k}>
            {items.map((t, j) => <span key={j}><b className={j % 2 ? 'o' : ''}>{t}</b><i>✦</i></span>)}
          </span>
        ))}
      </div>
    </a>
  );
}

function Testimonials() {
  return (
    <section className="section container">
      <SectionHead n={7} label="Kind words" title={['What clients ', { em: 'say' }, '.']} />
      <div className="quotes">
        {testimonials.map((t, k) => (
          <figure className="quote card spot reveal" key={t.author} style={{ '--d': `${k * 0.08}s` }}>
            <span className="q-mark" aria-hidden="true">“</span>
            <blockquote>{t.text}</blockquote>
            <figcaption><span className="q-av">{t.author[0]}</span><span><b>{t.author}</b><small>{t.role.replace('// ', '')}</small></span></figcaption>
          </figure>
        ))}
      </div>
    </section>
  );
}

/* ================= contact ================= */
function Contact() {
  const [form, setForm] = useState({ name: '', reply: '', msg: '' });
  const [errs, setErrs] = useState({});
  const [state, setState] = useState('');
  const [reason, setReason] = useState('Job opportunity');
  const [copied, setCopied] = useState(false);
  const btn = useRef(null);
  const fields = useRef({});

  const shake = (k) => { const el = fields.current[k]; if (!el) return; el.classList.remove('shake'); void el.offsetWidth; el.classList.add('shake'); };
  const send = (via) => (e) => {
    e.preventDefault();
    const er = { name: !form.name.trim(), msg: !form.msg.trim() };
    setErrs(er);
    if (er.name || er.msg) { Object.keys(er).filter((k) => er[k]).forEach(shake); toast('A couple of details missing', 'Please add your name and a message.', { type: 'err' }); return; }
    const text = `Hi ${first}, I'm ${form.name.trim()}.\nReason: ${reason}${form.reply.trim() ? `\nReach me at: ${form.reply.trim()}` : ''}\n\n${form.msg.trim()}`;
    setState('loading');
    setTimeout(() => {
      setState('done');
      const r = btn.current.getBoundingClientRect(); confetti(r.left + r.width / 2, r.top + r.height / 2);
      toast(via === 'wa' ? 'Opening WhatsApp ✓' : 'Opening your email app ✓', 'Your message is ready to send.');
      const url = via === 'wa'
        ? `https://wa.me/${profile.whatsapp}?text=${encodeURIComponent(text)}`
        : `mailto:${profile.email}?subject=${encodeURIComponent(reason + ' — ' + form.name.trim())}&body=${encodeURIComponent(text)}`;
      window.open(url, via === 'wa' ? '_blank' : '_self', 'noopener');
      setTimeout(() => setState(''), 2600);
    }, 900);
  };
  const field = (k, label, props = {}) => (
    <div className={'field' + (errs[k] ? ' error' : '')} ref={(el) => (fields.current[k] = el)}>
      {props.textarea
        ? <textarea id={'c-' + k} placeholder=" " rows="4" value={form[k]} onChange={(e) => { setForm({ ...form, [k]: e.target.value }); setErrs({ ...errs, [k]: false }); }} />
        : <input id={'c-' + k} placeholder=" " value={form[k]} autoComplete={props.ac} onChange={(e) => { setForm({ ...form, [k]: e.target.value }); setErrs({ ...errs, [k]: false }); }} />}
      <label htmlFor={'c-' + k}>{label}</label>
      {!props.textarea && <button type="button" className="clear" aria-label="Clear" onClick={() => setForm({ ...form, [k]: '' })}>×</button>}
      {props.err && <span className="err-msg">{props.err}</span>}
    </div>
  );
  return (
    <section className="section container" id="contact">
      <SectionHead n={8} label="Contact" title={['Let’s build ', { em: 'something' }, '.']} sub="Hiring, a project, or just a question. I usually reply the same day." />
      <div className="contact-card reveal">
        <div className="contact-copy">
          <p className="cc-lead">The fastest way to reach me is WhatsApp. Email works too.</p>
          <ul className="contact-list">
            <li><span>✉️</span><div><b>Email</b>
              <button className={'copy-btn' + (copied ? ' copied' : '')} type="button" onClick={async () => { try { await navigator.clipboard.writeText(profile.email); } catch (_) {} setCopied(true); toast('Email copied', profile.email); setTimeout(() => setCopied(false), 1800); }}>
                <span className="copy-ico"><svg className="i-copy" viewBox="0 0 16 16"><rect x="5" y="5" width="9" height="9" rx="2" /><path d="M11 5V3a1 1 0 0 0-1-1H3a1 1 0 0 0-1 1v7a1 1 0 0 0 1 1h2" /></svg><svg className="i-ok" viewBox="0 0 16 16"><path d="M3 8.5l3 3 7-7" /></svg></span>
                <span>{profile.email}</span>
              </button></div></li>
            <li><span>📞</span><div><b>Call / WhatsApp</b><a href={`tel:${profile.phone}`}>{profile.phoneDisplay}</a></div></li>
            <li><span>📍</span><div><b>Based in</b><p>{profile.location}</p></div></li>
          </ul>
          <div className="socials"><a href={profile.github} target="_blank" rel="noopener noreferrer">GitHub ↗</a><a href={profile.linkedin} target="_blank" rel="noopener noreferrer">LinkedIn ↗</a><a href={profile.resume} download>Résumé ↓</a></div>
        </div>
        <form className="lead-form" noValidate onSubmit={send('wa')}>
          <div className="reason" role="radiogroup" aria-label="Reason">
            {['Job opportunity', 'Freelance project', 'Just saying hi'].map((r) => (
              <button type="button" role="radio" key={r} aria-checked={reason === r} className={reason === r ? 'on' : ''} onClick={() => setReason(r)}>{r}</button>
            ))}
          </div>
          {field('name', 'Your name', { ac: 'name', err: 'Please enter your name' })}
          {field('reply', 'Email or phone (optional)', { ac: 'email' })}
          {field('msg', 'Message', { textarea: true, err: 'Please write a short message' })}
          <div className="send-row">
            <button ref={btn} className={'btn btn-primary submit magnetic ' + state} type="submit">
              <span className="s-label">Send on WhatsApp</span><span className="s-spin" />
              <svg className="s-check" viewBox="0 0 24 24"><path d="M5 12.5l4.5 4.5L19 7.5" /></svg>
            </button>
            <button type="button" className="btn btn-ghost" onClick={send('mail')}>Send by email</button>
          </div>
        </form>
      </div>
    </section>
  );
}

function Footer() {
  return (
    <footer className="footer">
      <div className="container">
        <div className="foot-top">
          <div><span className="foot-k">Email</span><a className="foot-mail" href={`mailto:${profile.email}`}>{profile.email}</a></div>
          <div><span className="foot-k">Local time</span><span className="foot-v"><Clock /></span></div>
          <div><span className="foot-k">Elsewhere</span>
            <span className="foot-links">
              <a href={profile.github} target="_blank" rel="noopener noreferrer" data-scramble>GitHub ↗</a>
              <a href={profile.linkedin} target="_blank" rel="noopener noreferrer" data-scramble>LinkedIn ↗</a>
              <a href={profile.resume} download data-scramble>Résumé ↓</a>
            </span>
          </div>
        </div>
        <div className="big-word" aria-hidden="true"><span>{first.toUpperCase()}</span></div>
        <div className="foot-row">
          <span>© {new Date().getFullYear()} {profile.name}</span>
          <span>Designed &amp; built by me · React</span>
          <a href="#top" className="learn">Back to top <span className="learn-arrow up"><svg viewBox="0 0 16 16"><path d="M8 13V3M4 7l4-4 4 4" /></svg></span></a>
        </div>
      </div>
    </footer>
  );
}

/* ================= page ================= */
export default function Portfolio({ children }) {
  const [intro, setIntro] = useState(() => {
    try { return !reduceMotion() && !sessionStorage.getItem('pf-intro'); } catch (_) { return false; }
  });
  const [ready, setReady] = useState(!intro);
  useEffect(() => initFx(), []);
  useEffect(() => { document.documentElement.classList.toggle('pf-ready', ready); }, [ready]);
  const lift = () => {
    setReady(true);
    try { sessionStorage.setItem('pf-intro', '1'); } catch (_) {}
  };
  return (
    <>
      {intro && <Intro onLift={lift} onDone={() => setIntro(false)} />}
      <a className="skip" href="#main">Skip to content</a>
      <div className="progress" aria-hidden="true"><i /></div>
      <div className="grain" aria-hidden="true" />
      <div className="aurora" aria-hidden="true"><i /><i /><i /></div>
      <div className="cursor-glow" aria-hidden="true" />
      <div className="cursor" aria-hidden="true"><span className="c-ring"><span className="c-circle"><span className="c-label" /></span></span><span className="c-dot" /></div>
      <div className="toasts" id="toasts" aria-live="polite" />
      <Nav />
      <main id="main">
        <Hero ready={ready} />
        <Stats />
        <CaseStudies />
        <Experience />
        <Projects />
        <Hackathons />
        <OpenSource />
        <Skills />
        <Testimonials />
        <Band />
        <Contact />
      </main>
      <Footer />
      {children}
    </>
  );
}
