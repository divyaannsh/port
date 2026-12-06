// src/components/FeaturedWork.jsx
// Three deep case studies (problem → what I built → result) above the project carousel.
import { RevealItem } from './Section';
import styles from './FeaturedWork.module.css';

export default function FeaturedWork({ items }) {
  return (
    <div className={styles.list}>
      {items.map((c, i) => (
        <RevealItem key={c.name} delay={i * 0.08}>
          <article className={styles.study} style={{ '--accent-c': c.accent }}>
            <div className={styles.side}>
              <span className={styles.index}>{String(i + 1).padStart(2, '0')}</span>
              <div className={styles.cat}>{c.cat}</div>
              <h3 className={styles.name}>{c.name}</h3>
              <p className={styles.summary}>{c.summary}</p>
              <div className={styles.metrics}>
                {c.metrics.map((m) => (
                  <div key={m.label}><b>{m.num}</b><span>{m.label}</span></div>
                ))}
              </div>
            </div>
            <div className={styles.body}>
              <dl className={styles.steps}>
                <dt>Problem</dt><dd>{c.problem}</dd>
                <dt>What I built</dt><dd>{c.built}</dd>
                <dt>Hardest part</dt><dd>{c.hard}</dd>
              </dl>
              <div className={styles.foot}>
                <div className={styles.stack}>
                  {c.stack.map((s) => <span key={s}>{s}</span>)}
                </div>
                {c.link
                  ? <a className={styles.cta} href={c.link} target="_blank" rel="noreferrer">{c.linkLabel}</a>
                  : <span className={styles.note}>{c.linkNote}</span>}
              </div>
            </div>
          </article>
        </RevealItem>
      ))}
    </div>
  );
}
