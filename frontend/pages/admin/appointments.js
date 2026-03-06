import { useState, useEffect } from 'react';
import { useRouter } from 'next/router';
import AppNavbar from '../../components/shared/AppNavbar';
import { useAuth } from '../../context/AuthContext';
import { getAppointments, getDoctors, assignDoctorToAppointment, updateAppointmentStatus } from '../../lib/api';

function StatusBadge({ status }) {
  const map = { 'Assigned':'assigned', 'In Process':'inprocess', 'Completed':'completed' };
  return <span className={`badge badge-${map[status] || 'assigned'}`}>{status}</span>;
}

export default function AdminAppointments() {
  const { user, loading } = useAuth();
  const router = useRouter();
  const [appts, setAppts] = useState([]);
  const [doctors, setDoctors] = useState([]);
  const [assignModal, setAssignModal] = useState(null);
  const [selectedDoctor, setSelectedDoctor] = useState('');
  const [toast, setToast] = useState(null);
  const [assigning, setAssigning] = useState(false);
  const [filter, setFilter] = useState('all');
  const [fetching, setFetching] = useState(true);

  const showToast = (msg, type = 'success') => { setToast({ msg, type }); setTimeout(() => setToast(null), 3000); };

  useEffect(() => {
    if (!loading && !user) { router.push('/login'); return; }
    if (user && user.role !== 'admin') { router.push('/login'); return; }
    if (user) {
      Promise.all([getAppointments(), getDoctors()])
        .then(([a, d]) => { setAppts(a); setDoctors(d); })
        .catch(() => {})
        .finally(() => setFetching(false));
    }
  }, [user, loading]);

  const handleAssign = async () => {
    if (!selectedDoctor) return;
    setAssigning(true);
    try {
      const updated = await assignDoctorToAppointment(assignModal._id, selectedDoctor);
      setAppts(prev => prev.map(a => a._id === assignModal._id ? updated : a));
      setAssignModal(null); setSelectedDoctor('');
      showToast(`Doctor assigned successfully!`);
    } catch (err) {
      showToast(err.response?.data?.message || 'Assignment failed', 'error');
    } finally { setAssigning(false); }
  };

  if (loading || fetching) return <div style={{ minHeight:'100vh', display:'flex', alignItems:'center', justifyContent:'center', background:'var(--bg)' }}><div className="spinner" /></div>;

  const filtered = filter === 'unassigned' ? appts.filter(a => !a.doctorAssigned)
    : filter === 'active' ? appts.filter(a => a.status !== 'Completed')
    : appts;

  const deptDoctors = assignModal ? doctors.filter(d => d.department === assignModal.department) : doctors;

  return (
    <div className="page-shell">
      <AppNavbar />
      {toast && <div className={`toast toast-${toast.type}`}>{toast.type === 'error' ? '❌' : '✅'} {toast.msg}</div>}

      {/* Assign modal */}
      {assignModal && (
        <div style={{ position:'fixed', inset:0, background:'rgba(0,0,0,0.4)', zIndex:1000, display:'flex', alignItems:'center', justifyContent:'center', backdropFilter:'blur(4px)' }}>
          <div className="card scale-in" style={{ padding:32, width:460, maxWidth:'90vw' }}>
            <h3 style={{ fontFamily:'DM Serif Display,serif', fontSize:22, marginBottom:8 }}>Assign Doctor</h3>
            <p style={{ color:'var(--text-3)', fontSize:13.5, marginBottom:20 }}>
              Assigning for: <strong>{assignModal.name}</strong> — {assignModal.department}
            </p>
            <div className="form-group" style={{ marginBottom:20 }}>
              <label className="form-label">Select Doctor</label>
              <select className="form-input" value={selectedDoctor} onChange={e => setSelectedDoctor(e.target.value)}>
                <option value="">Choose a doctor</option>
                {(deptDoctors.length > 0 ? deptDoctors : doctors).map(d => (
                  <option key={d.doctorId} value={d.doctorId}>
                    {d.name} — {d.department} ({d.specialization})
                  </option>
                ))}
              </select>
            </div>
            <div style={{ display:'flex', gap:10, justifyContent:'flex-end' }}>
              <button onClick={() => { setAssignModal(null); setSelectedDoctor(''); }} className="btn btn-ghost">Cancel</button>
              <button onClick={handleAssign} disabled={assigning || !selectedDoctor} className="btn btn-primary">
                {assigning ? <><div className="spinner" style={{ width:16, height:16, borderWidth:2 }} />Assigning…</> : 'Assign Doctor'}
              </button>
            </div>
          </div>
        </div>
      )}

      <div style={{ maxWidth:1200, margin:'0 auto', padding:'32px 24px' }}>
        <div className="fade-in" style={{ marginBottom:24 }}>
          <p style={{ color:'var(--text-3)', fontSize:13.5 }}>Admin Portal</p>
          <h1 style={{ fontFamily:'DM Serif Display,serif', fontSize:30, marginBottom:6 }}>Appointments</h1>
          <p style={{ color:'var(--text-3)' }}>Manage and assign doctors to patient appointments</p>
        </div>

        {/* Filter tabs */}
        <div style={{ display:'flex', gap:2, marginBottom:20, background:'var(--surface)', borderRadius:12, padding:4, width:'fit-content', border:'1px solid var(--border)' }}>
          {[['all',`All (${appts.length})`],['active','Active'],['unassigned',`⚠️ Unassigned (${appts.filter(a => !a.doctorAssigned).length})`]].map(([key, label]) => (
            <button key={key} onClick={() => setFilter(key)}
              style={{ padding:'8px 18px', borderRadius:9, border:'none', cursor:'pointer', background: filter === key ? 'var(--teal)' : 'transparent', color: filter === key ? '#fff' : 'var(--text-2)', fontWeight: filter === key ? 600 : 500, fontSize:13, fontFamily:'var(--font)', transition:'all .2s ease' }}>
              {label}
            </button>
          ))}
        </div>

        <div className="table-wrap">
          <table>
            <thead><tr>
              <th>Appt. ID</th><th>Patient Name</th><th>Department</th><th>Doctor Assigned</th><th>Date</th><th>Time</th><th>Status</th><th>Actions</th>
            </tr></thead>
            <tbody>
              {filtered.length === 0 ? (
                <tr><td colSpan={8} style={{ textAlign:'center', padding:'40px', color:'var(--text-4)' }}>No appointments found</td></tr>
              ) : filtered.map(a => (
                <tr key={a._id}>
                  <td style={{ fontWeight:600, color:'var(--teal)', fontFamily:'monospace', fontSize:12.5 }}>{a.appointmentId}</td>
                  <td style={{ fontWeight:500 }}>{a.name}</td>
                  <td>{a.department}</td>
                  <td>
                    {a.doctorName
                      ? <span style={{ color:'var(--text)', fontWeight:500 }}>{a.doctorName}</span>
                      : <span style={{ color:'var(--gold)', fontWeight:600, fontSize:13 }}>⚠️ Not assigned</span>
                    }
                  </td>
                  <td>{a.date}</td>
                  <td>{a.time}</td>
                  <td><StatusBadge status={a.status} /></td>
                  <td>
                    <button onClick={() => { setAssignModal(a); setSelectedDoctor(a.doctorAssigned || ''); }}
                      className="btn btn-secondary" style={{ padding:'5px 14px', fontSize:12 }}>
                      {a.doctorAssigned ? '✏️ Reassign' : '➕ Assign'}
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
