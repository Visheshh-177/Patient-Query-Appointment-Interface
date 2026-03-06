import { useState, useEffect } from 'react';
import { useRouter } from 'next/router';
import AppNavbar from '../../components/shared/AppNavbar';
import { useAuth } from '../../context/AuthContext';
import { getAppointments, getMyDoctorProfile, updateAppointmentStatus } from '../../lib/api';

const STATUS_FLOW = { 'Assigned': 'In Process', 'In Process': 'Completed' };
const STATUS_COLORS = { 'Assigned': 'var(--teal)', 'In Process': 'var(--gold)', 'Completed': 'var(--green)' };
const TYPE_COLORS = { 'Checkup': '#2d7a6e', 'Critical': '#c0392b', 'Consult': '#0891b2', 'Post-Op': '#c47c1a', 'Results': '#16a34a', 'New Patient': '#c47c1a', 'Follow-up': '#7c3aed' };

function getApptType(problem) {
  const p = problem?.toLowerCase() || '';
  if (p.includes('critical') || p.includes('emergency')) return 'Critical';
  if (p.includes('consult')) return 'Consult';
  if (p.includes('post-op') || p.includes('postop')) return 'Post-Op';
  if (p.includes('result') || p.includes('test')) return 'Results';
  if (p.includes('follow') || p.includes('review')) return 'Checkup';
  return 'Checkup';
}

function StatusBadge({ status }) {
  return (
    <span style={{ display:'inline-flex', alignItems:'center', gap:4, padding:'3px 10px', borderRadius:20, fontSize:12, fontWeight:600, background:`${STATUS_COLORS[status]}18`, color:STATUS_COLORS[status] }}>
      {status}
    </span>
  );
}

function TypeTag({ type }) {
  const color = TYPE_COLORS[type] || '#6b7280';
  return <span style={{ padding:'2px 10px', borderRadius:12, fontSize:12, fontWeight:600, color, background:`${color}18` }}>{type}</span>;
}

export default function DoctorDashboard() {
  const { user, loading } = useAuth();
  const router = useRouter();
  const [doctor, setDoctor] = useState(null);
  const [appointments, setAppointments] = useState([]);
  const [tab, setTab] = useState('schedule');
  const [toast, setToast] = useState(null);
  const [updatingId, setUpdatingId] = useState(null);
  const [fetching, setFetching] = useState(true);

  const showToast = (msg, type = 'success') => { setToast({ msg, type }); setTimeout(() => setToast(null), 3000); };

  const today = new Date().toISOString().split('T')[0];
  const todayLabel = new Date().toLocaleDateString('en-US', { weekday:'long', month:'long', day:'numeric', year:'numeric' });

  useEffect(() => {
    if (!loading && !user) { router.push('/login'); return; }
    if (user && user.role !== 'doctor') { router.push('/login'); return; }
    if (user) {
      Promise.all([getMyDoctorProfile(), getAppointments()])
        .then(([doc, appts]) => { setDoctor(doc); setAppointments(appts); })
        .catch(() => {})
        .finally(() => setFetching(false));
    }
  }, [user, loading]);

  const handleStatusUpdate = async (appt) => {
    const next = STATUS_FLOW[appt.status];
    if (!next) return;
    setUpdatingId(appt._id);
    try {
      const updated = await updateAppointmentStatus(appt._id, next);
      setAppointments(prev => prev.map(a => a._id === appt._id ? updated : a));
      showToast(`Status updated to ${next}`);
    } catch { showToast('Failed to update status', 'error'); }
    finally { setUpdatingId(null); }
  };

  if (loading || fetching) return <div style={{ minHeight:'100vh', display:'flex', alignItems:'center', justifyContent:'center', background:'var(--bg)' }}><div className="spinner" /></div>;
  if (!doctor) return null;

  const todayAppts = appointments.filter(a => a.date === today).sort((a, b) => a.time.localeCompare(b.time));
  const allPatients = appointments;
  const confirmed = appointments.filter(a => a.status === 'Assigned').length;
  const pending = appointments.filter(a => a.status === 'In Process').length;
  const myPatients = [...new Set(appointments.map(a => a.patientId))].length;

  // Current slot detection
  const nowHour = new Date().getHours();
  const currentSlot = todayAppts.find(a => {
    const h = parseInt(a.time.split(':')[0]);
    return h === nowHour;
  });

  // Appointment type breakdown
  const typeCount = {};
  todayAppts.forEach(a => {
    const t = getApptType(a.problem);
    typeCount[t] = (typeCount[t] || 0) + 1;
  });

  const initials = doctor.name?.split(' ').filter(p => p !== 'Dr.').map(p => p[0]).join('').slice(0,2).toUpperCase() || 'DR';

  return (
    <div className="page-shell">
      <AppNavbar />
      {toast && <div className={`toast toast-${toast.type}`}>{toast.type === 'error' ? '❌' : '✅'} {toast.msg}</div>}

      <div style={{ maxWidth:1200, margin:'0 auto', padding:'28px 24px' }}>
        {/* Header banner */}
        <div className="fade-in" style={{
          borderRadius:18, overflow:'hidden', marginBottom:24,
          background:'linear-gradient(135deg, #1e5f55 0%, #2d7a6e 60%, #3a9080 100%)',
          padding:'24px 28px',
        }}>
          <div style={{ display:'flex', alignItems:'center', justifyContent:'space-between', flexWrap:'wrap', gap:16 }}>
            <div style={{ display:'flex', alignItems:'center', gap:16 }}>
              <div style={{ width:56, height:56, borderRadius:16, background:'rgba(255,255,255,0.2)', display:'flex', alignItems:'center', justifyContent:'center', fontSize:20, fontWeight:700, color:'#fff', border:'2px solid rgba(255,255,255,0.3)' }}>
                {initials}
              </div>
              <div>
                <h2 style={{ fontFamily:'DM Serif Display,serif', fontSize:24, color:'#fff', marginBottom:2 }}>{doctor.name}</h2>
                <div style={{ display:'flex', alignItems:'center', gap:10 }}>
                  <span style={{ color:'rgba(255,255,255,0.8)', fontSize:13.5 }}>{doctor.department} Department</span>
                  <span style={{ background:'rgba(255,255,255,0.2)', color:'#fff', padding:'2px 10px', borderRadius:10, fontSize:11.5, fontWeight:600 }}>Active</span>
                </div>
                <p style={{ color:'rgba(255,255,255,0.65)', fontSize:12.5, marginTop:2 }}>📅 Today · {todayLabel}</p>
              </div>
            </div>
            <div style={{ display:'flex', gap:20 }}>
              {[
                { label:"Today's Appts", value:todayAppts.length, color:'#fff' },
                { label:'Confirmed', value:confirmed, color:'#a8e6d4' },
                { label:'Pending', value:pending, color:'#fbbf24' },
                { label:'My Patients', value:myPatients, color:'#93c5fd' },
              ].map(({ label, value, color }) => (
                <div key={label} style={{ textAlign:'center' }}>
                  <div style={{ fontSize:26, fontWeight:700, color, fontFamily:'DM Serif Display,serif' }}>{value}</div>
                  <div style={{ fontSize:11, color:'rgba(255,255,255,0.65)', textTransform:'uppercase', letterSpacing:'0.04em' }}>{label}</div>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Overbooked warning */}
        {todayAppts.length > 8 && (
          <div className="fade-in" style={{ background:'rgba(196,137,58,0.08)', border:'1px solid rgba(196,137,58,0.25)', borderRadius:12, padding:'12px 18px', marginBottom:18, display:'flex', alignItems:'center', justifyContent:'space-between' }}>
            <div style={{ display:'flex', alignItems:'center', gap:10 }}>
              <span style={{ fontSize:18 }}>⚠️</span>
              <div>
                <p style={{ fontWeight:600, color:'var(--gold)', fontSize:14 }}>You have {todayAppts.length - 8} overbooked slots today</p>
                <p style={{ color:'var(--text-3)', fontSize:13 }}>Admin has been notified. Please review and reschedule conflicting appointments.</p>
              </div>
            </div>
            <span style={{ padding:'4px 12px', borderRadius:8, background:'rgba(196,137,58,0.15)', color:'var(--gold)', fontSize:12, fontWeight:700, textTransform:'uppercase' }}>Action Needed</span>
          </div>
        )}

        {/* Tabs */}
        <div style={{ display:'flex', gap:2, marginBottom:22, background:'var(--surface)', borderRadius:12, padding:4, width:'fit-content', border:'1px solid var(--border)' }}>
          {[['schedule','📋 Today\'s Schedule'],['patients','👥 My Patients'],['calendar','📅 Calendar']].map(([key, label]) => (
            <button key={key} onClick={() => setTab(key)}
              style={{ padding:'9px 22px', borderRadius:9, border:'none', cursor:'pointer', background: tab === key ? 'var(--teal)' : 'transparent', color: tab === key ? '#fff' : 'var(--text-2)', fontWeight: tab === key ? 600 : 500, fontSize:13.5, fontFamily:'var(--font)', transition:'all .2s ease' }}>
              {label}
            </button>
          ))}
        </div>

        {tab === 'schedule' && (
          <div className="fade-in" style={{ display:'grid', gridTemplateColumns:'1fr 340px', gap:20 }}>
            {/* Timeline */}
            <div className="card" style={{ padding:24 }}>
              <div style={{ display:'flex', justifyContent:'space-between', alignItems:'center', marginBottom:20 }}>
                <h3 style={{ fontFamily:'DM Serif Display,serif', fontSize:20 }}>Today's Timeline</h3>
                <span style={{ fontSize:12.5, color:'var(--text-3)' }}>Click a slot for details</span>
              </div>

              {todayAppts.length === 0 ? (
                <div className="empty-state"><div style={{ fontSize:40 }}>📅</div><h3>No appointments today</h3><p>Enjoy your free day!</p></div>
              ) : (
                <div style={{ position:'relative', paddingLeft:60 }}>
                  {/* Timeline line */}
                  <div style={{ position:'absolute', left:28, top:8, bottom:8, width:2, background:'linear-gradient(to bottom, var(--teal), rgba(45,122,110,0.15))' }} />

                  {todayAppts.map((appt, i) => {
                    const type = getApptType(appt.problem);
                    const typeColor = TYPE_COLORS[type] || '#6b7280';
                    const isCurrent = appt._id === currentSlot?._id;
                    return (
                      <div key={appt._id} style={{ marginBottom:12, position:'relative' }}>
                        {/* Time label */}
                        <div style={{ position:'absolute', left:-56, top:14, fontSize:12, color:'var(--text-4)', fontWeight:600, whiteSpace:'nowrap' }}>{appt.time}</div>
                        {/* Dot */}
                        <div style={{ position:'absolute', left:-36, top:16, width:14, height:14, borderRadius:'50%', background: isCurrent ? 'var(--teal)' : typeColor, border:'2px solid white', boxShadow:`0 0 0 3px ${isCurrent ? 'rgba(45,122,110,0.3)' : 'transparent'}`, zIndex:1 }} />

                        <div style={{ padding:'14px 18px', borderRadius:12, border:`1px solid ${isCurrent ? 'rgba(45,122,110,0.3)' : 'var(--border)'}`, background: isCurrent ? 'rgba(45,122,110,0.06)' : 'var(--surface)', transition:'all .2s ease' }}>
                          <div style={{ display:'flex', justifyContent:'space-between', alignItems:'flex-start' }}>
                            <div>
                              <div style={{ display:'flex', alignItems:'center', gap:8, marginBottom:4 }}>
                                <span style={{ fontWeight:600, fontSize:14.5, color:'var(--text)' }}>{appt.name}</span>
                                {isCurrent && <span style={{ padding:'1px 8px', borderRadius:8, background:'var(--teal)', color:'#fff', fontSize:11, fontWeight:700 }}>● CURRENT SLOT</span>}
                              </div>
                              <p style={{ color:'var(--text-3)', fontSize:12.5, marginBottom:4 }}>
                                🕐 {appt.time} · {appt.appointmentId} · Age {appt.age}
                              </p>
                              <p style={{ color:'var(--text-4)', fontSize:12.5, fontStyle:'italic' }}>{appt.problem}</p>
                            </div>
                            <div style={{ display:'flex', flexDirection:'column', alignItems:'flex-end', gap:6 }}>
                              <TypeTag type={type} />
                              {STATUS_FLOW[appt.status] && (
                                <button onClick={() => handleStatusUpdate(appt)} disabled={updatingId === appt._id}
                                  style={{ padding:'4px 12px', borderRadius:8, border:'1px solid rgba(45,122,110,0.25)', background:'rgba(45,122,110,0.08)', color:'var(--teal)', fontSize:11.5, fontWeight:600, cursor:'pointer', transition:'all .18s ease' }}
                                  onMouseEnter={e => e.currentTarget.style.background = 'rgba(45,122,110,0.16)'}
                                  onMouseLeave={e => e.currentTarget.style.background = 'rgba(45,122,110,0.08)'}
                                >
                                  {updatingId === appt._id ? '…' : `→ ${STATUS_FLOW[appt.status]}`}
                                </button>
                              )}
                            </div>
                          </div>
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>

            {/* Right panel */}
            <div style={{ display:'flex', flexDirection:'column', gap:16 }}>
              {/* Next up */}
              <div className="card" style={{ padding:20 }}>
                <h3 style={{ fontFamily:'DM Serif Display,serif', fontSize:18, marginBottom:14 }}>Next Up Today</h3>
                {todayAppts.slice(0,3).map(appt => {
                  const type = getApptType(appt.problem);
                  const typeColor = TYPE_COLORS[type] || '#6b7280';
                  const init = appt.name?.split(' ').map(p => p[0]).join('').slice(0,1) || '?';
                  return (
                    <div key={appt._id} style={{ display:'flex', alignItems:'center', gap:12, padding:'11px', borderRadius:12, marginBottom:8, border:'1px solid var(--border)', background:'var(--surface-2)' }}>
                      <div style={{ width:36, height:36, borderRadius:10, background:`${typeColor}20`, display:'flex', alignItems:'center', justifyContent:'center', fontWeight:700, color:typeColor, fontSize:16 }}>{init}</div>
                      <div style={{ flex:1 }}>
                        <p style={{ fontWeight:600, fontSize:13.5, color:'var(--text)' }}>{appt.name}</p>
                        <p style={{ color:'var(--text-3)', fontSize:12 }}>{appt.time} · {appt.problem?.slice(0,25)}{appt.problem?.length > 25 ? '…' : ''}</p>
                      </div>
                      <TypeTag type={type} />
                    </div>
                  );
                })}
              </div>

              {/* Appointment types breakdown */}
              <div className="card" style={{ padding:20 }}>
                <h3 style={{ fontFamily:'DM Serif Display,serif', fontSize:18, marginBottom:14 }}>Appointment Types</h3>
                {Object.entries(typeCount).length === 0 ? (
                  <p style={{ color:'var(--text-4)', fontSize:13 }}>No appointments today</p>
                ) : (
                  Object.entries(typeCount).map(([type, count]) => {
                    const color = TYPE_COLORS[type] || '#6b7280';
                    const max = Math.max(...Object.values(typeCount));
                    return (
                      <div key={type} style={{ marginBottom:10 }}>
                        <div style={{ display:'flex', justifyContent:'space-between', marginBottom:4 }}>
                          <span style={{ fontSize:13.5, color:'var(--text)', fontWeight:500 }}>{type}</span>
                          <span style={{ fontSize:13.5, fontWeight:700, color }}>{count}</span>
                        </div>
                        <div style={{ height:5, borderRadius:3, background:'var(--surface-2)', overflow:'hidden' }}>
                          <div style={{ height:'100%', width:`${(count/max)*100}%`, background:color, borderRadius:3, transition:'width .5s ease' }} />
                        </div>
                      </div>
                    );
                  })
                )}
              </div>
            </div>
          </div>
        )}

        {tab === 'patients' && (
          <div className="fade-in">
            <div className="card">
              <div style={{ padding:'20px 24px', borderBottom:'1px solid var(--border)' }}>
                <h3 style={{ fontFamily:'DM Serif Display,serif', fontSize:20 }}>All My Patients</h3>
              </div>
              {allPatients.length === 0 ? (
                <div className="empty-state"><div style={{ fontSize:40 }}>👥</div><h3>No patients assigned yet</h3></div>
              ) : (
                <div className="table-wrap" style={{ border:'none', borderRadius:0 }}>
                  <table>
                    <thead><tr>
                      <th>Appointment ID</th><th>Patient Name</th><th>Problem</th><th>Date</th><th>Time</th><th>Status</th><th>Action</th>
                    </tr></thead>
                    <tbody>
                      {allPatients.map(appt => (
                        <tr key={appt._id}>
                          <td style={{ fontWeight:600, color:'var(--teal)', fontFamily:'monospace', fontSize:13 }}>{appt.appointmentId}</td>
                          <td style={{ fontWeight:500 }}>{appt.name}</td>
                          <td style={{ maxWidth:180, overflow:'hidden', textOverflow:'ellipsis', whiteSpace:'nowrap' }} title={appt.problem}>{appt.problem}</td>
                          <td>{appt.date}</td>
                          <td>{appt.time}</td>
                          <td><StatusBadge status={appt.status} /></td>
                          <td>
                            {STATUS_FLOW[appt.status] ? (
                              <button onClick={() => handleStatusUpdate(appt)} disabled={updatingId === appt._id}
                                className="btn btn-secondary" style={{ padding:'5px 14px', fontSize:12 }}>
                                {updatingId === appt._id ? '…' : `→ ${STATUS_FLOW[appt.status]}`}
                              </button>
                            ) : <span style={{ color:'var(--text-4)', fontSize:13 }}>Completed</span>}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </div>
          </div>
        )}

        {tab === 'calendar' && (
          <div className="fade-in card" style={{ padding:32 }}>
            <h3 style={{ fontFamily:'DM Serif Display,serif', fontSize:22, marginBottom:8 }}>Calendar View</h3>
            <p style={{ color:'var(--text-3)', marginBottom:24 }}>Availability: {(doctor.availability || []).join(', ')}</p>
            <div style={{ display:'grid', gridTemplateColumns:'repeat(7, 1fr)', gap:8 }}>
              {['Sun','Mon','Tue','Wed','Thu','Fri','Sat'].map(d => (
                <div key={d} style={{ textAlign:'center', padding:'8px 4px', fontSize:12, fontWeight:700, color:'var(--text-3)', textTransform:'uppercase', letterSpacing:'0.04em' }}>{d}</div>
              ))}
              {Array.from({ length: 35 }, (_, i) => {
                const day = i - new Date(new Date().getFullYear(), new Date().getMonth(), 1).getDay() + 1;
                const isValid = day > 0 && day <= new Date(new Date().getFullYear(), new Date().getMonth() + 1, 0).getDate();
                const isToday = isValid && day === new Date().getDate();
                const hasAppt = isValid && appointments.some(a => a.date === `${new Date().getFullYear()}-${String(new Date().getMonth()+1).padStart(2,'0')}-${String(day).padStart(2,'0')}`);
                return (
                  <div key={i} style={{
                    textAlign:'center', padding:'10px 4px', borderRadius:10, fontSize:13.5,
                    background: isToday ? 'var(--teal)' : hasAppt ? 'rgba(45,122,110,0.08)' : 'transparent',
                    color: isToday ? '#fff' : isValid ? 'var(--text)' : 'var(--text-4)',
                    fontWeight: isToday ? 700 : 400,
                    border: hasAppt && !isToday ? '1px solid rgba(45,122,110,0.2)' : '1px solid transparent',
                    cursor: isValid ? 'pointer' : 'default',
                    position:'relative',
                  }}>
                    {isValid ? day : ''}
                    {hasAppt && !isToday && <div style={{ position:'absolute', bottom:4, left:'50%', transform:'translateX(-50%)', width:5, height:5, borderRadius:'50%', background:'var(--teal)' }} />}
                  </div>
                );
              })}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
