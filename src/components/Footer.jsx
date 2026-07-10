// src/components/Footer.jsx
export default function Footer() {
  return (
    <footer style={{
      padding: '2rem 5rem',
      display: 'flex', justifyContent: 'space-between', alignItems: 'center',
      borderTop: '1px solid rgba(0, 229, 204, 0.08)',
      position: 'relative', zIndex: 1,
      background: 'rgba(7,7,26,0.8)',
      backdropFilter: 'blur(16px)',
      WebkitBackdropFilter: 'blur(16px)',
    }}>
      <div style={{ fontFamily: 'Fira Code, monospace', fontSize: '0.82rem', color: '#00e5cc' }}>
        <span style={{ color: 'rgba(0,229,204,0.35)' }}>~/</span>
        divyansh
        <span style={{ color: 'rgba(0,229,204,0.35)' }}>.dev</span>
        <span style={{
          display: 'inline-block', width: 7, height: 13,
          background: '#00e5cc', marginLeft: 3,
          animation: 'blink 1s step-end infinite',
          verticalAlign: 'middle',
          boxShadow: '0 0 6px #00e5cc',
        }} />
      </div>
      <div style={{ fontFamily: 'Fira Code, monospace', fontSize: '0.68rem', color: '#475569', letterSpacing: '0.04em' }}>
        crafted with curiosity &amp; Three.js · 2026
      </div>
      <style>{`@keyframes blink{0%,100%{opacity:1}50%{opacity:0}}`}</style>
    </footer>
  );
}
