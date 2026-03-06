import { useState, useEffect } from 'react';
import { useRouter } from 'next/router';
import AppNavbar from '../../components/shared/AppNavbar';
import { useAuth } from '../../context/AuthContext';
import { getAppointments, getMyQueries } from '../../lib/api';

function StatusBadge({ status }) {
  const map = {
    'Assigned': 'assigned', 'In Process': 'inprocess', 'Completed': 'completed',
    'Pending': 'pending', 'In Review': 'inreview', 'Resolved': 'resolved',
    'In Progress': 'inprocess',
  };
  return <span className={`badge badge-${map[status] || 'pending'}`}>{status}</span>;
}

export default function PatientHistory() {
  const { user, loading } = useAuth();
  const router = useRouter();
  const [tab, setTab] = useState('appointments');
  const [appts, setAppts] = useState([]);
  const [queries, setQueries] = useState([]);
  const [fetching, setFetching] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    if (!loading && !user) { router.push('/login'); return; }
    if (user) {
      Promise.all([
        getAppointments(),
        getMyQueries(),  // Uses /api/queries/my — filtered by patientId in token
      ])
        .then(([a, q]) => { setAppts(a); setQueries(q); })
        .catch((err) => {
          console.error('History fetch error:', err.response?.data || err.message);
          setError('Failed to load history. Please refresh.');
        })
        .finally(() => setFetching(false));
    }
  }, [user, loading]);

  if (loading || fetching) return (
    <div style={{ minHeight:'100vh', display:'flex', alignItems:'center', justifyContent:'center', background:'var(--bg)' }}>
      <div className="spinner" />
    </div>
  );

  return (
    <div className="page-shell">
      <AppNavbar />
      <div style={{ maxWidth:1100, margin:'0 auto', padding:'32px 24px' }}>
        <div className="fade-in" style={{ marginBottom:28 }}>
          <p style={{ color:'var(--text-3)', fontSize:13.5 }}>Patient Portal</p>
          <h1 style={{ fontFamily:'DM Serif Display,serif', fontSize:30, marginBottom:6 }}>History</h1>
          <p style={{ color:'var(--text-3)' }}>Your appointment and query records</p>
        </div>

        {error && (
          <div style={{ background:'rgba(192,57,43,0.08)', border:'1px solid rgba(192,57,43,0.2)', borderRadius:10, padding:'10px 14px', marginBottom:20, color:'var(--red)', fontSize:13.5 }}>
            ⚠️ {error}
          </div>
        )}

        {/* Tabs */}
        <div style={{ display:'flex', gap:2, marginBottom:24, background:'var(--surface)', borderRadius:12, padding:4, width:'fit-content', border:'1px solid var(--border)' }}>
          {[
            ['appointments', `📅 Appointments (${appts.length})`],
            ['queries',      `🩺 Queries (${queries.length})`],
          ].map(([key, label]) => (
            <button key={key} onClick={() => setTab(key)}
              style={{
                padding:'8px 20px', borderRadius:9, border:'none', cursor:'pointer',
                background: tab === key ? 'var(--teal)' : 'transparent',
                color:      tab === key ? '#fff' : 'var(--text-2)',
                fontWeight: tab === key ? 600 : 500,
                fontSize: 13.5, fontFamily:'var(--font)', transition:'all .2s ease',
              }}>
              {label}
            </button>
          ))}
        </div>

        {/* Appointments tab */}
        {tab === 'appointments' && (
          <div className="fade-in">
            {appts.length === 0 ? (
              <div className="card empty-state">
                <div style={{ fontSize:48 }}>📅</div>
                <h3>No appointments yet</h3>
                <p>Book your first appointment to get started.</p>
                <button onClick={() => router.push('/patient/book')} className="btn btn-primary" style={{ marginTop:8 }}>
                  Book Appointment
                </button>
              </div>
            ) : (
              <div className="table-wrap">
                <table>
                  <thead>
                    <tr>
                      <th>Appointment ID</th>
                      <th>Doctor</th>
                      <th>Department</th>
                      <th>Problem</th>
                      <th>Date</th>
                      <th>Time</th>
                      <th>Status</th>
                      <th>Booked On</th>
                    </tr>
                  </thead>
                  <tbody>
                    {appts.map(a => (
                      <tr key={a._id}>
                        <td style={{ fontWeight:600, color:'var(--teal)', fontFamily:'monospace', fontSize:13 }}>
                          {a.appointmentId}
                        </td>
                        <td>
                          {a.doctorName ||
                            <span style={{ color:'var(--text-4)', fontStyle:'italic' }}>Pending assignment</span>}
                        </td>
                        <td>{a.department}</td>
                        <td style={{ maxWidth:200, overflow:'hidden', textOverflow:'ellipsis', whiteSpace:'nowrap' }} title={a.problem}>
                          {a.problem}
                        </td>
                        <td>{a.date}</td>
                        <td>{a.time}</td>
                        <td><StatusBadge status={a.status} /></td>
                        <td style={{ color:'var(--text-3)', fontSize:12.5 }}>
                          {new Date(a.createdAt).toLocaleDateString()}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        )}

        {/* Queries tab */}
        {tab === 'queries' && (
          <div className="fade-in">
            {queries.length === 0 ? (
              <div className="card empty-state">
                <div style={{ fontSize:48 }}>🩺</div>
                <h3>No queries yet</h3>
                <p>Raise a query if you have any medical concerns.</p>
                <button onClick={() => router.push('/patient/query')} className="btn btn-primary" style={{ marginTop:8 }}>
                  Raise Query
                </button>
              </div>
            ) : (
              <div className="table-wrap">
                <table>
                  <thead>
                    <tr>
                      <th>Tracking ID</th>
                      <th>Description</th>
                      <th>Suggested Dept.</th>
                      <th>Assigned Dept.</th>
                      <th>Status</th>
                      <th>Submitted</th>
                    </tr>
                  </thead>
                  <tbody>
                    {queries.map(q => (
                      <tr key={q._id}>
                        <td style={{ fontWeight:600, color:'var(--teal)', fontFamily:'monospace', fontSize:13 }}>
                          {q.trackingId}
                        </td>
                        <td style={{ maxWidth:220, overflow:'hidden', textOverflow:'ellipsis', whiteSpace:'nowrap' }} title={q.query}>
                          {q.query}
                        </td>
                        <td>{q.suggestedDepartment || '—'}</td>
                        <td>
                          {q.assignedDepartment ||
                            <span style={{ color:'var(--text-4)' }}>—</span>}
                        </td>
                        <td><StatusBadge status={q.status} /></td>
                        <td style={{ color:'var(--text-3)', fontSize:12.5 }}>
                          {new Date(q.createdAt).toLocaleDateString()}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
