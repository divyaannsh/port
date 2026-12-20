// src/components/Sections.jsx
// All portfolio sections bundled
import { useRef, useEffect, useState } from 'react';
import { SectionHeader, RevealItem } from './Section';
import ProjectCarousel from './ProjectCarousel';
import FeaturedWork from './FeaturedWork';
import ConceptReel from './ConceptReel';
import { experience, projects, hackathons, skills, testimonials, caseStudies, profile } from '../data/portfolio';
import styles from './Sections.module.css';

// Initials from a name, e.g. "Gagan Arora" → "GA".
const initials = (name) => name.trim().split(/\s+/).slice(0, 2).map((w) => w[0]).join('').toUpperCase();

// Count up a number when it scrolls into view (no deps).
function CountUp({ end, suffix = '', dur = 1400 }) {
  const ref = useRef(null);
  const [val, setVal] = useState(0);
  const dec = (String(end).split('.')[1] || '').length; // keep decimals, e.g. 1.2M
  useEffect(() => {
    const el = ref.current; if (!el) return;
    const io = new IntersectionObserver(([e]) => {
      if (!e.isIntersecting) return; io.disconnect();
      const t0 = performance.now();
      const tick = (t) => {
        const p = Math.min(1, (t - t0) / dur);
        setVal(+(end * (1 - Math.pow(1 - p, 3))).toFixed(dec));
        if (p < 1) requestAnimationFrame(tick);
      };
      requestAnimationFrame(tick);
    }, { threshold: 0.4 });
    io.observe(el); return () => io.disconnect();
  }, [end, dur, dec]);
  return <span ref={ref}>{val.toLocaleString('en-IN', { minimumFractionDigits: dec })}{suffix}</span>;
}

// ─── About ────────────────────────────────────────────────────────
export function About() {
  const techs = ['Python', 'TypeScript', 'LangGraph', 'LangChain', 'Claude API', 'Groq', 'FAISS', 'Whisper', 'PyTorch', 'FastAPI', 'Node.js', 'React', 'PyQt5', 'SciPy', 'AWS', 'PostgreSQL', 'Docker'];
  const focus = [
    { k: 'Applied AI', d: 'LLM agents, RAG, structured output, grounding checks, voice, text-to-SQL' },
    { k: 'Clinical Software', d: '12-lead ECG, CPAP telemetry, PyQt5 desktop, HL7 & IEC 62304' },
    { k: 'Signal Processing', d: 'QRS detection, filtering, rPPG, noise + artifact handling' },
    { k: 'Full-Stack & Cloud', d: 'React, Node, FastAPI, AWS Lambda / IoT Core / S3' },
  ];
  const counters = [
    { n: 130, s: 'K', l: 'Lines owned' },
    { n: 60, s: '+', l: 'Arrhythmia types' },
    { n: 1.2, s: 'M', l: 'ECGs evaluated' },
    { n: 3, s: '', l: 'Products shipped' },
  ];
  return (
    <section id="about" className={`${styles.about} ${styles.bgAlt}`}>
      <div className={styles.sw}>
        <SectionHeader num="// 01 — about" title="The engineer <em>behind</em> the code" />
        <div className={styles.aboutGrid}>
          <RevealItem>
            <div className={styles.portrait}>
              <div className={styles.portraitImgWrap}>
                <img src={profile.photo} alt="Divyansh Srivastava" className={styles.portraitImg} loading="lazy" />
                <span className={styles.portraitRing} aria-hidden="true" />
              </div>
              <div className={styles.portraitName}>{profile.name}</div>
              <div className={styles.portraitRole}>Software Engineer · Applied AI + Clinical</div>
              <div className={styles.portraitStatus}><span className={styles.pulse} /> Open to roles &amp; freelance</div>
              <div className={styles.portraitLinks}>
                <a href={`tel:${profile.phone}`} aria-label="Call">Call</a>
                <a href={`https://wa.me/${profile.whatsapp}`} target="_blank" rel="noreferrer">WhatsApp</a>
                <a href={profile.resume} download>Résumé</a>
              </div>
            </div>
          </RevealItem>
          <RevealItem delay={0.12}>
            <div className={styles.aboutText}>
              <p>I build software where mistakes are expensive — <strong>medical devices, ECG interpretation and clinical workflows</strong> — and I like problems that sit between hardware, signal and UI.</p>
              <p>At <span className={styles.hl}>Deckmount Electronics</span> I'm the primary developer across a medical-device line: <strong>CardioX</strong> (12-lead ECG platform, 585/779 commits on a 130K-line app, 55 clinical findings, evaluated on 1.2 million ECGs), <strong>ResproX</strong> (CPAP telemetry portal over AWS IoT Core), <strong>SleepSense</strong> (CDSCO-certified sleep-study software) and <strong>Muster</strong> (zero-knowledge attendance &amp; payroll).</p>
              <p>Before that, <span className={styles.hl}>Zidio Development</span> (React/TypeScript products, real-time APIs) and <span className={styles.hl}>Ingelt Marketing</span> (responsive, animated front-ends). Outside work: RAG pipelines, multi-agent AI and full-stack SaaS.</p>
              <p className={styles.aboutEdu}>B.Tech, Information Technology · <strong>Inderprastha Engineering College</strong> · 8.1 GPA</p>

              <div className={styles.focusGrid}>
                {focus.map(f => (
                  <div key={f.k} className={styles.focusItem}>
                    <div className={styles.focusK}>{f.k}</div>
                    <div className={styles.focusD}>{f.d}</div>
                  </div>
                ))}
              </div>

              <div className={styles.counters}>
                {counters.map(c => (
                  <div key={c.l} className={styles.counter}>
                    <div className={styles.counterNum}><CountUp end={c.n} suffix={c.s} /></div>
                    <div className={styles.counterLbl}>{c.l}</div>
                  </div>
                ))}
              </div>

              <div className={styles.tags}>
                {techs.map(t => <span key={t} className={styles.tag}>{t}</span>)}
              </div>
            </div>
          </RevealItem>
        </div>
      </div>
    </section>
  );
}

// ─── Experience ───────────────────────────────────────────────────
export function Experience() {
  return (
    <section id="experience" className={styles.bgAlt}>
      <div className={styles.sw}>
        <SectionHeader num="// 02 — experience" title="Where I've <em>shipped</em>" />
        <div>
          {experience.map((e, i) => (
            <RevealItem key={e.company} delay={i * 0.1}>
              <div className={styles.expItem}>
                <div className={styles.expPeriod}>{e.period}</div>
                <div className={styles.expMain}>
                  <div className={styles.expCompany}>{e.company}</div>
                  <div className={styles.expRole}>{e.role}</div>
                  <div className={styles.expDesc}>{e.desc}</div>
                  {e.highlights && e.highlights.length > 0 && (
                    <>
                      <ul className={styles.expHighlights}>
                        {e.highlights.slice(0, 4).map(h => (
                          <li key={h} className={styles.expHighlight}>{h}</li>
                        ))}
                      </ul>
                      {e.highlights.length > 4 && (
                        <details className={styles.expMore}>
                          <summary>Show all {e.highlights.length} technical details</summary>
                          <ul className={styles.expHighlights}>
                            {e.highlights.slice(4).map(h => (
                              <li key={h} className={styles.expHighlight}>{h}</li>
                            ))}
                          </ul>
                        </details>
                      )}
                    </>
                  )}
                </div>
                <div className={styles.expImpact}>
                  <div className={styles.impactNum}>{e.impact.num}</div>
                  <div className={styles.impactLabel}>{e.impact.label}</div>
                </div>
              </div>
            </RevealItem>
          ))}
        </div>
      </div>
    </section>
  );
}



// ─── Projects ─────────────────────────────────────────────────────
export function Projects() {
  // Case studies get the deep treatment; everything else rides the carousel (no duplicates).
  const featured = new Set(['CardioX', 'TrueSkin', 'TriageFlow', 'SiteSmith']);
  const moreProjects = projects.filter(p => !p.isFeatured && ![...featured].some(f => p.name.startsWith(f)));
  return (
    <section id="projects" className={styles.bgAlt}>
      <div className={styles.sw}>
        <div className={styles.projSectionHead}>
          <SectionHeader num="// 03 — projects" title="Things I've <em>built</em>" />
          <div className={styles.yearStamp} aria-label="Year 2026">2026</div>
        </div>
        <FeaturedWork items={caseStudies} />
      </div>
      {/* full-bleed immersive carousel band */}
      <div id="more" className={styles.moreBand}>
        <div className={styles.moreBandInner}>
          <RevealItem>
            <h3 className={styles.moreHead}>More projects <span>drag, swipe or use ← →</span></h3>
          </RevealItem>
          <ProjectCarousel projects={moreProjects} />
        </div>
      </div>
    </section>
  );
}

// ─── Hackathons ───────────────────────────────────────────────────
export function Hackathons() {
  return (
    <section id="hackathons">
      <div className={styles.sw}>
        <SectionHeader num="// 04 — hackathons" title="Building under <em>pressure</em>">
          48–72 hours. No sleep. Just motivation, caffeine, and a laptop. Three competitions that shaped how I think under pressure.
        </SectionHeader>
        <div className={styles.hackGrid}>
          {hackathons.map((h, i) => (
            <RevealItem key={h.name} delay={i * 0.15}>
              <div className={styles.hackCard} style={{ '--hack-color': h.color }}>
                <div className={styles.hackGlow} />
                <div className={styles.hackPeriod}>{h.period}</div>
                <div className={styles.hackName}>{h.name}</div>
                <div className={styles.hackOrg}>{h.org}</div>
                <div className={styles.hackDesc}>{h.desc}</div>
                <div className={styles.hackBadge}>{h.badge}</div>
              </div>
            </RevealItem>
          ))}
        </div>
      </div>
    </section>
  );
}

// ─── Skills ───────────────────────────────────────────────────────
export function Skills() {
  return (
    <section id="skills" className={styles.bgAlt}>
      <div className={styles.sw}>
        <SectionHeader num="// 05 — skills" title="My <em>arsenal</em>" />
        <div className={styles.skillsWrap}>
          {skills.map((group, gi) => (
            <RevealItem key={group.label} delay={gi * 0.1}>
              <div className={styles.skillGroup} style={{ '--sg-color': group.color }}>
                <div className={styles.sgHead} style={{ color: group.color }}>{group.label}</div>
                {/* plain chips: self-rated dots read as guesswork to recruiters */}
                <div className={styles.skillChips}>
                  {group.items.map(item => (
                    <span key={item.name} className={styles.skillChip} style={{ '--dot-color': group.color }}>{item.name}</span>
                  ))}
                </div>
              </div>
            </RevealItem>
          ))}
        </div>
      </div>
    </section>
  );
}

// ─── Testimonials ─────────────────────────────────────────────────
export function Testimonials() {
  return (
    <section id="testimonials" className={styles.bgAlt}>
      <div className={styles.sw}>
        <SectionHeader num="// 06 — testimonials" title="What people <em>say</em>" />
        <div className={styles.testGrid}>
          {testimonials.map((t, i) => (
            <RevealItem key={t.author} delay={i * 0.1}>
              <div className={styles.testCard}>
                <div className={styles.testQuote}>&ldquo;</div>
                <p className={styles.testText}>{t.text}</p>
                <div className={styles.testFoot}>
                  <div className={styles.testAv} aria-hidden="true">{initials(t.author)}</div>
                  <div>
                    <div className={styles.testAuthor}>{t.author}</div>
                    <div className={styles.testRole}>{t.role}</div>
                  </div>
                </div>
              </div>
            </RevealItem>
          ))}
        </div>
      </div>
    </section>
  );
}

// ─── Demo reel ─────────────────────────────────────────────────────
// Paste a YouTube/Loom URL or a /public file path into profile.demoVideo.
function ytId(url) {
  const m = url.match(/(?:youtu\.be\/|youtube\.com\/(?:watch\?v=|embed\/|shorts\/))([\w-]{11})/);
  return m ? m[1] : null;
}
export function DemoReel() {
  const src = profile.demoVideo;
  const yt = src ? ytId(src) : null;
  const isFile = src && /\.(mp4|webm|mov)$/i.test(src);
  return (
    <section id="demo" className={styles.bgAlt}>
      <div className={styles.sw}>
        <SectionHeader num="// 07 — demo" title="See it <em>in motion</em>">
          A short walkthrough of the clinical software and AI work — the kind of detail a screenshot can&rsquo;t show.
        </SectionHeader>
        <RevealItem>
          <div className={styles.demoFrame}>
            {yt && (
              <iframe
                className={styles.demoMedia}
                src={`https://www.youtube.com/embed/${yt}`}
                title="Demo walkthrough"
                frameBorder="0"
                allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                allowFullScreen
              />
            )}
            {isFile && (
              <video className={styles.demoMedia} controls playsInline preload="metadata">
                <source src={src} />
              </video>
            )}
            {!yt && !isFile && <ConceptReel />}
          </div>
          <div className={styles.demoCta}>
            <a href="https://trueskin.chaibytes.in" target="_blank" rel="noreferrer" className={styles.btnPrimary}>▶ Try the live TrueSkin demo</a>
            <span className={styles.demoCtaNote}>Animated concept reel · real product footage coming soon</span>
          </div>
        </RevealItem>
      </div>
    </section>
  );
}

// ─── Contact ──────────────────────────────────────────────────────
export function Contact() {
  return (
    <section id="contact" className={`${styles.bgAlt} ${styles.contactSection}`}>
      <div className={styles.sw}>
        <RevealItem>
          <span className={styles.contactPre}>// 08 — let's connect</span>
          <h2 className={styles.contactBig}>
            Ready to build<br />
            <span>something great?</span>
          </h2>
          <p className={styles.contactSub}>
            Open to AI / LLM engineering roles, health-tech software and freelance work.<br />
            Let's make something people remember.
          </p>
          <div className={styles.contactLinks}>
            <a href={`mailto:${profile.email}`} className={styles.btnPrimary}>✉ Email Me</a>
            <a href={`tel:${profile.phone}`} className={styles.btnGhost}>📞 Call</a>
            <a href={`https://wa.me/${profile.whatsapp}`} target="_blank" rel="noreferrer" className={styles.btnGhost}>💬 WhatsApp</a>
            <a href={profile.resume} download className={styles.btnGhost}>↓ Résumé</a>
          </div>
          <div className={styles.contactLinks} style={{ marginTop: '1rem' }}>
            <a href={profile.linkedin} target="_blank" rel="noreferrer" className={styles.btnGhost}>↗ LinkedIn</a>
            <a href={profile.github} target="_blank" rel="noreferrer" className={styles.btnGhost}>⌥ GitHub</a>
          </div>
          <div className={styles.contactInfo}>{profile.email} · {profile.phoneDisplay} · {profile.location}</div>
        </RevealItem>
      </div>
    </section>
  );
}
