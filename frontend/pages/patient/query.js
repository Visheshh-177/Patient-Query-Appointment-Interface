import { useState, useEffect } from 'react';
import { useRouter } from 'next/router';
import AppNavbar from '../../components/shared/AppNavbar';
import { useAuth } from '../../context/AuthContext';
import { submitPatientQuery } from '../../lib/api';

const CATEGORIES = ['General Inquiry','Billing','Test Results','Prescription','Appointment Issue','Medical Advice','Insurance','Other'];
const BLOOD_GROUPS = ['A+','A-','B+','B-','AB+','AB-','O+','O-'];

export default function RaiseQuery() {
  const { user, loading } = useAuth();
  const router = useRouter();
  const [form, setForm] = useState({ name:'', mobile:'', age:'', bloodGroup:'', category:'', query:'' });
  const [file, setFile] = useState(null);
  const [submitting, setSubmitting] = useState(false);
  const [result, setResult] = useState(null);
  const [error, setError] = useState('');

  const set = (k, v) => setForm(f => ({ ...f, [k]: v }));

  useEffect(() => {
    if (!loading && !user) { router.push('/login'); return; }
    if (user) {
      set('name', user.name || '');
      if (user.phoneNumber) set('mobile', user.phoneNumber);
      if (user.age) set('age', String(user.age));
      if (user.bloodGroup) set('bloodGroup', user.bloodGroup);
    }
  }, [user, loading]);

  const handleSubmit = async () => {
    const { name, mobile, age, bloodGroup, query } = form;
    if (!name || !mobile || !age || !bloodGroup || !query) { setError('Please fill all required fields.'); return; }
    setSubmitting(true); setError('');
    try {
      const fd = new FormData();
      fd.append('name', name); fd.append('phoneNumber', mobile);
      fd.append('age', age); fd.append('bloodGroup', bloodGroup);
      fd.append('query', query);
      if (user?.patientId) fd.append('patientId', user.patientId);
      if (file) fd.append('report', file);
      const res = await submitPatientQuery(fd);
      setResult(res);
    } catch (err) {
      setError(err.response?.data?.message || 'Submission failed.');
    } finally { setSubmitting(false); }
  };

  if (loading || !user) return <div style={{ minHeight:'100vh', display:'flex', alignItems:'center', justifyContent:'center', background:'var(--bg)' }}><div className="spinner" /></div>;

  if (result) return (
    <div className="page-shell">
      <AppNavbar />
      <div style={{ maxWidth:520, margin:'60px auto', padding:'0 24px', textAlign:'center' }}>
        <div className="card scale-in" style={{ padding:40 }}>
          <div style={{ fontSize:60, marginBottom:16 }}>🎫</div>
          <h2 style={{ fontFamily:'DM Serif Display,serif', fontSize:26, marginBottom:8 }}>Query Submitted!</h2>
          <p style={{ color:'var(--text-3)', marginBottom:24 }}>Your query has been received. Track it with your Tracking ID.</p>
          <div style={{ background:'var(--teal-pale)', borderRadius:12, padding:20, marginBottom:16 }}>
            <p style={{ fontSize:12, fontWeight:700, color:'var(--teal)', textTransform:'uppercase', letterSpacing:'0.05em', marginBottom:6 }}>Tracking ID</p>
            <p style={{ fontSize:26, fontWeight:700, color:'var(--teal)', fontFamily:'monospace' }}>{result.trackingId}</p>
          </div>
          <div style={{ padding:'12px 16px', background:'var(--surface-2)', borderRadius:10, marginBottom:24 }}>
            <p style={{ fontSize:13, color:'var(--text-3)' }}>Suggested Department: <strong style={{ color:'var(--text)' }}>{result.suggestedDepartment}</strong></p>
          </div>
          <p style={{ fontSize:12.5, color:'var(--text-3)', marginBottom:20 }}>Save your tracking ID to monitor the status of your query.</p>
          <div style={{ display:'flex', gap:10, justifyContent:'center' }}>
            <button onClick={() => { setResult(null); setForm({ name:user.name||'', mobile:user.phoneNumber||'', age:user.age?String(user.age):'', bloodGroup:user.bloodGroup||'', category:'', query:'' }); setFile(null); }} className="btn btn-secondary">Submit Another</button>
            <button onClick={() => router.push('/patient/history')} className="btn btn-primary">View History →</button>
          </div>
        </div>
      </div>
    </div>
  );

  return (
    <div className="page-shell">
      <AppNavbar />
      <div style={{ maxWidth:680, margin:'0 auto', padding:'32px 24px' }}>
        <div className="fade-in" style={{ marginBottom:28 }}>
          <p style={{ color:'var(--text-3)', fontSize:13.5 }}>Patient Portal</p>
          <h1 style={{ fontFamily:'DM Serif Display,serif', fontSize:30, marginBottom:6 }}>Raise a Query</h1>
          <p style={{ color:'var(--text-3)' }}>Submit your medical question or concern</p>
        </div>

        <div className="card" style={{ padding:32 }}>
          {error && <div style={{ background:'rgba(192,57,43,0.08)', border:'1px solid rgba(192,57,43,0.2)', borderRadius:10, padding:'10px 14px', marginBottom:20, color:'var(--red)', fontSize:13.5 }}>⚠️ {error}</div>}

          <div style={{ display:'flex', flexDirection:'column', gap:18 }}>
            <div style={{ display:'grid', gridTemplateColumns:'1fr 1fr', gap:16 }}>
              <div className="form-group">
                <label className="form-label">Full Name *</label>
                <input className="form-input" value={form.name} onChange={e => set('name', e.target.value)} />
              </div>
              <div className="form-group">
                <label className="form-label">Mobile Number *</label>
                <input className="form-input" placeholder="+1 234 567" value={form.mobile} onChange={e => set('mobile', e.target.value)} />
              </div>
            </div>
            <div style={{ display:'grid', gridTemplateColumns:'1fr 1fr 1fr', gap:14 }}>
              <div className="form-group">
                <label className="form-label">Age *</label>
                <input className="form-input" type="number" value={form.age} onChange={e => set('age', e.target.value)} />
              </div>
              <div className="form-group">
                <label className="form-label">Blood Group *</label>
                <select className="form-input" value={form.bloodGroup} onChange={e => set('bloodGroup', e.target.value)}>
                  <option value="">Select</option>
                  {BLOOD_GROUPS.map(bg => <option key={bg} value={bg}>{bg}</option>)}
                </select>
              </div>
              <div className="form-group">
                <label className="form-label">Category</label>
                <select className="form-input" value={form.category} onChange={e => set('category', e.target.value)}>
                  <option value="">General</option>
                  {CATEGORIES.map(c => <option key={c} value={c}>{c}</option>)}
                </select>
              </div>
            </div>
            <div className="form-group">
              <label className="form-label">Query Description *</label>
              <textarea className="form-input" placeholder="Describe your query in detail..." rows={4} value={form.query} onChange={e => set('query', e.target.value)} />
            </div>
            <div className="form-group">
              <label className="form-label">Attach File (Optional)</label>
              <div style={{ border:'1.5px dashed var(--border-2)', borderRadius:10, padding:'20px', textAlign:'center', background:'var(--surface-2)', cursor:'pointer' }}
                onClick={() => document.getElementById('file-input').click()}>
                <input id="file-input" type="file" style={{ display:'none' }} onChange={e => setFile(e.target.files[0])} accept=".pdf,.jpg,.jpeg,.png" />
                <div style={{ fontSize:24, marginBottom:6 }}>📎</div>
                <p style={{ fontSize:13, color:'var(--text-3)' }}>{file ? file.name : 'Click to upload PDF, JPG or PNG'}</p>
              </div>
            </div>
            <button onClick={handleSubmit} disabled={submitting} className="btn btn-primary" style={{ width:'100%', justifyContent:'center', padding:'12px', fontSize:14.5 }}>
              {submitting ? <><div className="spinner" style={{ width:18, height:18, borderWidth:2 }} />Submitting…</> : '🎫 Submit Query'}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
