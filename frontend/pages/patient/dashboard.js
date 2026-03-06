import { useEffect, useState } from 'react';
import { useRouter } from 'next/router';
import Link from 'next/link';
import AppNavbar from '../../components/shared/AppNavbar';
import { useAuth } from '../../context/AuthContext';
import { getAppointments, getMyQueries } from '../../lib/api';

function StatCard({ icon, label, value, color = 'var(--teal)' }) {
  return (
    <div className="card fade-in" style={{ padding:'20px 24px', display:'flex', alignItems:'center', gap:16 }}>
      <div style={{ width:48, height:48, borderRadius:14, background:`${color}18`, display:'flex', alignItems:'center', justifyContent:'center', fontSize:22 }}>
        {icon}
      </div>
      <div>
        <div style={{ fontSize:24, fontWeight:700, color, fontFamily:'DM Serif Display,serif' }}>{value}</div>
        <div style={{ fontSize:12.5, color:'var(--text-3)', marginTop:1 }}>{label}</div>
      </div>
    </div>
  );
}

function QuickAction({ icon, title, desc, href, delay }) {
  return (
    <Link href={href} style={{ textDecoration:'none' }}>
      <div className={`card fade-in stagger-${delay}`} style={{ padding:24, cursor:'pointer', transition:'all .2s ease' }}
        onMouseEnter={e => { e.currentTarget.style.transform='translateY(-3px)'; e.currentTarget.style.boxShadow='0 8px 30px rgba(0,0,0,0.12)'; }}
        onMouseLeave={e => { e.currentTarget.style.transform='translateY(0)'; e.currentTarget.style.boxShadow=''; }}
      >
        <div style={{ fontSize:32, marginBottom:12 }}>{icon}</div>
        <h3 style={{ fontFamily:'DM Serif Display,serif', fontSize:18, color:'var(--text)', marginBottom:6 }}>{title}</h3>
        <p style={{ fontSize:13, color:'var(--text-3)', lineHeight:1.5 }}>{desc}</p>
        <div style={{ marginTop:14, color:'var(--teal)', fontWeight:600, fontSize:13 }}>Get started →</div>
      </div>
    </Link>
  );
}

export default function PatientDashboard() {
  const { user, loading } = useAuth();
  const router = useRouter();
  const [appts, setAppts] = useState([]);
  const [queries, setQueries] = useState([]);

  useEffect(() => {
    if (!loading && !user) { router.push('/login'); return; }
    if (user && user.role !== 'patient') {
      router.push(user.role === 'doctor' ? '/doctor/profile' : '/admin/dashboard');
      return;
    }
    if (user) {
      getAppointments().then(setAppts).catch(() => {});
      getMyQueries().then(setQueries).catch(() => {});
    }
  }, [user, loading]);

  if (loading || !user) return (
    <div style={{ minHeight:'100vh', display:'flex', alignItems:'center', justifyContent:'center', background:'var(--bg)' }}>
      <div className="spinner" />
    </div>
  );

  const active = appts.filter(a => a.status !== 'Completed').length;
  const completed = appts.filter(a => a.status === 'Completed').length;
  const pending = queries.filter(q => q.status === 'Pending').length;

  return (
    <div className="page-shell">
      <AppNavbar />
      <div style={{ maxWidth:1100, margin:'0 auto', padding:'32px 24px' }}>

        {/* Header */}
        <div className="fade-in" style={{ marginBottom:32 }}>
          <p style={{ color:'var(--text-3)', fontSize:13.5, marginBottom:4 }}>
            {new Date().toLocaleDateString('en-US', { weekday:'long', year:'numeric', month:'long', day:'numeric' })}
          </p>
          <h1 style={{ fontFamily:'DM Serif Display,serif', fontSize:32, color:'var(--text)', marginBottom:6 }}>
            Good {new Date().getHours() < 12 ? 'morning' : new Date().getHours() < 18 ? 'afternoon' : 'evening'}, {user.name?.split(' ')[0]} 👋
          </h1>
          <p style={{ color:'var(--text-3)', fontSize:14.5 }}>Welcome to your patient dashboard</p>
        </div>

        {/* Patient ID banner */}
        <div className="fade-in stagger-1" style={{ background:'linear-gradient(135deg,#2d7a6e,#1e5f55)', borderRadius:16, padding:'20px 24px', marginBottom:28, display:'flex', alignItems:'center', justifyContent:'space-between' }}>
          <div>
            <p style={{ color:'rgba(255,255,255,0.7)', fontSize:12, fontWeight:700, textTransform:'uppercase', letterSpacing:'0.05em', marginBottom:4 }}>Patient ID</p>
            <p style={{ color:'#fff', fontSize:20, fontWeight:700, fontFamily:'DM Serif Display,serif' }}>{user.patientId}</p>
          </div>
          <div style={{ fontSize:40, opacity:0.6 }}>🏥</div>
        </div>

        {/* Stats */}
        <div style={{ display:'grid', gridTemplateColumns:'repeat(3, 1fr)', gap:16, marginBottom:32 }}>
          <StatCard icon="📅" label="Active Appointments" value={active} />
          <StatCard icon="✅" label="Completed" value={completed} color="var(--green)" />
          <StatCard icon="🩺" label="Pending Queries" value={pending} color="var(--gold)" />
        </div>

        {/* Quick actions */}
        <h2 style={{ fontFamily:'DM Serif Display,serif', fontSize:22, marginBottom:16 }}>Quick Actions</h2>
        <div style={{ display:'grid', gridTemplateColumns:'repeat(3, 1fr)', gap:16, marginBottom:36 }}>
          <QuickAction icon="📅" title="Book Appointment" desc="Schedule a visit with our expert doctors across all departments." href="/patient/book" delay={1} />
          <QuickAction icon="🩺" title="Raise a Query" desc="Submit a medical question or concern and track it in real time." href="/patient/query" delay={2} />
          <QuickAction icon="📋" title="View History" desc="Review all your past appointments and query tickets." href="/patient/history" delay={3} />
        </div>

        {/* Recent appointments */}
        {appts.length > 0 && (
          <div>
            <div style={{ display:'flex', justifyContent:'space-between', alignItems:'center', marginBottom:14 }}>
              <h2 style={{ fontFamily:'DM Serif Display,serif', fontSize:22 }}>Recent Appointments</h2>
              <Link href="/patient/history" style={{ color:'var(--teal)', fontWeight:600, fontSize:13, textDecoration:'none' }}>View all →</Link>
            </div>
            <div className="table-wrap">
              <table>
                <thead><tr>
                  <th>Appointment ID</th><th>Department</th><th>Doctor</th><th>Date</th><th>Time</th><th>Status</th>
                </tr></thead>
                <tbody>
                  {appts.slice(0,5).map(a => (
                    <tr key={a._id}>
                      <td style={{ fontWeight:600, color:'var(--teal)', fontFamily:'monospace', fontSize:13 }}>{a.appointmentId}</td>
                      <td>{a.department}</td>
                      <td>{a.doctorName || <span style={{ color:'var(--text-4)' }}>Pending assignment</span>}</td>
                      <td>{a.date}</td>
                      <td>{a.time}</td>
                      <td>
                        <span className={`badge badge-${a.status.toLowerCase().replace(' ','')}`}>{a.status}</span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
