// src/components/Navbar.jsx — dark mode only, no toggle
import { useState, useEffect } from 'react';

const links = [
  { href: '#about', label: 'About' }, { href: '#experience', label: 'Experience' },
  { href: '#projects', label: 'Projects' }, { href: '#hackathons', label: 'Hackathons' },
  { href: '#skills', label: 'Skills' }, { href: '#contact', label: 'Contact' },
];

export default function Navbar() {
  const [scrolled, setScrolled] = useState(false);
  const [active, setActive] = useState('');
  const [menuOpen, setMenuOpen] = useState(false);
  
  // Track scroll for navbar transparency
  useEffect(() => {
    const fn = () => setScrolled(window.scrollY > 60);
    window.addEventListener('scroll', fn);
    return () => window.removeEventListener('scroll', fn);
  }, []);

  // Set active link based on scroll section
  useEffect(() => {
    const handleScroll = () => {
      const sections = links.map(l => document.querySelector(l.href));
      const scrollPos = window.scrollY + 100;
      let currentActive = '';
      sections.forEach(sec => {
        if (sec && sec.offsetTop <= scrollPos && (sec.offsetTop + sec.offsetHeight) > scrollPos) {
          currentActive = `#${sec.id}`;
        }
      });
      setActive(currentActive);
    };
    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  // Lock body scroll when mobile menu is open
  useEffect(() => {
    if (menuOpen) {
      document.body.style.overflow = 'hidden';
    } else {
      document.body.style.overflow = '';
    }
  }, [menuOpen]);

  return (
    <>
      <nav style={{
        position: 'fixed', top: 0, left: 0, right: 0, zIndex: 100,
        padding: scrolled ? '1rem 2rem' : '1.5rem 4rem', 
        display: 'flex', justifyContent: 'space-between', alignItems: 'center',
        background: scrolled ? 'rgba(7,7,26,0.85)' : 'transparent',
        borderBottom: scrolled ? '1px solid rgba(134, 217, 195,0.1)' : 'none',
        backdropFilter: scrolled ? 'blur(20px)' : 'none',
        WebkitBackdropFilter: scrolled ? 'blur(20px)' : 'none',
        transition: 'all 0.35s ease',
        boxShadow: scrolled ? '0 4px 24px rgba(0,0,0,0.4)' : 'none',
      }} className="navbar">
        {/* logo */}
        <div style={{ fontFamily: 'Fira Code,monospace', fontSize: '0.88rem', color: '#86d9c3', letterSpacing: '-0.01em', zIndex: 101 }}>
          <span style={{ color: 'rgba(134, 217, 195,0.35)' }}>~/</span>
          divyansh
          <span style={{ color: 'rgba(134, 217, 195,0.35)' }}>.dev</span>
          <span style={{ display: 'inline-block', width: 8, height: 14, background: '#86d9c3', marginLeft: 3, animation: 'blink 1s step-end infinite', verticalAlign: 'middle', boxShadow: '0 0 8px #86d9c3' }} />
        </div>

        {/* desktop links */}
        <div className="nav-links-desktop" style={{ display: 'flex', alignItems: 'center', gap: '2.2rem' }}>
          {links.map(l => (
            <a key={l.href} href={l.href}
              style={{
                fontFamily: 'Fira Code,monospace', fontSize: '0.68rem', letterSpacing: '0.14em',
                textTransform: 'uppercase', color: active === l.href ? '#86d9c3' : '#64748b',
                transition: 'color 0.25s', position: 'relative'
              }}
              onMouseEnter={e => e.target.style.color = '#86d9c3'}
              onMouseLeave={e => e.target.style.color = active === l.href ? '#86d9c3' : '#64748b'}
            >{l.label}</a>
          ))}

          {/* CTA */}
          <a href="mailto:divyanshsrivastav72@gmail.com" style={{
            padding: '0.5rem 1.2rem', fontFamily: 'Fira Code,monospace',
            fontSize: '0.68rem', letterSpacing: '0.12em', textTransform: 'uppercase',
            color: '#07071a', background: '#86d9c3', fontWeight: 700,
            borderRadius: '3px',
            border: '2px solid #86d9c3',
            boxShadow: '3px 3px 0 rgba(134, 217, 195,0.35)',
            transition: 'all 0.18s',
          }}
            onMouseEnter={e => { e.target.style.boxShadow = '5px 5px 0 rgba(134, 217, 195,0.45)'; e.target.style.transform = 'translate(-1px,-1px)'; }}
            onMouseLeave={e => { e.target.style.boxShadow = '3px 3px 0 rgba(134, 217, 195,0.35)'; e.target.style.transform = 'none'; }}
          >Hire Me</a>
        </div>
        
        {/* mobile hamburger button */}
        <button 
          className="nav-hamburger"
          onClick={() => setMenuOpen(!menuOpen)}
          style={{
            display: 'none', background: 'transparent', border: 'none', 
            cursor: 'pointer', zIndex: 101, padding: '0.5rem',
            width: '40px', height: '40px', position: 'relative'
          }}
          aria-label="Toggle menu"
        >
          <div style={{
            width: '24px', height: '2px', background: '#86d9c3', 
            position: 'absolute', top: menuOpen ? '19px' : '14px', left: '8px',
            transform: menuOpen ? 'rotate(45deg)' : 'none',
            transition: 'all 0.3s ease'
          }} />
          <div style={{
            width: '24px', height: '2px', background: '#86d9c3',
            position: 'absolute', top: '19px', left: '8px',
            opacity: menuOpen ? 0 : 1, transition: 'all 0.3s ease'
          }} />
          <div style={{
            width: '24px', height: '2px', background: '#86d9c3',
            position: 'absolute', top: menuOpen ? '19px' : '24px', left: '8px',
            transform: menuOpen ? 'rotate(-45deg)' : 'none',
            transition: 'all 0.3s ease'
          }} />
        </button>
      </nav>

      {/* mobile menu overlay */}
      <div className={`mobile-menu ${menuOpen ? 'open' : ''}`} style={{
        position: 'fixed', top: 0, left: 0, width: '100%', height: '100vh',
        background: 'rgba(7,7,26,0.95)', backdropFilter: 'blur(24px)',
        WebkitBackdropFilter: 'blur(24px)',
        zIndex: 99, display: 'flex', flexDirection: 'column',
        justifyContent: 'center', alignItems: 'center', gap: '2rem',
        transform: menuOpen ? 'translateY(0)' : 'translateY(-100%)',
        opacity: menuOpen ? 1 : 0, transition: 'all 0.4s cubic-bezier(0.16, 1, 0.3, 1)',
        pointerEvents: menuOpen ? 'auto' : 'none'
      }}>
        {links.map((l, i) => (
          <a key={l.href} href={l.href}
            onClick={() => setMenuOpen(false)}
            style={{
              fontFamily: 'Fira Code,monospace', fontSize: '1.2rem', letterSpacing: '0.14em',
              textTransform: 'uppercase', color: active === l.href ? '#86d9c3' : '#f1f5f9',
              transition: 'all 0.3s', position: 'relative',
              transform: menuOpen ? 'translateY(0)' : 'translateY(20px)',
              opacity: menuOpen ? 1 : 0,
              transitionDelay: menuOpen ? `${0.1 + i * 0.05}s` : '0s'
            }}
          >
            {active === l.href && <span style={{ color: '#86d9c3', marginRight: '10px' }}>&gt;</span>}
            {l.label}
          </a>
        ))}
        
        <a href="mailto:divyanshsrivastav72@gmail.com"
          onClick={() => setMenuOpen(false)}
          style={{
            marginTop: '2rem', padding: '1rem 2.5rem', fontFamily: 'Fira Code,monospace',
            fontSize: '1rem', letterSpacing: '0.12em', textTransform: 'uppercase',
            color: '#07071a', background: '#86d9c3', fontWeight: 700,
            border: '2px solid #86d9c3',
            boxShadow: '4px 4px 0 rgba(134, 217, 195,0.35)',
            borderRadius: '3px',
            transform: menuOpen ? 'translateY(0)' : 'translateY(20px)',
            opacity: menuOpen ? 1 : 0, transition: 'all 0.3s',
            transitionDelay: menuOpen ? '0.4s' : '0s'
        }}>Hire Me</a>
      </div>

      <style>{`
        @keyframes blink{0%,100%{opacity:1}50%{opacity:0}}
        @media (max-width: 900px) {
          .nav-links-desktop { display: none !important; }
          .nav-hamburger { display: block !important; }
          .navbar { padding: 1rem 1.5rem !important; }
        }
      `}</style>
    </>
  );
}
