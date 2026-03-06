import Link from 'next/link';
import { useRouter } from 'next/router';
import { useState, useEffect } from 'react';
import { useAuth } from '../../context/AuthContext';

const PATIENT_LINKS = [
  { href: '/patient/dashboard', label: 'Dashboard', icon: '🏠' },
  { href: '/patient/book', label: 'Book Appointment', icon: '📅' },
  { href: '/patient/query', label: 'Raise Query', icon: '🩺' },
  { href: '/patient/history', label: 'History', icon: '📋' },
];

const DOCTOR_LINKS = [
  { href: '/doctor/profile', label: 'Doctor', icon: '👨‍⚕️' },
  { href: '/doctor/dashboard', label: 'Dashboard', icon: '📊' },
];

const ADMIN_LINKS = [
  { href: '/admin/dashboard', label: 'Dashboard', icon: '⚙️' },
  { href: '/admin/appointments', label: 'Appointments', icon: '📅' },
  { href: '/admin/queries', label: 'Queries', icon: '🩺' },
];

export default function Navbar() {
  const { pathname } = useRouter();
  const { user, logout } = useAuth();
  const [scrolled, setScrolled] = useState(false);

  const links = user?.role === 'doctor' ? DOCTOR_LINKS
    : user?.role === 'admin' ? ADMIN_LINKS
    : PATIENT_LINKS;

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 18);
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  const initials = user?.name
    ? user.name.split(' ').map(n => n[0]).join('').slice(0,2).toUpperCase()
    : '?';

  return (
    <nav style={{
      background: scrolled ? 'rgba(245,240,232,0.96)' : 'rgba(245,240,232,0.85)',
      backdropFilter: 'blur(20px)',
      WebkitBackdropFilter: 'blur(20px)',
      borderBottom: `1px solid ${scrolled ? 'rgba(180,150,100,0.2)' : 'rgba(180,150,100,0.12)'}`,
      boxShadow: scrolled ? '0 4px 28px rgba(0,0,0,0.08)' : '0 2px 10px rgba(0,0,0,0.04)',
      position: 'sticky', top: 0, zIndex: 50,
      transition: 'all .3s ease',
    }}>
      <div style={{ maxWidth:1200, margin:'0 auto', padding:'0 1.5rem', display:'flex', alignItems:'center', justifyContent:'space-between', height:60 }}>

        {/* Logo */}
        <Link href="/" style={{ display:'flex', alignItems:'center', gap:10, textDecoration:'none' }}>
          <div style={{
            width:34, height:34, borderRadius:10,
            background:'linear-gradient(135deg,#2d7a6e,#4a9d8f)',
            display:'flex', alignItems:'center', justifyContent:'center',
            boxShadow:'0 4px 12px rgba(45,122,110,0.35)',
          }}>
            <span style={{ color:'#fff', fontWeight:700, fontSize:16, fontFamily:'DM Serif Display,serif' }}>M</span>
          </div>
          <span style={{ fontFamily:'DM Serif Display,serif', fontSize:19, fontWeight:400, color:'#1a1a1a' }}>
            Medi<span style={{ color:'#2d7a6e' }}>Core</span>
          </span>
          <span style={{
            fontSize:10, fontWeight:700, letterSpacing:'0.07em', textTransform:'uppercase',
            background:'rgba(45,122,110,0.1)', color:'#2d7a6e',
            padding:'2px 8px', borderRadius:20, border:'1px solid rgba(45,122,110,0.2)',
          }}>Intelligence</span>
        </Link>

        {/* Nav links */}
        {user && (
          <div style={{ display:'flex', gap:2 }}>
            {links.map((link) => {
              const active = pathname === link.href || (link.href !== '/' && pathname.startsWith(link.href));
              return (
                <Link key={link.href} href={link.href}
                  className={`nav-link${active ? ' active' : ''}`}
                  style={{ animationDelay: '0ms' }}
                >
                  <span style={{ fontSize:12 }}>{link.icon}</span>
                  {link.label}
                </Link>
              );
            })}
          </div>
        )}

        {/* User */}
        <div style={{ display:'flex', alignItems:'center', gap:10 }}>
          {user ? (
            <>
              <div style={{ display:'flex', alignItems:'center', gap:8 }}>
                <div style={{
                  width:32, height:32, borderRadius:10,
                  background:'linear-gradient(135deg,#2d7a6e,#4a9d8f)',
                  display:'flex', alignItems:'center', justifyContent:'center',
                  fontSize:12, fontWeight:700, color:'#fff',
                }}>
                  {initials}
                </div>
                <div style={{ lineHeight:1.2 }}>
                  <div style={{ fontSize:12.5, fontWeight:600, color:'#1a1a1a' }}>{user.name?.split(' ')[0]}</div>
                  <div style={{ fontSize:11, color:'#7a6a52', textTransform:'capitalize' }}>{user.role}</div>
                </div>
              </div>
              <button onClick={logout} className="btn btn-ghost" style={{ padding:'6px 14px', fontSize:12.5 }}>
                Logout
              </button>
            </>
          ) : (
            <Link href="/login" className="btn btn-primary" style={{ padding:'7px 18px', fontSize:13 }}>
              Sign In
            </Link>
          )}
        </div>
      </div>
    </nav>
  );
}
