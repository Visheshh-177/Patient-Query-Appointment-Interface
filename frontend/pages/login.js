import { useState } from 'react';
import { useRouter } from 'next/router';
import Link from 'next/link';
import { useAuth } from '../context/AuthContext';
import { authLogin } from '../lib/api';

export default function Login() {
  const { login } = useAuth();
  const router = useRouter();
  const [form, setForm] = useState({ email: '', password: '' });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const set = (k, v) => setForm(f => ({ ...f, [k]: v }));

  const handleSubmit = async () => {
    if (!form.email || !form.password) { setError('Please enter email and password.'); return; }
    setLoading(true); setError('');
    try {
      const data = await authLogin(form.email, form.password);
      login(data.token, data);
      if (data.role === 'admin') router.push('/admin/dashboard');
      else if (data.role === 'doctor') router.push('/doctor/profile');
      else router.push('/patient/dashboard');
    } catch (err) {
      setError(err.response?.data?.message || 'Login failed. Please check your credentials.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div style={{ minHeight:'100vh', background:'var(--bg)', display:'flex', alignItems:'center', justifyContent:'center', padding:'20px' }}>

      {/* Background decoration */}
      <div style={{ position:'fixed', inset:0, pointerEvents:'none', overflow:'hidden' }}>
        <div style={{ position:'absolute', top:'-10%', right:'-5%', width:400, height:400, borderRadius:'50%', background:'radial-gradient(circle, rgba(45,122,110,0.08) 0%, transparent 70%)' }} />
        <div style={{ position:'absolute', bottom:'-5%', left:'-8%', width:350, height:350, borderRadius:'50%', background:'radial-gradient(circle, rgba(196,137,58,0.07) 0%, transparent 70%)' }} />
      </div>

      <div className="fade-in" style={{ width:'100%', maxWidth:440 }}>

        {/* Logo */}
        <div style={{ textAlign:'center', marginBottom:32 }}>
          <div style={{
            width:52, height:52, borderRadius:16,
            background:'linear-gradient(135deg,#2d7a6e,#4a9d8f)',
            display:'flex', alignItems:'center', justifyContent:'center',
            margin:'0 auto 12px', boxShadow:'0 8px 24px rgba(45,122,110,0.35)',
          }}>
            <span style={{ color:'#fff', fontWeight:700, fontSize:24, fontFamily:'DM Serif Display,serif' }}>M</span>
          </div>
          <h1 style={{ fontFamily:'DM Serif Display,serif', fontSize:28, color:'var(--text)', marginBottom:4 }}>
            Welcome back
          </h1>
          <p style={{ color:'var(--text-3)', fontSize:14 }}>Sign in to MediCore Intelligence</p>
        </div>

        {/* Card */}
        <div className="card" style={{ padding:32 }}>
          {error && (
            <div style={{ background:'rgba(192,57,43,0.08)', border:'1px solid rgba(192,57,43,0.2)', borderRadius:10, padding:'10px 14px', marginBottom:20, color:'var(--red)', fontSize:13.5, fontWeight:500 }}>
              ⚠️ {error}
            </div>
          )}

          <div style={{ display:'flex', flexDirection:'column', gap:18 }}>
            <div className="form-group">
              <label className="form-label">Email Address</label>
              <input className="form-input" type="email" placeholder="your@email.com"
                value={form.email} onChange={e => set('email', e.target.value)}
                onKeyDown={e => e.key === 'Enter' && handleSubmit()}
              />
            </div>
            <div className="form-group">
              <label className="form-label">Password</label>
              <input className="form-input" type="password" placeholder="Enter your password"
                value={form.password} onChange={e => set('password', e.target.value)}
                onKeyDown={e => e.key === 'Enter' && handleSubmit()}
              />
            </div>

            <button onClick={handleSubmit} disabled={loading} className="btn btn-primary" style={{ width:'100%', justifyContent:'center', padding:'11px 20px', marginTop:4 }}>
              {loading ? <><div className="spinner" style={{ width:18, height:18, borderWidth:2 }} /> Signing in…</> : '→ Sign In'}
            </button>
          </div>

          <div style={{ textAlign:'center', marginTop:20, paddingTop:20, borderTop:'1px solid var(--border)' }}>
            <p style={{ color:'var(--text-3)', fontSize:13.5 }}>
              New patient?{' '}
              <Link href="/register" style={{ color:'var(--teal)', fontWeight:600, textDecoration:'none' }}>
                Create account
              </Link>
            </p>
          </div>
        </div>

        {/* Demo credentials */}
        <div style={{ marginTop:16, padding:'14px 18px', borderRadius:12, background:'rgba(45,122,110,0.06)', border:'1px solid rgba(45,122,110,0.12)' }}>
          <p style={{ fontSize:12, fontWeight:700, color:'var(--teal)', marginBottom:8, textTransform:'uppercase', letterSpacing:'0.04em' }}>Demo Credentials</p>
          <div style={{ display:'grid', gridTemplateColumns:'1fr 1fr', gap:6 }}>
            {[
              ['Admin', 'admin@medicore.com', 'admin123'],
              ['Doctor', 'sarah.chen@medicore.com', 'doctor123'],
            ].map(([role, email, pass]) => (
              <button key={role} onClick={() => { set('email', email); set('password', pass); }}
                style={{ padding:'7px 10px', borderRadius:8, border:'1px solid rgba(45,122,110,0.2)', background:'var(--surface)', cursor:'pointer', textAlign:'left', transition:'all .2s ease' }}
                onMouseEnter={e => e.currentTarget.style.background = 'rgba(45,122,110,0.06)'}
                onMouseLeave={e => e.currentTarget.style.background = 'var(--surface)'}
              >
                <div style={{ fontSize:11, fontWeight:700, color:'var(--teal)' }}>{role}</div>
                <div style={{ fontSize:10.5, color:'var(--text-3)' }}>{email}</div>
              </button>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
