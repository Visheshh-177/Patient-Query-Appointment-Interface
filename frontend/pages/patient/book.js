import { useState, useEffect } from 'react';
import { useRouter } from 'next/router';
import AppNavbar from '../../components/shared/AppNavbar';
import { useAuth } from '../../context/AuthContext';
import { getDoctors, getDoctorAvailability, createAppointment, getAppointments } from '../../lib/api';

const DEPARTMENTS = ['Cardiology','Neurology','Orthopedics','Oncology','Emergency','Pediatrics','Radiology','General'];
const BLOOD_GROUPS = ['A+','A-','B+','B-','AB+','AB-','O+','O-'];
const TIME_SLOTS = ['08:00','09:00','10:00','11:00','12:00','13:00','14:00','15:00','16:00','17:00'];

export default function BookAppointment() {
  const { user, loading } = useAuth();
  const router = useRouter();
  const [step, setStep] = useState(1);
  const [form, setForm] = useState({ name:'', mobile:'', age:'', bloodGroup:'', problem:'', department:'', doctorId:'', date:'', time:'' });
  const [doctors, setDoctors] = useState([]);
  const [bookedSlots, setBookedSlots] = useState([]);
  const [activeCount, setActiveCount] = useState(0);
  const [submitting, setSubmitting] = useState(false);
  const [result, setResult] = useState(null);
  const [error, setError] = useState('');
  const [toast, setToast] = useState(null);

  const set = (k, v) => setForm(f => ({ ...f, [k]: v }));
  const showToast = (msg, type = 'success') => { setToast({ msg, type }); setTimeout(() => setToast(null), 3500); };

  useEffect(() => {
    if (!loading && !user) { router.push('/login'); return; }
    if (user) {
      set('name', user.name || '');
      getAppointments().then(a => setActiveCount(a.filter(x => x.status !== 'Completed').length)).catch(() => {});
    }
  }, [user, loading]);

  useEffect(() => {
    if (form.department) {
      getDoctors(form.department).then(setDoctors).catch(() => {});
      set('doctorId', '');
    }
  }, [form.department]);

  useEffect(() => {
    if (form.doctorId && form.date) {
      getDoctorAvailability(form.doctorId, form.date).then(d => setBookedSlots(d.bookedSlots || [])).catch(() => {});
    } else {
      setBookedSlots([]);
    }
  }, [form.doctorId, form.date]);

  const handleSubmit = async () => {
    const required = ['name','mobile','age','bloodGroup','problem','department','date','time'];
    for (const k of required) {
      if (!form[k]) { setError(`Please fill in: ${k}`); return; }
    }
    setSubmitting(true); setError('');
    try {
      const appt = await createAppointment({ ...form, age: Number(form.age) });
      setResult(appt);
      showToast(`Appointment booked! ID: ${appt.appointmentId}`);
    } catch (err) {
      setError(err.response?.data?.message || 'Booking failed. Please try again.');
    } finally { setSubmitting(false); }
  };

  if (loading || !user) return <div style={{ minHeight:'100vh', display:'flex', alignItems:'center', justifyContent:'center', background:'var(--bg)' }}><div className="spinner" /></div>;

  if (result) return (
    <div className="page-shell">
      <AppNavbar />
      <div style={{ maxWidth:560, margin:'60px auto', padding:'0 24px', textAlign:'center' }}>
        <div className="card scale-in" style={{ padding:40 }}>
          <div style={{ fontSize:60, marginBottom:16 }}>✅</div>
          <h2 style={{ fontFamily:'DM Serif Display,serif', fontSize:26, marginBottom:8 }}>Appointment Booked!</h2>
          <p style={{ color:'var(--text-3)', marginBottom:24 }}>Your appointment has been successfully scheduled.</p>
          <div style={{ background:'var(--teal-pale)', borderRadius:12, padding:20, marginBottom:24 }}>
            <p style={{ fontSize:12, fontWeight:700, color:'var(--teal)', textTransform:'uppercase', letterSpacing:'0.05em', marginBottom:6 }}>Appointment ID</p>
            <p style={{ fontSize:24, fontWeight:700, color:'var(--teal)', fontFamily:'monospace' }}>{result.appointmentId}</p>
          </div>
          <div style={{ display:'grid', gridTemplateColumns:'1fr 1fr', gap:12, textAlign:'left', marginBottom:24 }}>
            {[['Department', result.department],['Doctor', result.doctorName || 'To be assigned'],['Date', result.date],['Time', result.time]].map(([k,v]) => (
              <div key={k} style={{ padding:12, background:'var(--surface-2)', borderRadius:10 }}>
                <div style={{ fontSize:11, color:'var(--text-4)', fontWeight:600, textTransform:'uppercase', marginBottom:2 }}>{k}</div>
                <div style={{ fontSize:14, fontWeight:600, color:'var(--text)' }}>{v}</div>
              </div>
            ))}
          </div>
          <div style={{ display:'flex', gap:10, justifyContent:'center' }}>
            <button onClick={() => { setResult(null); setForm({ name:user.name||'', mobile:'', age:'', bloodGroup:'', problem:'', department:'', doctorId:'', date:'', time:'' }); setStep(1); }} className="btn btn-secondary">Book Another</button>
            <button onClick={() => router.push('/patient/history')} className="btn btn-primary">View History →</button>
          </div>
        </div>
      </div>
    </div>
  );

  return (
    <div className="page-shell">
      <AppNavbar />
      {toast && <div className={`toast toast-${toast.type}`}>{toast.type === 'error' ? '❌' : '✅'} {toast.msg}</div>}
      <div style={{ maxWidth:720, margin:'0 auto', padding:'32px 24px' }}>

        <div className="fade-in" style={{ marginBottom:28 }}>
          <p style={{ color:'var(--text-3)', fontSize:13.5 }}>Patient Portal</p>
          <h1 style={{ fontFamily:'DM Serif Display,serif', fontSize:30, marginBottom:6 }}>Book Appointment</h1>
          <p style={{ color:'var(--text-3)' }}>Schedule a consultation with our specialists</p>
        </div>

        {/* Limit warning */}
        {activeCount >= 3 && (
          <div style={{ background:'rgba(192,57,43,0.08)', border:'1px solid rgba(192,57,43,0.2)', borderRadius:12, padding:'14px 18px', marginBottom:20, color:'var(--red)', fontWeight:500 }}>
            ⚠️ You already have 3 active appointments. Please complete or cancel one before booking a new one.
          </div>
        )}

        <div className="card" style={{ padding:32 }}>
          {error && (
            <div style={{ background:'rgba(192,57,43,0.08)', border:'1px solid rgba(192,57,43,0.2)', borderRadius:10, padding:'10px 14px', marginBottom:20, color:'var(--red)', fontSize:13.5 }}>
              ⚠️ {error}
            </div>
          )}

          <div style={{ display:'flex', flexDirection:'column', gap:20 }}>
            {/* Row 1: Name, Mobile */}
            <div style={{ display:'grid', gridTemplateColumns:'1fr 1fr', gap:16 }}>
              <div className="form-group">
                <label className="form-label">Full Name *</label>
                <input className="form-input" value={form.name} onChange={e => set('name', e.target.value)} />
              </div>
              <div className="form-group">
                <label className="form-label">Mobile Number *</label>
                <input className="form-input" placeholder="+1 234 567 8900" value={form.mobile} onChange={e => set('mobile', e.target.value)} />
              </div>
            </div>

            {/* Row 2: Age, Blood Group */}
            <div style={{ display:'grid', gridTemplateColumns:'1fr 1fr', gap:16 }}>
              <div className="form-group">
                <label className="form-label">Age *</label>
                <input className="form-input" type="number" placeholder="25" value={form.age} onChange={e => set('age', e.target.value)} />
              </div>
              <div className="form-group">
                <label className="form-label">Blood Group *</label>
                <select className="form-input" value={form.bloodGroup} onChange={e => set('bloodGroup', e.target.value)}>
                  <option value="">Select blood group</option>
                  {BLOOD_GROUPS.map(bg => <option key={bg} value={bg}>{bg}</option>)}
                </select>
              </div>
            </div>

            {/* Problem */}
            <div className="form-group">
              <label className="form-label">Problem Description *</label>
              <textarea className="form-input" placeholder="Describe your symptoms or reason for visit..." rows={3} value={form.problem} onChange={e => set('problem', e.target.value)} />
            </div>

            {/* Department */}
            <div className="form-group">
              <label className="form-label">Department *</label>
              <select className="form-input" value={form.department} onChange={e => set('department', e.target.value)}>
                <option value="">Select department</option>
                {DEPARTMENTS.map(d => <option key={d} value={d}>{d}</option>)}
              </select>
            </div>

            {/* Doctor selection */}
            {form.department && doctors.length > 0 && (
              <div className="form-group fade-in">
                <label className="form-label">Doctor (Optional)</label>
                <select className="form-input" value={form.doctorId} onChange={e => set('doctorId', e.target.value)}>
                  <option value="">Let admin assign</option>
                  {doctors.map(d => <option key={d.doctorId} value={d.doctorId}>{d.name} — {d.specialization}</option>)}
                </select>
                {form.doctorId && (
                  <p style={{ fontSize:12, color:'var(--text-3)', marginTop:4 }}>
                    ⭐ {doctors.find(d => d.doctorId === form.doctorId)?.rating}/5 · {doctors.find(d => d.doctorId === form.doctorId)?.yearsOfExperience} yrs experience
                  </p>
                )}
              </div>
            )}

            {/* Date and time */}
            <div style={{ display:'grid', gridTemplateColumns:'1fr 1fr', gap:16 }}>
              <div className="form-group">
                <label className="form-label">Appointment Date *</label>
                <input className="form-input" type="date" min={new Date().toISOString().split('T')[0]} value={form.date} onChange={e => set('date', e.target.value)} />
              </div>
              <div className="form-group">
                <label className="form-label">Appointment Time *</label>
                <select className="form-input" value={form.time} onChange={e => set('time', e.target.value)}>
                  <option value="">Select time slot</option>
                  {TIME_SLOTS.map(t => (
                    <option key={t} value={t} disabled={bookedSlots.includes(t)}>
                      {t} {bookedSlots.includes(t) ? '— Booked' : ''}
                    </option>
                  ))}
                </select>
                {bookedSlots.length > 0 && <p style={{ fontSize:11.5, color:'var(--text-3)', marginTop:4 }}>Greyed slots are already booked for this doctor.</p>}
              </div>
            </div>

            <button onClick={handleSubmit} disabled={submitting || activeCount >= 3} className="btn btn-primary" style={{ width:'100%', justifyContent:'center', padding:'12px', marginTop:4, fontSize:14.5 }}>
              {submitting ? <><div className="spinner" style={{ width:18, height:18, borderWidth:2 }} />Booking…</> : '📅 Confirm Appointment'}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
