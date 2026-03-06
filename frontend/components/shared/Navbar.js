import Link from 'next/link';
import { useRouter } from 'next/router';
import { useState, useEffect } from 'react';

const LINKS = [
  { href: '/',               label: 'Home',         icon: '🏠' },
  { href: '/patient/submit', label: 'Submit Query',  icon: '🩺' },
  { href: '/patient/track',  label: 'Track Status',  icon: '📍' },
  { href: '/admin',          label: 'Admin Portal',  icon: '⚙️' },
];

export default function Navbar() {
  const { pathname } = useRouter();
  const [scrolled, setScrolled] = useState(false);
  const [visible,  setVisible]  = useState(false);

  useEffect(() => {
    setVisible(true);
    const onScroll = () => setScrolled(window.scrollY > 18);
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  return (
    <nav style={{
      background:    scrolled ? 'rgba(255,252,247,0.95)' : 'rgba(255,252,247,0.82)',
      backdropFilter:'blur(20px)',
      WebkitBackdropFilter:'blur(20px)',
      borderBottom:  scrolled ? '1px solid rgba(180,140,90,0.18)' : '1px solid rgba(180,140,90,0.10)',
      boxShadow:     scrolled ? '0 4px 28px rgba(160,110,50,0.10)' : '0 2px 14px rgba(160,110,50,0.05)',
      position:      'sticky',
      top: 0,
      zIndex: 50,
      transition:    'background .3s ease, box-shadow .3s ease, border-color .3s ease',
    }}>
      <div style={{ maxWidth:1200, margin:'0 auto', padding:'0 1.5rem', display:'flex', alignItems:'center', justifyContent:'space-between', height:64 }}>

        {/* Logo */}
        <Link href="/" style={{ display:'flex', alignItems:'center', gap:10, textDecoration:'none',
          opacity: visible ? 1 : 0,
          transform: visible ? 'translateX(0)' : 'translateX(-20px)',
          transition: 'opacity .5s ease, transform .5s cubic-bezier(.22,1,.36,1)',
        }}>
          <div style={{
            width:36, height:36, borderRadius:11,
            background:'linear-gradient(135deg,#0d7c6e,#1ab8a4)',
            display:'flex', alignItems:'center', justifyContent:'center',
            boxShadow:'0 4px 14px rgba(13,124,110,0.35)',
            transition:'transform .3s cubic-bezier(.34,1.56,.64,1), box-shadow .3s ease',
          }}
            onMouseEnter={e => { e.currentTarget.style.transform='scale(1.12) rotate(-4deg)'; e.currentTarget.style.boxShadow='0 8px 22px rgba(13,124,110,0.45)'; }}
            onMouseLeave={e => { e.currentTarget.style.transform='scale(1) rotate(0)'; e.currentTarget.style.boxShadow='0 4px 14px rgba(13,124,110,0.35)'; }}
          >
            <span style={{ color:'#fff', fontWeight:700, fontSize:17, fontFamily:"'DM Serif Display',serif" }}>M</span>
          </div>
          <span style={{ fontFamily:"'DM Serif Display',serif", fontSize:20, fontWeight:600, color:'#1c1208' }}>
            Medi<span style={{ color:'#0d7c6e' }}>core</span>
          </span>
          <span style={{
            fontSize:10, fontWeight:700, letterSpacing:'0.08em', textTransform:'uppercase',
            background:'rgba(13,124,110,0.1)', color:'#0d7c6e',
            padding:'2px 8px', borderRadius:20, border:'1px solid rgba(13,124,110,0.2)',
          }}>
            Hospital
          </span>
        </Link>

        {/* Nav links */}
        <div style={{ display:'flex', gap:4,
          opacity: visible ? 1 : 0,
          transform: visible ? 'translateX(0)' : 'translateX(20px)',
          transition: 'opacity .55s .1s ease, transform .55s .1s cubic-bezier(.22,1,.36,1)',
        }}>
          {LINKS.map((link, i) => {
            const active = pathname === link.href || (link.href !== '/' && pathname.startsWith(link.href));
            return (
              <Link key={link.href} href={link.href}
                className={`nav-link${active ? ' active' : ''}`}
                style={{
                  padding:'8px 16px', borderRadius:12, fontSize:13.5, fontWeight:active?600:500, textDecoration:'none',
                  background:   active ? 'rgba(13,124,110,0.10)' : 'transparent',
                  color:        active ? '#0d7c6e' : '#5c4a2a',
                  transition:   'background .18s ease, color .18s ease, transform .2s cubic-bezier(.34,1.56,.64,1)',
                  display:'flex', alignItems:'center', gap:5,
                  animationDelay: `${i * 60}ms`,
                }}
                onMouseEnter={e => { if (!active) { e.currentTarget.style.background='rgba(13,124,110,0.06)'; e.currentTarget.style.color='#0d7c6e'; e.currentTarget.style.transform='translateY(-1px)'; }}}
                onMouseLeave={e => { if (!active) { e.currentTarget.style.background='transparent'; e.currentTarget.style.color='#5c4a2a'; e.currentTarget.style.transform='translateY(0)'; }}}
              >
                <span style={{ fontSize:12 }}>{link.icon}</span>
                {link.label}
              </Link>
            );
          })}
        </div>
      </div>
    </nav>
  );
}
