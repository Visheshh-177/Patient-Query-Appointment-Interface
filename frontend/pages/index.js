import { useEffect } from 'react';
import { useRouter } from 'next/router';
import { useAuth } from '../context/AuthContext';
import Link from 'next/link';

export default function Home() {
  const { user, loading } = useAuth();
  const router = useRouter();

  useEffect(() => {
    if (!loading && user) {
      if (user.role === 'admin') router.push('/admin/dashboard');
      else if (user.role === 'doctor') router.push('/doctor/profile');
      else router.push('/patient/dashboard');
    }
  }, [user, loading]);

  if (loading) return (
    <div style={{ minHeight:'100vh', display:'flex', alignItems:'center', justifyContent:'center', background:'var(--bg)' }}>
      <div className="spinner" />
    </div>
  );

  return (
    <div style={{ minHeight:'100vh', background:'var(--bg)', position:'relative', overflow:'hidden' }}>
      {/* Background blobs */}
      <div style={{ position:'fixed', inset:0, pointerEvents:'none' }}>
        <div style={{ position:'absolute', top:'-15%', right:'-8%', width:600, height:600, borderRadius:'50%', background:'radial-gradient(circle, rgba(45,122,110,0.07) 0%, transparent 70%)' }} />
        <div style={{ position:'absolute', bottom:'-10%', left:'-10%', width:500, height:500, borderRadius:'50%', background:'radial-gradient(circle, rgba(196,137,58,0.06) 0%, transparent 70%)' }} />
      </div>

      {/* Nav */}
      <nav style={{ padding:'0 48px', height:64, display:'flex', alignItems:'center', justifyContent:'space-between', borderBottom:'1px solid var(--border)' }}>
        <div style={{ display:'flex', alignItems:'center', gap:10 }}>
          <div style={{ width:36, height:36, borderRadius:10, background:'linear-gradient(135deg,#2d7a6e,#4a9d8f)', display:'flex', alignItems:'center', justifyContent:'center', boxShadow:'0 4px 12px rgba(45,122,110,0.3)' }}>
            <span style={{ color:'#fff', fontWeight:700, fontSize:17, fontFamily:'DM Serif Display,serif' }}>M</span>
          </div>
          <span style={{ fontFamily:'DM Serif Display,serif', fontSize:20 }}>Medi<span style={{ color:'#2d7a6e' }}>Core</span></span>
          <span style={{ fontSize:10, fontWeight:700, letterSpacing:'0.07em', textTransform:'uppercase', background:'rgba(45,122,110,0.1)', color:'#2d7a6e', padding:'2px 8px', borderRadius:20, border:'1px solid rgba(45,122,110,0.2)' }}>Intelligence</span>
        </div>
        <div style={{ display:'flex', gap:10 }}>
          <Link href="/login" className="btn btn-ghost">Sign In</Link>
          <Link href="/register" className="btn btn-primary">Get Started</Link>
        </div>
      </nav>

      {/* Hero */}
      <div style={{ maxWidth:1100, margin:'0 auto', padding:'80px 48px', textAlign:'center' }}>
        <div className="fade-in" style={{ display:'inline-flex', alignItems:'center', gap:6, background:'rgba(45,122,110,0.1)', border:'1px solid rgba(45,122,110,0.2)', borderRadius:20, padding:'5px 14px', marginBottom:24, color:'var(--teal)', fontSize:13, fontWeight:600 }}>
          <span>🏥</span> Hospital Patient & Appointment Management System
        </div>

        <h1 className="fade-in stagger-1" style={{ fontFamily:'DM Serif Display,serif', fontSize:56, lineHeight:1.15, color:'var(--text)', marginBottom:20 }}>
          Smarter Healthcare,<br />
          <span style={{ color:'var(--teal)' }}>Seamless Experience</span>
        </h1>

        <p className="fade-in stagger-2" style={{ fontSize:18, color:'var(--text-3)', maxWidth:560, margin:'0 auto 36px', lineHeight:1.7 }}>
          Book appointments, raise queries, and get expert care from our team of world-class specialists — all in one place.
        </p>

        <div className="fade-in stagger-3" style={{ display:'flex', gap:14, justifyContent:'center', flexWrap:'wrap' }}>
          <Link href="/register" className="btn btn-primary" style={{ padding:'13px 28px', fontSize:15 }}>🩺 Register as Patient</Link>
          <Link href="/login" className="btn btn-ghost" style={{ padding:'13px 28px', fontSize:15 }}>Sign in →</Link>
        </div>

        {/* Feature cards */}
        <div className="fade-in stagger-4" style={{ display:'grid', gridTemplateColumns:'repeat(3, 1fr)', gap:16, marginTop:64 }}>
          {[
            { icon:'📅', title:'Easy Appointment Booking', desc:'Book with your preferred doctor or let our admin assign the best specialist for you.' },
            { icon:'🎫', title:'Query Tracking', desc:'Submit medical queries and track them in real-time with a unique tracking ID.' },
            { icon:'👨‍⚕️', title:'Expert Specialists', desc:'Access 8 world-class doctors across Cardiology, Neurology, Oncology, and more.' },
          ].map(({ icon, title, desc }) => (
            <div key={title} className="card" style={{ padding:28, textAlign:'left' }}>
              <div style={{ fontSize:32, marginBottom:12 }}>{icon}</div>
              <h3 style={{ fontFamily:'DM Serif Display,serif', fontSize:18, marginBottom:8 }}>{title}</h3>
              <p style={{ color:'var(--text-3)', fontSize:13.5, lineHeight:1.6 }}>{desc}</p>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
