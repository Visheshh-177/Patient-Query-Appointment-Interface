import { useState, useEffect } from 'react';
import { useRouter } from 'next/router';
import AppNavbar from '../../components/shared/AppNavbar';
import { useAuth } from '../../context/AuthContext';
import { getAppointments, getAllQueries, getDoctors } from '../../lib/api';

function StatCard({ icon, label, value, color, bg }) {
  return (
    <div className="card fade-in" style={{ padding:'20px 24px', display:'flex', alignItems:'center', gap:16 }}>
      <div style={{ width:48, height:48, borderRadius:14, background:bg || `${color}18`, display:'flex', alignItems:'center', justifyContent:'center', fontSize:22 }}>
        {icon}
      </div>
      <div>
        <div style={{ fontSize:28, fontWeight:700, color, fontFamily:'DM Serif Display,serif' }}>{value}</div>
        <div style={{ fontSize:12.5, color:'var(--text-3)', marginTop:1 }}>{label}</div>
      </div>
    </div>
  );
}

export default function AdminDashboard() {
  const { user, loading } = useAuth();
  const router = useRouter();
  const [appts, setAppts] = useState([]);
  const [queries, setQueries] = useState([]);
  const [doctors, setDoctors] = useState([]);
  const [fetching, setFetching] = useState(true);

  useEffect(() => {
    if (!loading && !user) { router.push('/login'); return; }
    if (user && user.role !== 'admin') { router.push('/login'); return; }
    if (user) {
      Promise.all([getAppointments(), getAllQueries(), getDoctors()])
        .then(([a, q, d]) => { setAppts(a); setQueries(q); setDoctors(d); })
        .catch(() => {})
        .finally(() => setFetching(false));
    }
  }, [user, loading]);

  if (loading || fetching) return <div style={{ minHeight:'100vh', display:'flex', alignItems:'center', justifyContent:'center', background:'var(--bg)' }}><div className="spinner" /></div>;

  const unassigned = appts.filter(a => !a.doctorAssigned).length;
  const pendingQ = queries.filter(q => q.status === 'Pending').length;
  const today = new Date().toISOString().split('T')[0];
  const todayAppts = appts.filter(a => a.date === today).length;

  // Dept breakdown
  const deptMap = {};
  appts.forEach(a => { deptMap[a.department] = (deptMap[a.department] || 0) + 1; });

  return (
    <div className="page-shell">
      <AppNavbar />
      <div style={{ maxWidth:1200, margin:'0 auto', padding:'32px 24px' }}>
        <div className="fade-in" style={{ marginBottom:28 }}>
          <p style={{ color:'var(--text-3)', fontSize:13.5 }}>
            {new Date().toLocaleDateString('en-US', { weekday:'long', year:'numeric', month:'long', day:'numeric' })}
          </p>
          <h1 style={{ fontFamily:'DM Serif Display,serif', fontSize:32, color:'var(--text)' }}>Admin Dashboard</h1>
          <p style={{ color:'var(--text-3)' }}>Hospital management overview</p>
        </div>

        {/* Stats */}
        <div style={{ display:'grid', gridTemplateColumns:'repeat(4, 1fr)', gap:16, marginBottom:32 }}>
          <StatCard icon="📅" label="Total Appointments" value={appts.length} color="var(--teal)" />
          <StatCard icon="⚠️" label="Unassigned" value={unassigned} color="var(--gold)" />
          <StatCard icon="🎫" label="Pending Queries" value={pendingQ} color="var(--red)" />
          <StatCard icon="🏥" label="Today's Appointments" value={todayAppts} color="var(--blue)" />
        </div>

        <div style={{ display:'grid', gridTemplateColumns:'2fr 1fr', gap:20, marginBottom:28 }}>
          {/* Department overview */}
          <div className="card" style={{ padding:24 }}>
            <h3 style={{ fontFamily:'DM Serif Display,serif', fontSize:20, marginBottom:16 }}>Department Activity</h3>
            {Object.entries(deptMap).length === 0 ? (
              <p style={{ color:'var(--text-4)', fontSize:13 }}>No appointments yet</p>
            ) : Object.entries(deptMap).map(([dept, count]) => {
              const max = Math.max(...Object.values(deptMap));
              return (
                <div key={dept} style={{ marginBottom:12 }}>
                  <div style={{ display:'flex', justifyContent:'space-between', marginBottom:4 }}>
                    <span style={{ fontSize:13.5, color:'var(--text)', fontWeight:500 }}>{dept}</span>
                    <span style={{ fontSize:13.5, fontWeight:700, color:'var(--teal)' }}>{count}</span>
                  </div>
                  <div style={{ height:6, borderRadius:3, background:'var(--surface-2)', overflow:'hidden' }}>
                    <div style={{ height:'100%', width:`${(count/max)*100}%`, background:'var(--teal)', borderRadius:3, transition:'width .5s ease' }} />
                  </div>
                </div>
              );
            })}
          </div>

          {/* Quick nav */}
          <div style={{ display:'flex', flexDirection:'column', gap:12 }}>
            {[
              { icon:'📅', label:'Manage Appointments', sub:`${unassigned} need doctor assignment`, href:'/admin/appointments', color:'var(--teal)' },
              { icon:'🩺', label:'Manage Queries', sub:`${pendingQ} pending queries`, href:'/admin/queries', color:'var(--gold)' },
            ].map(({ icon, label, sub, href, color }) => (
              <div key={href} className="card" style={{ padding:20, cursor:'pointer' }}
                onClick={() => router.push(href)}
                onMouseEnter={e => { e.currentTarget.style.transform='translateY(-2px)'; e.currentTarget.style.boxShadow='0 6px 24px rgba(0,0,0,0.1)'; }}
                onMouseLeave={e => { e.currentTarget.style.transform='translateY(0)'; e.currentTarget.style.boxShadow=''; }}
              >
                <div style={{ fontSize:28, marginBottom:8 }}>{icon}</div>
                <p style={{ fontWeight:600, fontSize:15, color:'var(--text)', marginBottom:4 }}>{label}</p>
                <p style={{ fontSize:12.5, color }}>⚡ {sub}</p>
              </div>
            ))}
          </div>
        </div>

        {/* Recent appointments */}
        <div>
          <div style={{ display:'flex', justifyContent:'space-between', alignItems:'center', marginBottom:14 }}>
            <h2 style={{ fontFamily:'DM Serif Display,serif', fontSize:22 }}>Recent Appointments</h2>
            <button onClick={() => router.push('/admin/appointments')} className="btn btn-secondary" style={{ padding:'6px 16px', fontSize:12.5 }}>View All →</button>
          </div>
          <div className="table-wrap">
            <table>
              <thead><tr><th>Patient</th><th>Department</th><th>Doctor</th><th>Date</th><th>Status</th></tr></thead>
              <tbody>
                {appts.slice(0,8).map(a => (
                  <tr key={a._id}>
                    <td style={{ fontWeight:500 }}>{a.name}</td>
                    <td>{a.department}</td>
                    <td>{a.doctorName || <span style={{ color:'var(--gold)', fontWeight:600 }}>⚠️ Needs assignment</span>}</td>
                    <td>{a.date}</td>
                    <td><span className={`badge badge-${a.status.toLowerCase().replace(' ','')}`}>{a.status}</span></td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </div>
  );
}
