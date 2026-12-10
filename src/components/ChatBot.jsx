// src/components/ChatBot.jsx
// Client-side assistant — no backend. Answers questions about Divyansh
// from the portfolio data using keyword intents, with graceful fallbacks.
import { useEffect, useRef, useState } from 'react';
import { profile } from '../data/portfolio';
import styles from './ChatBot.module.css';

// ── Intent knowledge base ────────────────────────────────────────────
// Each intent: keywords to match + an answer. First match wins.
const INTENTS = [
  {
    id: 'cardiox',
    keys: ['cardiox', 'ecg', 'arrhythmia', 'heart', 'deckmount', 'medical device', 'clinical'],
    a: "CardioX is a 12-lead ECG desktop platform he's the primary developer of at Deckmount — 585 of 779 commits on a 130K-line app. It detects 60+ arrhythmia / incident types, validated on 1.2 million ECGs, agreeing with GE 12SL at 99.0% HR, 97.3% QRS, 96.4% QTc.",
  },
  {
    id: 'trueskin',
    keys: ['trueskin', 'true skin', 'webcam', 'skin', 'rppg', 'sleep', 'apnea', 'pre-screen', 'prescreen'],
    a: "TrueSkin is a live, zero-hardware webcam health pre-screening platform. In under 5 minutes it does rPPG heart/breathing rate, an EfficientNet-B0 skin classifier (70.6% acc), and STOP-BANG sleep-apnea risk. Try it: https://trueskin.chaibytes.in",
  },
  {
    id: 'triageflow',
    keys: ['triage', 'triageflow', 'agent', 'langgraph', 'referral', 'multi-agent', 'grounding'],
    a: "TriageFlow is a 5-agent LangGraph pipeline that turns free-text patient intake into a referral draft where every claim is audited against the source. Safety-critical steps (urgency, drug checks) are deterministic Python, not the LLM.",
  },
  {
    id: 'sitesmith',
    keys: ['sitesmith', 'site smith', 'hinglish', 'voice agent', 'website builder', 'hackathon project', 'small business'],
    a: "SiteSmith is his hackathon project: a shop owner talks for two minutes in Hinglish and gets a live website with a WhatsApp enquiry form. A 10-agent pipeline builds it, a QA agent scores it out of 100, and the owner can edit it by voice. The conversation runs on Claude or a local Ollama model with validated structured output, and a rule-based engine takes over when there is no API key, so the demo costs nothing to run. Code: https://github.com/divyaannsh/sitesmith",
  },
  {
    id: 'ai-projects',
    keys: ['towerpulse', 'text-to-sql', 'sql', 'voicescribe', 'soap', 'reel', 'video editor', 'whisper', 'rag', 'llm', 'ai project'],
    a: "Other AI work: TowerPulse AI (text-to-SQL exception reports with SELECT-only, schema-checked queries, live: https://aisales-report-atirzagapfwkoxg9sejymv.streamlit.app/), VoiceScribe (dictation to SOAP notes with a grounding check, https://github.com/divyaannsh/voicescribe) and Reel (in-browser video editor with on-device Whisper captions, including Hindi).",
  },
  {
    id: 'clients',
    keys: ['client', 'rajindra', 'rajinder', 'chiller', 'sociapa', 'luxor', 'agency', 'ads dashboard'],
    a: "Client work, all live. Rajindra Air Conditioner is a site for an industrial chiller maker, with a chiller selector and a map of 51 installs: https://rajinder.vercel.app — The Sociapa Ads Dashboard is a multi-client ad analytics platform for a marketing agency, covering Meta, Google Ads and LinkedIn: https://sociapa.vercel.app — The Luxor corporate website was delivered for Sociapa: https://luxor-red.vercel.app",
  },
  {
    id: 'skills',
    keys: ['skill', 'stack', 'tech', 'language', 'tool', 'framework', 'know', 'good at'],
    a: "Applied AI: LangGraph, LangChain, RAG (FAISS, BM25), Claude, LLaMA 3 on Groq, Whisper, structured output and grounding checks. Clinical: Python, PyQt5, SciPy, ECG signal processing. Full-stack and cloud: React, TypeScript, Node, FastAPI, AWS Lambda / IoT Core / S3, PostgreSQL, Docker.",
  },
  {
    id: 'experience',
    keys: ['experience', 'work', 'job', 'company', 'where', 'deckmount', 'zidio', 'ingelt', 'role'],
    a: "He's at Deckmount Electronics (May 2025–present) as primary dev across a medical-device line — CardioX, ResproX (CPAP telemetry), Muster (attendance/payroll). Before: Zidio Development (React/TS, real-time APIs) and Ingelt Marketing (animated front-ends).",
  },
  {
    id: 'contact',
    keys: ['contact', 'email', 'reach', 'hire', 'available', 'phone', 'call', 'connect', 'freelance'],
    a: `Open to AI / LLM engineering roles, health-tech software and freelance. Email ${profile.email}, call ${profile.phoneDisplay}, or WhatsApp. Links are in the Contact section below.`,
  },
  {
    id: 'resume',
    keys: ['resume', 'cv', 'download', 'pdf'],
    a: "You can download his résumé — use the Résumé button in the hero or the About card. It's a one-click PDF.",
  },
  {
    id: 'education',
    keys: ['education', 'college', 'degree', 'study', 'gpa', 'b.tech', 'btech'],
    a: "B.Tech in Information Technology from Inderprastha Engineering College, 8.1 GPA.",
  },
  {
    id: 'hackathon',
    keys: ['hackathon', 'compete', 'competition', 'army', 'ibm', 'organize'],
    a: "He organized Hack Crack (100+ participants), qualified to Level 3 of the Indian Army's Sainya Ranakshetram cybersecurity challenge, and built an EV-charging solution at the IBM Hack Challenge.",
  },
];

const GREETING = {
  from: 'bot',
  text: "Hi 👋 I'm Divyansh's assistant. Ask me about his work — CardioX, TrueSkin, his stack, or how to reach him.",
};

const QUICK = [
  { label: 'What does he build?', q: 'what does he build' },
  { label: 'CardioX', q: 'cardiox' },
  { label: 'Client work', q: 'client work' },
  { label: 'His stack', q: 'skills' },
  { label: 'Hire / contact', q: 'contact' },
];

function answer(raw) {
  const q = raw.toLowerCase();
  if (/^(hi|hey|hello|yo|namaste)\b/.test(q)) return GREETING.text;
  if (/build|do|make|about|who/.test(q)) {
    const hit = INTENTS.find((i) => i.keys.some((k) => q.includes(k)));
    if (hit) return hit.a;
    return "He builds software where mistakes are expensive — medical devices, ECG interpretation, clinical workflows and applied AI. Ask about CardioX, TrueSkin or TriageFlow.";
  }
  const hit = INTENTS.find((i) => i.keys.some((k) => q.includes(k)));
  if (hit) return hit.a;
  return `I'm not sure about that one — but you can email him at ${profile.email} and he'll answer directly. Try asking about CardioX, his stack, or hackathons.`;
}

export default function ChatBot() {
  const [open, setOpen] = useState(false);
  const [msgs, setMsgs] = useState([GREETING]);
  const [input, setInput] = useState('');
  const [typing, setTyping] = useState(false);
  const bodyRef = useRef(null);
  const inputRef = useRef(null);

  useEffect(() => {
    if (bodyRef.current) bodyRef.current.scrollTop = bodyRef.current.scrollHeight;
  }, [msgs, typing, open]);

  useEffect(() => {
    if (open) setTimeout(() => inputRef.current?.focus(), 220);
  }, [open]);

  const send = (raw) => {
    const text = raw.trim();
    if (!text) return;
    setMsgs((m) => [...m, { from: 'user', text }]);
    setInput('');
    setTyping(true);
    const reply = answer(text);
    setTimeout(() => {
      setTyping(false);
      setMsgs((m) => [...m, { from: 'bot', text: reply }]);
    }, 480 + Math.min(900, reply.length * 6));
  };

  const onSubmit = (e) => { e.preventDefault(); send(input); };

  return (
    <>
      <button
        className={`${styles.launcher} ${open ? styles.launcherOpen : ''}`}
        onClick={() => setOpen((o) => !o)}
        aria-label={open ? 'Close chat' : 'Chat with Divyansh’s assistant'}
        aria-expanded={open}
      >
        <span className={styles.launcherIcon}>{open ? '✕' : '💬'}</span>
        {!open && <span className={styles.launcherPing} aria-hidden="true" />}
      </button>

      <div className={`${styles.panel} ${open ? styles.panelOpen : ''}`} role="dialog" aria-label="Chat assistant" aria-hidden={!open}>
        <div className={styles.head}>
          <div className={styles.headAv}>DS</div>
          <div className={styles.headMeta}>
            <div className={styles.headName}>Divyansh&rsquo;s Assistant</div>
            <div className={styles.headStatus}><span className={styles.headDot} /> Usually replies instantly</div>
          </div>
          <button className={styles.headClose} onClick={() => setOpen(false)} aria-label="Close">✕</button>
        </div>

        <div className={styles.body} ref={bodyRef}>
          {msgs.map((m, i) => (
            <div key={i} className={`${styles.msg} ${m.from === 'bot' ? styles.bot : styles.user}`}>
              {m.text.split(/(https?:\/\/\S+)/g).map((part, j) =>
                /^https?:\/\//.test(part)
                  ? <a key={j} href={part} target="_blank" rel="noreferrer">{part.replace(/^https?:\/\//, '')}</a>
                  : <span key={j}>{part}</span>
              )}
            </div>
          ))}
          {typing && (
            <div className={`${styles.msg} ${styles.bot} ${styles.typing}`}>
              <span /><span /><span />
            </div>
          )}
        </div>

        <div className={styles.quick}>
          {QUICK.map((q) => (
            <button key={q.q} className={styles.chip} onClick={() => send(q.q)}>{q.label}</button>
          ))}
        </div>

        <form className={styles.inputBar} onSubmit={onSubmit}>
          <input
            ref={inputRef}
            className={styles.input}
            value={input}
            onChange={(e) => setInput(e.target.value)}
            placeholder="Ask about his work…"
            aria-label="Type your message"
          />
          <button className={styles.send} type="submit" aria-label="Send">↑</button>
        </form>
      </div>
    </>
  );
}
