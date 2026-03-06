import { useState } from 'react';
import { useRouter } from 'next/router';
import Link from 'next/link';
import { useAuth } from '../context/AuthContext';
import { authRegister } from '../lib/api';

const BLOOD_GROUPS = ['A+','A-','B+','B-','AB+','AB-','O+','O-'];

export default function Register() {
  const { login } = useAuth();
  const router = useRouter();
  const [form, setForm] = useState({ name:'', email:'', password:'', confirm:'', age:'', bloodGroup:'', phoneNumber:'' });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const set = (k, v) => setForm(f => ({ ...f, [k]: v }));

  const handleSubmit = async () => {
    if (!form.name || !form.email || !form.password) { setError('Name, email and password are required.'); return; }
    if (form.password !== form.confirm) { setError('Passwords do not match.'); return; }
    if (form.password.length < 6) { setError('Password must be at least 6 characters.'); return; }
    setLoading(true); setError('');
    try {
      const data = await authRegister({ name: form.name, email: form.email, password: form.password, age: form.age, bloodGroup: form.bloodGroup, phoneNumber: form.phoneNumber });
      login(data.token, data);
      router.push('/patient/dashboard');
    } catch (err) {
      setError(err.response?.data?.message || 'Registration failed.');
    } finally { setLoading(false); }
  };

  return (
    <div style={{ minHeight:'100vh', background:'var(--bg)', display:'flex', alignItems:'center', justifyContent:'center', padding:'20px' }}>
      <div style={{ position:'fixed', inset:0, pointerEvents:'none', overflow:'hidden' }}>
        <div style={{ position:'absolute', top:'-10%', right:'-5%', width:400, height:400, borderRadius:'50%', background:'radial-gradient(circle, rgba(45,122,110,0.08) 0%, transparent 70%)' }} />
        <div style={{ position:'absolute', bottom:'-5%', left:'-8%', width:350, height:350, borderRadius:'50%', background:'radial-gradient(circle, rgba(196,137,58,0.07) 0%, transparent 70%)' }} />
      </div>

      <div className="fade-in" style={{ width:'100%', maxWidth:480 }}>
        <div style={{ textAlign:'center', marginBottom:28 }}>
          <div style={{ width:52, height:52, borderRadius:16, background:'linear-gradient(135deg,#2d7a6e,#4a9d8f)', display:'flex', alignItems:'center', justifyContent:'center', margin:'0 auto 12px', boxShadow:'0 8px 24px rgba(45,122,110,0.35)' }}>
            <span style={{ color:'#fff', fontWeight:700, fontSize:24, fontFamily:'DM Serif Display,serif' }}>M</span>
          </div>
          <h1 style={{ fontFamily:'DM Serif Display,serif', fontSize:28, color:'var(--text)', marginBottom:4 }}>Create Account</h1>
          <p style={{ color:'var(--text-3)', fontSize:14 }}>Register as a patient on MediCore</p>
        </div>

        <div className="card" style={{ padding:32 }}>
          {error && (
            <div style={{ background:'rgba(192,57,43,0.08)', border:'1px solid rgba(192,57,43,0.2)', borderRadius:10, padding:'10px 14px', marginBottom:20, color:'var(--red)', fontSize:13.5 }}>
              ⚠️ {error}
            </div>
          )}
          <div style={{ display:'flex', flexDirection:'column', gap:16 }}>
            <div className="form-group">
              <label className="form-label">Full Name *</label>
              <input className="form-input" placeholder="John Doe" value={form.name} onChange={e => set('name', e.target.value)} />
            </div>
            <div className="form-group">
              <label className="form-label">Email Address *</label>
              <input className="form-input" type="email" placeholder="your@email.com" value={form.email} onChange={e => set('email', e.target.value)} />
            </div>
            <div style={{ display:'grid', gridTemplateColumns:'1fr 1fr', gap:14 }}>
              <div className="form-group">
                <label className="form-label">Password *</label>
                <input className="form-input" type="password" placeholder="Min 6 chars" value={form.password} onChange={e => set('password', e.target.value)} />
              </div>
              <div className="form-group">
                <label className="form-label">Confirm Password *</label>
                <input className="form-input" type="password" placeholder="Repeat password" value={form.confirm} onChange={e => set('confirm', e.target.value)} />
              </div>
            </div>
            <div style={{ display:'grid', gridTemplateColumns:'1fr 1fr 1fr', gap:14 }}>
              <div className="form-group">
                <label className="form-label">Age</label>
                <input className="form-input" type="number" placeholder="25" value={form.age} onChange={e => set('age', e.target.value)} />
              </div>
              <div className="form-group">
                <label className="form-label">Blood Group</label>
                <select className="form-input" value={form.bloodGroup} onChange={e => set('bloodGroup', e.target.value)}>
                  <option value="">Select</option>
                  {BLOOD_GROUPS.map(bg => <option key={bg} value={bg}>{bg}</option>)}
                </select>
              </div>
              <div className="form-group">
                <label className="form-label">Phone</label>
                <input className="form-input" placeholder="+1 234 567" value={form.phoneNumber} onChange={e => set('phoneNumber', e.target.value)} />
              </div>
            </div>
            <button onClick={handleSubmit} disabled={loading} className="btn btn-primary" style={{ width:'100%', justifyContent:'center', padding:'11px', marginTop:4 }}>
              {loading ? <><div className="spinner" style={{ width:18, height:18, borderWidth:2 }} />Creating account…</> : '→ Create Account'}
            </button>
          </div>
          <div style={{ textAlign:'center', marginTop:18, paddingTop:18, borderTop:'1px solid var(--border)' }}>
            <p style={{ color:'var(--text-3)', fontSize:13.5 }}>
              Already have an account?{' '}
              <Link href="/login" style={{ color:'var(--teal)', fontWeight:600, textDecoration:'none' }}>Sign in</Link>
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
