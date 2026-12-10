// src/components/Hero.jsx — Professional split hero with right-side animated terminal
import { useEffect, useRef, useState } from 'react';
import styles from './Hero.module.css';
import { profile } from '../data/portfolio';

const TERMINAL_LINES = [
  { delay: 0,    text: '~/divyansh — selected work', color: '#86d9c3' },
  { delay: 550,  text: 'CardioX — 12-lead ECG platform · 1.2M ECGs validated', color: '#86d9c3' },
  { delay: 1200, text: 'TrueSkin — webcam health pre-screening · live', color: '#969ba6' },
  { delay: 1850, text: 'TriageFlow — multi-agent clinical intake · grounded', color: '#aeb2f0' },
  { delay: 2500, text: 'SiteSmith — Hinglish voice agent → live website', color: '#e7a6b2' },
  { delay: 3150, text: 'focus — LLM agents · RAG · medical-device software', color: '#e6c38f' },
  { delay: 3800, text: 'status — open to AI roles & freelance', color: '#86d9c3' },
  { delay: 4450, text: '█', color: '#86d9c3', cursor: true },
];

function TerminalLine({ line, index }) {
  const [visible, setVisible] = useState(false);
  const [text, setText] = useState('');
  useEffect(() => {
    const t1 = setTimeout(() => setVisible(true), line.delay);
    if (!line.cursor) {
      let i = 0;
      const t2 = setTimeout(() => {
        const iv = setInterval(() => {
          setText(line.text.slice(0, ++i));
          if (i >= line.text.length) clearInterval(iv);
        }, 28);
        return () => clearInterval(iv);
      }, line.delay);
      return () => { clearTimeout(t1); clearTimeout(t2); };
    }
    return () => clearTimeout(t1);
  }, [line]);
  if (!visible) return null;
  return (
    <div className={`${styles.termLine} ${line.cursor ? styles.termCursor : ''}`} style={{ color: line.color }}>
      {line.cursor ? '█' : text}
    </div>
  );
}

function LiveStats() {
  const [time, setTime] = useState(new Date());
  useEffect(() => { const iv = setInterval(() => setTime(new Date()), 1000); return () => clearInterval(iv); }, []);
  return (
    <div className={styles.liveStats}>
      <div className={styles.statRow}><span className={styles.statKey}>LOCAL_TIME</span><span className={styles.statVal}>{time.toLocaleTimeString()}</span></div>
      <div className={styles.statRow}><span className={styles.statKey}>UPTIME</span><span className={styles.statVal} style={{ color: '#86d9c3' }}>99.9%</span></div>
      <div className={styles.statRow}><span className={styles.statKey}>MODE</span><span className={styles.statVal} style={{ color: '#ffd166' }}>CREATIVE</span></div>
      <div className={styles.statRow}><span className={styles.statKey}>THREAT_LVL</span><span className={styles.statVal} style={{ color: '#f87171' }}>MINIMAL</span></div>
    </div>
  );
}

export default function Hero() {
  const h1Ref = useRef(null);
  useEffect(() => { setTimeout(() => h1Ref.current?.classList.add(styles.visible), 100); }, []);

  return (
    <section id="hero" className={styles.hero}>
      {/* LEFT — text content */}
      <div className={styles.left}>
        <div className={styles.badge}>
          <span className={styles.badgeDot} />
          <span>Available for opportunities</span>
        </div>
        <div className={styles.eyebrow}>
          <div className={styles.eyeLine} />
          <span>LLM Agents · RAG · Medical-Device Software</span>
        </div>
        <h1 ref={h1Ref} className={styles.h1}>
          <span className={styles.l1}>Divyansh</span>
          <span className={styles.l2}>Srivastava</span>
        </h1>
        <p className={styles.desc}>
          I build AI and software where mistakes are expensive — LLM agents that are
          rules-first and grounding-checked, and medical-device software. Primary developer of CardioX, a 12-lead ECG
          platform validated on 1.2 million ECGs.
        </p>
        <div className={styles.btns}>
          <a href="#projects" className={styles.btnPrimary}>
            <span className={styles.btnIcon}>▶</span> View Work
          </a>
          <a href={profile.resume} download className={styles.btnOutline}>
            <span className={styles.btnIcon}>↓</span> Résumé
          </a>
        </div>
        <div className={styles.stats}>
          {[
            { num: '130K', label: 'Lines Owned' },
            { num: '60+', label: 'Arrhythmia Types' },
            { num: '1.2M', label: 'ECGs Validated' },
            { num: '1.5 yr', label: 'Shipping' },
          ].map(s => (
            <div key={s.label} className={styles.statBox}>
              <div className={styles.statNum}>{s.num}</div>
              <div className={styles.statLabel}>{s.label}</div>
            </div>
          ))}
        </div>
      </div>

      {/* RIGHT — creative animated panel */}
      <div className={styles.right}>
        {/* scan lines overlay */}
        <div className={styles.scanlines} />

        {/* top bar */}
        <div className={styles.panelBar}>
          <div className={styles.panelDots}>
            <span style={{ background: '#ef4444' }} />
            <span style={{ background: '#e6c38f' }} />
            <span style={{ background: '#86d9c3' }} />
          </div>
          <span className={styles.panelTitle}>CLINICAL_SYS v4.2 — SECURE</span>
          <div className={styles.panelLed} />
        </div>

        {/* terminal */}
        <div className={styles.terminal}>
          {TERMINAL_LINES.map((line, i) => (
            <TerminalLine key={i} line={line} index={i} />
          ))}
        </div>

        {/* live stats grid */}
        <LiveStats />

        {/* skill bars */}
        <div className={styles.skillBars}>
          {[
            { label: 'Python / Medical', pct: 97, color: '#86d9c3' },
            { label: 'React.js / TS',    pct: 94, color: '#aeb2f0' },
            { label: 'Signal Processing',pct: 90, color: '#e6c38f' },
            { label: 'LLM Agents / RAG', pct: 85, color: '#e7a6b2' },
            { label: 'AWS / DevOps',     pct: 80, color: '#60a5fa' },
          ].map(s => (
            <div key={s.label} className={styles.barRow}>
              <div className={styles.barMeta}>
                <span className={styles.barLabel}>{s.label}</span>
                <span className={styles.barPct} style={{ color: s.color }}>{s.pct}%</span>
              </div>
              <div className={styles.barTrack}>
                <div className={styles.barFill} style={{ '--w': `${s.pct}%`, '--c': s.color }} />
              </div>
            </div>
          ))}
        </div>

        {/* bottom status */}
        <div className={styles.panelFooter}>
          <span className={styles.footerPing}><span className={styles.pingDot} />ONLINE</span>
          <span className={styles.footerLoc}>📍 Delhi NCR, India</span>
          <span className={styles.footerCode}>SYS::OK</span>
        </div>

        {/* corner decorations */}
        <div className={`${styles.corner} ${styles.cornerTL}`} />
        <div className={`${styles.corner} ${styles.cornerTR}`} />
        <div className={`${styles.corner} ${styles.cornerBL}`} />
        <div className={`${styles.corner} ${styles.cornerBR}`} />
      </div>
    </section>
  );
}
