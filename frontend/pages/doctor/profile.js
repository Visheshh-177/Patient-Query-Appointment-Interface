import { useState, useEffect } from 'react';
import { useRouter } from 'next/router';
import AppNavbar from '../../components/shared/AppNavbar';
import { useAuth } from '../../context/AuthContext';
import { getMyDoctorProfile, getAppointments } from '../../lib/api';

// Stumble Guys-style doctor avatars - different for each doctor
const AVATARS = {
  'DOC-005': { bg:'#b8ddd8', color:'#2d7a6e', hair:'black', coat:'white', emoji:'👩‍⚕️' },
  'DOC-004': { bg:'#c8dce8', color:'#1e5f8a', hair:'brown', coat:'white', emoji:'👨‍⚕️' },
  'DOC-001': { bg:'#e8d8c8', color:'#7a4a2a', hair:'dark', coat:'white', emoji:'👨‍⚕️' },
  'DOC-002': { bg:'#d8c8e8', color:'#6a3a8a', hair:'dark', coat:'white', emoji:'👩‍⚕️' },
  'DOC-003': { bg:'#c8dcc8', color:'#3a6a3a', hair:'brown', coat:'white', emoji:'👨‍⚕️' },
  'DOC-006': { bg:'#e8d0d8', color:'#8a3a5a', hair:'black', coat:'white', emoji:'👩‍⚕️' },
  'DOC-007': { bg:'#d0e0d0', color:'#3a6040', hair:'brown', coat:'white', emoji:'👨‍⚕️' },
  'DOC-008': { bg:'#d8d8e8', color:'#5a5a8a', hair:'black', coat:'white', emoji:'👩‍⚕️' },
};

// Cartoon doctor SVG (Stumble Guys style)
function DoctorAvatar({ doctorId, name }) {
  const av = AVATARS[doctorId] || { bg:'#b8ddd8', color:'#2d7a6e' };
  const initials = name?.split(' ').filter(p => p !== 'Dr.').slice(0,2).map(p => p[0]).join('') || 'DR';
  return (
    <div style={{ position:'relative', display:'inline-block' }}>
      {/* Glow */}
      <div style={{ position:'absolute', inset:-20, borderRadius:'50%', background:`radial-gradient(circle, ${av.bg}80 0%, transparent 70%)`, animation:'pulse 3s ease-in-out infinite' }} />
      {/* Character body */}
      <div style={{ position:'relative', width:160, height:200 }}>
        {/* Shadow */}
        <div style={{ position:'absolute', bottom:0, left:'50%', transform:'translateX(-50%)', width:80, height:16, borderRadius:'50%', background:'rgba(0,0,0,0.15)' }} />
        {/* Body / coat */}
        <div style={{ position:'absolute', bottom:24, left:'50%', transform:'translateX(-50%)', width:90, height:110, borderRadius:'45px 45px 30px 30px', background:'white', border:'2px solid #e8e8e8', boxShadow:'0 4px 12px rgba(0,0,0,0.1)' }}>
          {/* Stethoscope */}
          <div style={{ position:'absolute', top:10, left:'50%', transform:'translateX(-50%)', fontSize:22 }}>🩺</div>
          {/* Pocket */}
          <div style={{ position:'absolute', bottom:20, left:18, width:20, height:24, borderRadius:4, background:'rgba(45,122,110,0.1)', border:'1px solid rgba(45,122,110,0.2)' }} />
          <div style={{ position:'absolute', bottom:24, left:22, width:12, height:8, borderRadius:2, background:'var(--teal)', opacity:0.7 }} />
        </div>
        {/* Neck */}
        <div style={{ position:'absolute', bottom:120, left:'50%', transform:'translateX(-50%)', width:24, height:20, background:'#f5d5a0', borderRadius:'4px 4px 0 0' }} />
        {/* Head */}
        <div style={{ position:'absolute', bottom:128, left:'50%', transform:'translateX(-50%)', width:70, height:76, borderRadius:'40px 40px 30px 30px', background:'#f5d5a0', border:'2px solid #e8c080', boxShadow:'0 4px 16px rgba(0,0,0,0.12)' }}>
          {/* Eyes */}
          <div style={{ position:'absolute', top:26, left:14, width:10, height:10, borderRadius:'50%', background:'#2a1a0a', display:'flex', alignItems:'center', justifyContent:'center' }}>
            <div style={{ width:4, height:4, borderRadius:'50%', background:'white' }} />
          </div>
          <div style={{ position:'absolute', top:26, right:14, width:10, height:10, borderRadius:'50%', background:'#2a1a0a', display:'flex', alignItems:'center', justifyContent:'center' }}>
            <div style={{ width:4, height:4, borderRadius:'50%', background:'white' }} />
          </div>
          {/* Smile */}
          <div style={{ position:'absolute', bottom:14, left:'50%', transform:'translateX(-50%)', width:24, height:10, borderBottom:'2.5px solid #c48040', borderRadius:'0 0 50% 50%' }} />
          {/* Cheeks */}
          <div style={{ position:'absolute', top:34, left:8, width:12, height:8, borderRadius:'50%', background:'rgba(220,120,120,0.3)' }} />
          <div style={{ position:'absolute', top:34, right:8, width:12, height:8, borderRadius:'50%', background:'rgba(220,120,120,0.3)' }} />
        </div>
        {/* Hair */}
        <div style={{ position:'absolute', bottom:188, left:'50%', transform:'translateX(-50%)', width:72, height:36, borderRadius:'40px 40px 0 0', background:'#1a1a1a', zIndex:1 }} />
        {/* Arms */}
        <div style={{ position:'absolute', bottom:50, left:8, width:20, height:50, borderRadius:10, background:'white', border:'2px solid #e8e8e8', transform:'rotate(15deg)', transformOrigin:'top center' }} />
        <div style={{ position:'absolute', bottom:50, right:8, width:20, height:50, borderRadius:10, background:'white', border:'2px solid #e8e8e8', transform:'rotate(-15deg)', transformOrigin:'top center' }} />
        {/* Legs */}
        <div style={{ position:'absolute', bottom:0, left:28, width:20, height:30, borderRadius:'4px 4px 8px 8px', background:'#2d7a6e' }} />
        <div style={{ position:'absolute', bottom:0, right:28, width:20, height:30, borderRadius:'4px 4px 8px 8px', background:'#2d7a6e' }} />
        {/* Shoes */}
        <div style={{ position:'absolute', bottom:0, left:22, width:28, height:12, borderRadius:6, background:'#1a1a1a' }} />
        <div style={{ position:'absolute', bottom:0, right:22, width:28, height:12, borderRadius:6, background:'#1a1a1a' }} />
      </div>
    </div>
  );
}

function Stars({ rating }) {
  return (
    <div style={{ display:'flex', alignItems:'center', gap:3 }}>
      {[1,2,3,4,5].map(i => (
        <span key={i} style={{ fontSize:16, color: i <= Math.floor(rating) ? '#f59e0b' : i <= rating ? '#f59e0b' : '#d1d5db', filter: i <= Math.floor(rating) ? 'drop-shadow(0 0 3px rgba(245,158,11,0.5))' : 'none' }}>★</span>
      ))}
      <span style={{ fontSize:14, fontWeight:700, color:'var(--text)', marginLeft:4 }}>{rating}/5</span>
    </div>
  );
}

export default function DoctorProfilePage() {
  const { user, loading } = useAuth();
  const router = useRouter();
  const [doctor, setDoctor] = useState(null);
  const [patientsToday, setPatientsToday] = useState(0);
  const [activeTab, setActiveTab] = useState('about');
  const [fetching, setFetching] = useState(true);

  useEffect(() => {
    if (!loading && !user) { router.push('/login'); return; }
    if (user && user.role !== 'doctor') {
      router.push(user.role === 'admin' ? '/admin/dashboard' : '/patient/dashboard');
      return;
    }
    if (user) {
      Promise.all([
        getMyDoctorProfile(),
        getAppointments(),
      ])
        .then(([doc, appts]) => {
          setDoctor(doc);
          const today = new Date().toISOString().split('T')[0];
          setPatientsToday(appts.filter(a => a.date === today).length);
        })
        .catch(() => {})
        .finally(() => setFetching(false));
    }
  }, [user, loading]);

  if (loading || fetching) return <div style={{ minHeight:'100vh', display:'flex', alignItems:'center', justifyContent:'center', background:'var(--bg)' }}><div className="spinner" /></div>;
  if (!doctor) return null;

  const TABS = [
    { key:'about', label:'About', icon:'👤' },
    { key:'qualifications', label:'Qualifications', icon:'🎓' },
    { key:'awards', label:'Awards', icon:'🏆' },
    { key:'stats', label:'Stats', icon:'📊' },
  ];

  return (
    <div className="page-shell">
      <AppNavbar />
      <div style={{ maxWidth:1100, margin:'0 auto', padding:'32px 24px' }}>
        <div className="fade-in" style={{ marginBottom:6 }}>
          <p style={{ color:'var(--text-3)', fontSize:13.5 }}>
            {new Date().toLocaleDateString('en-US', { weekday:'long', year:'numeric', month:'long', day:'numeric' })}
          </p>
          <h1 style={{ fontFamily:'DM Serif Display,serif', fontSize:28, color:'var(--text)', marginBottom:0 }}>Doctor</h1>
        </div>

        {/* Profile hero card */}
        <div className="card fade-in stagger-1" style={{
          borderRadius:20, overflow:'hidden', marginBottom:24,
          background:'linear-gradient(135deg, #d4ebe7 0%, #e8f4f0 50%, #f0f8f5 100%)',
          border:'1px solid rgba(45,122,110,0.15)',
        }}>
          <div style={{ padding:'32px 36px', display:'flex', alignItems:'center', gap:36, flexWrap:'wrap' }}>
            {/* Avatar */}
            <div style={{ flexShrink:0 }}>
              <DoctorAvatar doctorId={doctor.doctorId} name={doctor.name} />
            </div>

            {/* Info */}
            <div style={{ flex:1, minWidth:260 }}>
              {/* Status pill */}
              <div style={{ display:'inline-flex', alignItems:'center', gap:6, background:'rgba(45,122,110,0.12)', border:'1px solid rgba(45,122,110,0.25)', borderRadius:20, padding:'4px 12px', marginBottom:12 }}>
                <div style={{ width:8, height:8, borderRadius:'50%', background:'#22c55e', animation:'pulse 2s infinite' }} />
                <span style={{ fontSize:11.5, fontWeight:700, color:'var(--teal)', textTransform:'uppercase', letterSpacing:'0.05em' }}>Active · On Duty</span>
              </div>

              <h2 style={{ fontFamily:'DM Serif Display,serif', fontSize:36, color:'var(--text)', marginBottom:4 }}>{doctor.name}</h2>
              <p style={{ fontWeight:700, color:'var(--teal)', fontSize:14, marginBottom:4 }}>
                {doctor.qualifications?.[0]?.split(',')[0] || 'MD'}
              </p>
              <p style={{ color:'var(--text-3)', fontSize:14, marginBottom:12 }}>
                {doctor.specialization} · {doctor.department} Department
              </p>
              <Stars rating={doctor.rating} />

              {/* Quick stats */}
              <div style={{ display:'flex', gap:12, marginTop:16, flexWrap:'wrap' }}>
                {[
                  { icon:'👥', value:patientsToday, label:'Patients Today' },
                  { icon:'⏱️', value:`${doctor.yearsOfExperience} years`, label:'Experience' },
                  { icon:'🌐', value:(doctor.languages || []).join(', '), label:'Languages' },
                ].map(({ icon, value, label }) => (
                  <div key={label} style={{ display:'flex', alignItems:'center', gap:8, padding:'8px 14px', background:'rgba(255,255,255,0.7)', borderRadius:10, border:'1px solid rgba(45,122,110,0.12)' }}>
                    <span style={{ fontSize:14 }}>{icon}</span>
                    <div>
                      <div style={{ fontSize:14, fontWeight:700, color:'var(--text)' }}>{value}</div>
                      <div style={{ fontSize:10.5, color:'var(--text-4)', textTransform:'uppercase', letterSpacing:'0.04em' }}>{label}</div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* Tabs */}
          <div style={{ borderTop:'1px solid rgba(45,122,110,0.12)', display:'flex', background:'rgba(255,255,255,0.5)' }}>
            {TABS.map(tab => (
              <button key={tab.key} onClick={() => setActiveTab(tab.key)}
                style={{
                  flex:1, padding:'14px', border:'none', cursor:'pointer', fontFamily:'var(--font)',
                  background: activeTab === tab.key ? 'rgba(255,255,255,0.9)' : 'transparent',
                  color: activeTab === tab.key ? 'var(--teal)' : 'var(--text-3)',
                  fontWeight: activeTab === tab.key ? 600 : 500, fontSize:14,
                  borderBottom: activeTab === tab.key ? '2px solid var(--teal)' : '2px solid transparent',
                  transition:'all .2s ease',
                  display:'flex', alignItems:'center', justifyContent:'center', gap:6,
                }}>
                <span>{tab.icon}</span> {tab.label}
              </button>
            ))}
          </div>

          {/* Tab content */}
          <div style={{ padding:'28px 36px' }}>
            {activeTab === 'about' && (
              <div className="fade-in">
                <p style={{ color:'var(--text-2)', lineHeight:1.8, fontSize:14.5, marginBottom:24 }}>{doctor.about}</p>
                <div style={{ display:'grid', gridTemplateColumns:'repeat(3, 1fr)', gap:12 }}>
                  {[
                    { icon:'🎓', label:'Education', value:doctor.qualifications?.[0]?.split(',')[0] || '—' },
                    { icon:'🏥', label:'Department', value:doctor.department },
                    { icon:'🔬', label:'Specialty', value:doctor.specialization },
                    { icon:'⏱️', label:'Experience', value:`${doctor.yearsOfExperience} years` },
                    { icon:'🌐', label:'Languages', value:(doctor.languages || []).join(', ') },
                    { icon:'⭐', label:'Patient Rating', value:`${doctor.rating}/5.0` },
                  ].map(({ icon, label, value }) => (
                    <div key={label} style={{ padding:'16px', background:'var(--surface)', borderRadius:12, border:'1px solid var(--border)' }}>
                      <div style={{ fontSize:20, marginBottom:8 }}>{icon}</div>
                      <div style={{ fontSize:10.5, color:'var(--text-4)', fontWeight:700, textTransform:'uppercase', letterSpacing:'0.04em', marginBottom:4 }}>{label}</div>
                      <div style={{ fontSize:14, fontWeight:600, color:'var(--text)' }}>{value}</div>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {activeTab === 'qualifications' && (
              <div className="fade-in">
                <div style={{ display:'flex', flexDirection:'column', gap:12 }}>
                  {(doctor.qualifications || []).map((q, i) => (
                    <div key={i} style={{ display:'flex', alignItems:'center', gap:14, padding:'16px 20px', background:'var(--surface)', borderRadius:12, border:'1px solid var(--border)' }}>
                      <div style={{ width:36, height:36, borderRadius:10, background:'rgba(45,122,110,0.1)', display:'flex', alignItems:'center', justifyContent:'center', fontSize:18 }}>🎓</div>
                      <p style={{ fontSize:14.5, color:'var(--text)', fontWeight:500 }}>{q}</p>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {activeTab === 'awards' && (
              <div className="fade-in">
                <div style={{ display:'flex', flexDirection:'column', gap:12 }}>
                  {(doctor.awards || []).map((a, i) => (
                    <div key={i} style={{ display:'flex', alignItems:'center', gap:14, padding:'16px 20px', background:'var(--surface)', borderRadius:12, border:'1px solid var(--border)' }}>
                      <div style={{ width:36, height:36, borderRadius:10, background:'rgba(196,137,58,0.1)', display:'flex', alignItems:'center', justifyContent:'center', fontSize:18 }}>🏆</div>
                      <p style={{ fontSize:14.5, color:'var(--text)', fontWeight:500 }}>{a}</p>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {activeTab === 'stats' && (
              <div className="fade-in">
                <div style={{ display:'grid', gridTemplateColumns:'repeat(4, 1fr)', gap:16 }}>
                  {[
                    { label:'Years Active', value:doctor.yearsOfExperience, icon:'📅', color:'var(--teal)' },
                    { label:'Rating', value:`${doctor.rating}/5`, icon:'⭐', color:'#f59e0b' },
                    { label:'Patients Today', value:patientsToday, icon:'👥', color:'var(--blue)' },
                    { label:'Languages', value:(doctor.languages || []).length, icon:'🌐', color:'var(--purple)' },
                  ].map(({ label, value, icon, color }) => (
                    <div key={label} style={{ padding:'20px', background:'var(--surface)', borderRadius:14, border:'1px solid var(--border)', textAlign:'center' }}>
                      <div style={{ fontSize:28, marginBottom:8 }}>{icon}</div>
                      <div style={{ fontSize:28, fontWeight:700, color, fontFamily:'DM Serif Display,serif', marginBottom:4 }}>{value}</div>
                      <div style={{ fontSize:12, color:'var(--text-4)', fontWeight:600, textTransform:'uppercase', letterSpacing:'0.04em' }}>{label}</div>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
