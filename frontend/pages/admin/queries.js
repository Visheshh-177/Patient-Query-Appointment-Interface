import { useState, useEffect } from 'react';
import { useRouter } from 'next/router';
import AppNavbar from '../../components/shared/AppNavbar';
import { useAuth } from '../../context/AuthContext';
import { getAllQueries, updateQueryStatus } from '../../lib/api';

const STATUSES = ['Pending', 'Assigned', 'In Progress', 'Completed'];
const DEPARTMENTS = ['Cardiology','Neurology','Orthopedics','Oncology','Emergency','Pediatrics','Radiology','General'];

function StatusBadge({ status }) {
  const map = { 'Pending':'pending', 'Assigned':'assigned', 'In Progress':'inprocess', 'Completed':'completed' };
  return <span className={`badge badge-${map[status] || 'pending'}`}>{status}</span>;
}

export default function AdminQueries() {
  const { user, loading } = useAuth();
  const router = useRouter();
  const [queries, setQueries] = useState([]);
  const [updateModal, setUpdateModal] = useState(null);
  const [statusForm, setStatusForm] = useState({ status:'', department:'', note:'' });
  const [toast, setToast] = useState(null);
  const [updating, setUpdating] = useState(false);
  const [filter, setFilter] = useState('all');
  const [fetching, setFetching] = useState(true);

  const showToast = (msg, type = 'success') => { setToast({ msg, type }); setTimeout(() => setToast(null), 3000); };

  useEffect(() => {
    if (!loading && !user) { router.push('/login'); return; }
    if (user && user.role !== 'admin') { router.push('/login'); return; }
    if (user) {
      getAllQueries().then(setQueries).catch(() => {}).finally(() => setFetching(false));
    }
  }, [user, loading]);

  const handleUpdate = async () => {
    if (!statusForm.status) return;
    setUpdating(true);
    try {
      await updateQueryStatus({ trackingId: updateModal.trackingId, status: statusForm.status, department: statusForm.department, note: statusForm.note });
      setQueries(prev => prev.map(q => q.trackingId === updateModal.trackingId ? { ...q, status: statusForm.status, assignedDepartment: statusForm.department || q.assignedDepartment } : q));
      setUpdateModal(null);
      showToast('Query status updated!');
    } catch { showToast('Update failed', 'error'); }
    finally { setUpdating(false); }
  };

  if (loading || fetching) return <div style={{ minHeight:'100vh', display:'flex', alignItems:'center', justifyContent:'center', background:'var(--bg)' }}><div className="spinner" /></div>;

  const filtered = filter === 'all' ? queries : queries.filter(q => q.status.toLowerCase() === filter.toLowerCase());

  return (
    <div className="page-shell">
      <AppNavbar />
      {toast && <div className={`toast toast-${toast.type}`}>{toast.type === 'error' ? '❌' : '✅'} {toast.msg}</div>}

      {/* Update modal */}
      {updateModal && (
        <div style={{ position:'fixed', inset:0, background:'rgba(0,0,0,0.4)', zIndex:1000, display:'flex', alignItems:'center', justifyContent:'center', backdropFilter:'blur(4px)' }}>
          <div className="card scale-in" style={{ padding:32, width:480, maxWidth:'90vw' }}>
            <h3 style={{ fontFamily:'DM Serif Display,serif', fontSize:22, marginBottom:8 }}>Update Query Status</h3>
            <p style={{ color:'var(--text-3)', fontSize:13.5, marginBottom:6 }}>
              ID: <strong style={{ fontFamily:'monospace', color:'var(--teal)' }}>{updateModal.trackingId}</strong>
            </p>
            <p style={{ color:'var(--text-3)', fontSize:13.5, marginBottom:20 }}>
              Patient: <strong>{updateModal.name}</strong>
            </p>
            <div style={{ display:'flex', flexDirection:'column', gap:14, marginBottom:20 }}>
              <div className="form-group">
                <label className="form-label">New Status</label>
                <select className="form-input" value={statusForm.status} onChange={e => setStatusForm(f => ({ ...f, status: e.target.value }))}>
                  <option value="">Select status</option>
                  {STATUSES.map(s => <option key={s} value={s}>{s}</option>)}
                </select>
              </div>
              <div className="form-group">
                <label className="form-label">Assign Department</label>
                <select className="form-input" value={statusForm.department} onChange={e => setStatusForm(f => ({ ...f, department: e.target.value }))}>
                  <option value="">Select department</option>
                  {DEPARTMENTS.map(d => <option key={d} value={d}>{d}</option>)}
                </select>
              </div>
              <div className="form-group">
                <label className="form-label">Note (Optional)</label>
                <textarea className="form-input" rows={2} placeholder="Add a note..." value={statusForm.note} onChange={e => setStatusForm(f => ({ ...f, note: e.target.value }))} />
              </div>
            </div>
            <div style={{ display:'flex', gap:10, justifyContent:'flex-end' }}>
              <button onClick={() => setUpdateModal(null)} className="btn btn-ghost">Cancel</button>
              <button onClick={handleUpdate} disabled={updating || !statusForm.status} className="btn btn-primary">
                {updating ? 'Updating…' : 'Update Status'}
              </button>
            </div>
          </div>
        </div>
      )}

      <div style={{ maxWidth:1200, margin:'0 auto', padding:'32px 24px' }}>
        <div className="fade-in" style={{ marginBottom:24 }}>
          <p style={{ color:'var(--text-3)', fontSize:13.5 }}>Admin Portal</p>
          <h1 style={{ fontFamily:'DM Serif Display,serif', fontSize:30, marginBottom:6 }}>Queries</h1>
          <p style={{ color:'var(--text-3)' }}>Manage patient queries and update their status</p>
        </div>

        {/* Filter */}
        <div style={{ display:'flex', gap:2, marginBottom:20, background:'var(--surface)', borderRadius:12, padding:4, width:'fit-content', border:'1px solid var(--border)' }}>
          {[['all',`All (${queries.length})`],['Pending',`Pending (${queries.filter(q=>q.status==='Pending').length})`],['Assigned','Assigned'],['In Progress','In Progress'],['Completed','Completed']].map(([key, label]) => (
            <button key={key} onClick={() => setFilter(key)}
              style={{ padding:'7px 16px', borderRadius:9, border:'none', cursor:'pointer', background: filter === key ? 'var(--teal)' : 'transparent', color: filter === key ? '#fff' : 'var(--text-2)', fontWeight: filter === key ? 600 : 500, fontSize:12.5, fontFamily:'var(--font)', transition:'all .2s ease' }}>
              {label}
            </button>
          ))}
        </div>

        <div className="table-wrap">
          <table>
            <thead><tr>
              <th>Tracking ID</th><th>Patient Name</th><th>Query</th><th>Suggested Dept.</th><th>Assigned Dept.</th><th>Status</th><th>Submitted</th><th>Actions</th>
            </tr></thead>
            <tbody>
              {filtered.length === 0 ? (
                <tr><td colSpan={8} style={{ textAlign:'center', padding:'40px', color:'var(--text-4)' }}>No queries found</td></tr>
              ) : filtered.map(q => (
                <tr key={q._id}>
                  <td style={{ fontWeight:600, color:'var(--teal)', fontFamily:'monospace', fontSize:12.5 }}>{q.trackingId}</td>
                  <td style={{ fontWeight:500 }}>{q.name}</td>
                  <td style={{ maxWidth:200, overflow:'hidden', textOverflow:'ellipsis', whiteSpace:'nowrap' }} title={q.query}>{q.query}</td>
                  <td>{q.suggestedDepartment || '—'}</td>
                  <td>{q.assignedDepartment || <span style={{ color:'var(--text-4)' }}>—</span>}</td>
                  <td><StatusBadge status={q.status} /></td>
                  <td style={{ color:'var(--text-3)', fontSize:12.5 }}>{new Date(q.createdAt).toLocaleDateString()}</td>
                  <td>
                    <button onClick={() => { setUpdateModal(q); setStatusForm({ status: q.status, department: q.assignedDepartment || '', note:'' }); }}
                      className="btn btn-secondary" style={{ padding:'5px 14px', fontSize:12 }}>
                      ✏️ Update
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
