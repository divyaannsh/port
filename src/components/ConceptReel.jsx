// src/components/ConceptReel.jsx
// An in-browser "concept reel" — auto-playing animated showcase of the three
// flagship products. No video file; everything is SVG/CSS animation.
// Honestly labelled "concept reel" so it reads as illustrative, not real footage.
import { useEffect, useState } from 'react';
import styles from './ConceptReel.module.css';

// one PQRST beat (200px wide, baseline y=120), repeated across the trace
const BEAT = [
  [0, 120], [25, 120], [35, 106], [45, 120], [60, 120],
  [66, 128], [72, 60], [78, 150], [84, 120],
  [110, 120], [130, 104], [150, 120], [200, 120],
];
const ECG_PATH = (() => {
  let d = '';
  for (let b = 0; b < 5; b++) {
    const ox = b * 200;
    BEAT.forEach(([x, y], k) => { d += `${b === 0 && k === 0 ? 'M' : 'L'}${x + ox},${y} `; });
  }
  return d.trim();
})();

const SCENES = [
  { title: 'CardioX — 12-lead ECG platform', sub: '60+ arrhythmia types · validated on 113,395 ECGs' },
  { title: 'TrueSkin — webcam pre-screening', sub: 'rPPG heart rate · skin check · sleep-apnea risk · under 5 min' },
  { title: 'TriageFlow — multi-agent intake', sub: 'symptom → urgency → drug check → draft → grounding audit' },
];

const STEPS = ['Symptoms', 'Urgency', 'Drug check', 'Draft', 'Audit'];
const DUR = 5200; // ms per scene

export default function ConceptReel() {
  const [i, setI] = useState(0);
  const [paused, setPaused] = useState(false);
  useEffect(() => {
    if (paused) return;
    const t = setTimeout(() => setI((n) => (n + 1) % SCENES.length), DUR);
    return () => clearTimeout(t);
  }, [i, paused]);

  return (
    <div
      className={styles.reel}
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
      role="group"
      aria-label="Concept reel of flagship projects"
    >
      <div className={styles.tag}><span className={styles.recDot} /> Concept reel</div>

      {/* ── Scene 1 — CardioX ECG monitor ── */}
      <div className={`${styles.scene} ${i === 0 ? styles.active : ''}`} aria-hidden={i !== 0}>
        <div className={styles.ecgGrid} />
        <svg className={styles.ecgSvg} viewBox="0 0 1000 200" preserveAspectRatio="none">
          <path className={styles.ecgGhost} d={ECG_PATH} pathLength="1" />
          {i === 0 && <path className={styles.ecgLine} d={ECG_PATH} pathLength="1" />}
        </svg>
        <div className={styles.ecgHud}>
          <div className={styles.hudHr}><b>72</b><span>BPM</span></div>
          <div className={styles.hudPills}>
            <span>LEAD II</span><span>SINUS</span><span className={styles.hudGreen}>● ACQUIRING</span>
          </div>
        </div>
      </div>

      {/* ── Scene 2 — TrueSkin webcam scan ── */}
      <div className={`${styles.scene} ${styles.sceneScan} ${i === 1 ? styles.active : ''}`} aria-hidden={i !== 1}>
        <div className={styles.faceWrap}>
          <svg viewBox="0 0 200 200" className={styles.faceSvg} aria-hidden="true">
            <ellipse cx="100" cy="92" rx="46" ry="56" className={styles.faceLine} />
            <path d="M54 150 Q100 120 146 150 L146 200 L54 200 Z" className={styles.faceLine} />
          </svg>
          <span className={`${styles.corner} ${styles.cTL}`} />
          <span className={`${styles.corner} ${styles.cTR}`} />
          <span className={`${styles.corner} ${styles.cBL}`} />
          <span className={`${styles.corner} ${styles.cBR}`} />
          {i === 1 && <span className={styles.scanLine} />}
          <span className={styles.roi}>FOREHEAD ROI</span>
        </div>
        <div className={styles.scanHud}>
          <div className={styles.heart} aria-hidden="true">♥</div>
          <div className={styles.scanReads}>
            <div><b>74</b> <span>BPM</span></div>
            <div><b>48</b> <span>ms HRV</span></div>
            <div><b>15</b> <span>br/min</span></div>
          </div>
        </div>
      </div>

      {/* ── Scene 3 — TriageFlow pipeline ── */}
      <div className={`${styles.scene} ${styles.scenePipe} ${i === 2 ? styles.active : ''}`} aria-hidden={i !== 2}>
        <div className={styles.pipe}>
          {STEPS.map((s, k) => (
            <div key={s} className={styles.pipeCol}>
              <div
                className={styles.node}
                style={i === 2 ? { animationDelay: `${k * 0.8}s` } : undefined}
              >
                <span className={styles.nodeNum}>{k + 1}</span>
              </div>
              <div className={styles.nodeLabel}>{s}</div>
              {k < STEPS.length - 1 && (
                <div className={styles.link}>
                  <span
                    className={styles.linkFill}
                    style={i === 2 ? { animationDelay: `${k * 0.8 + 0.3}s` } : undefined}
                  />
                </div>
              )}
            </div>
          ))}
        </div>
        <div className={styles.pipeNote}>Every drafted claim is audited against the intake — no hallucinated facts.</div>
      </div>

      {/* caption + controls */}
      <div className={styles.caption}>
        <div className={styles.cTitle}>{SCENES[i].title}</div>
        <div className={styles.cSub}>{SCENES[i].sub}</div>
      </div>
      <div className={styles.dots}>
        {SCENES.map((s, k) => (
          <button
            key={s.title}
            className={`${styles.dot} ${i === k ? styles.dotOn : ''}`}
            onClick={() => setI(k)}
            aria-label={`Show ${s.title}`}
          />
        ))}
      </div>
      <div className={styles.progress} key={`${i}-${paused}`}>
        <span className={paused ? styles.progPaused : ''} style={{ animationDuration: `${DUR}ms` }} />
      </div>
    </div>
  );
}
