import { useState, useEffect, useCallback, useRef } from 'react';
import { useRouter } from 'next/router';
import dynamic from 'next/dynamic';
import Link from 'next/link';
import Navbar from '../../components/shared/Navbar';
import KanbanColumn from '../../components/admin/KanbanColumn';
import { getDepartmentQueries, updateQueryStatus } from '../../lib/api';
import { io } from 'socket.io-client';

// DragDropContext must be SSR-disabled
const DragDropContext = dynamic(
  () => import('@hello-pangea/dnd').then(m => m.DragDropContext),
  { ssr: false }
);

const COLUMNS = ['Pending', 'Assigned', 'In Progress', 'Completed'];

const DEPT_ICONS = {
  'Cardiologist':'❤️','Neurologist':'🧠','Emergency Medical':'🚨',
  'Pediatrics':'👶','Orthopedic':'🦴','Maternity':'🤱','Radiology':'🔬','General':'🏥',
};
const DEPT_COLORS = {
  'Cardiologist':'#c0392b','Neurologist':'#8e44ad','Emergency Medical':'#e74c3c',
  'Pediatrics':'#0d7c6e','Orthopedic':'#c47c1a','Maternity':'#e84393',
  'Radiology':'#0891b2','General':'#8c7355',
};

const EMPTY_COLS = () => ({ Pending:[], Assigned:[], 'In Progress':[], Completed:[] });

/* ── Toast component ──────────────────────────────────────────────────────── */
function Toast({ msg, type }) {
  return (
    <div className="fade-in" style={{
      position:'fixed', top:20, right:20, zIndex:100,
      padding:'12px 20px', borderRadius:14, fontSize:13.5, fontWeight:600,
      color:'#fff', backdropFilter:'blur(12px)',
      background: type==='error' ? 'rgba(192,57,43,0.95)' : 'rgba(13,124,110,0.95)',
      boxShadow:'0 8px 30px rgba(0,0,0,0.18)',
      display:'flex', alignItems:'center', gap:8,
    }}>
      {type==='error' ? '❌' : '✅'} {msg}
    </div>
  );
}

/* ── Assign confirmation modal ───────────────────────────────────────────── */
function AssignModal({ query, dept, onConfirm, onCancel }) {
  const color = DEPT_COLORS[dept] || '#0d7c6e';
  const icon  = DEPT_ICONS[dept]  || '🏥';
  return (
    <div className="fade-in" style={{
      position:'fixed', inset:0, zIndex:60,
      display:'flex', alignItems:'center', justifyContent:'center',
      background:'rgba(28,18,8,0.55)', backdropFilter:'blur(5px)',
    }} onClick={onCancel}>
      <div className="card fade-up" style={{ padding:'2rem 2.5rem', maxWidth:460, width:'90%', margin:'1rem' }} onClick={e=>e.stopPropagation()}>
        <h2 style={{ fontFamily:"'DM Serif Display',serif", fontSize:24, fontWeight:600, color:'var(--text)', marginBottom:6 }}>
          Assign Query
        </h2>
        <p style={{ fontSize:13.5, color:'var(--muted)', marginBottom:24 }}>
          Confirm assigning this query to <strong>{dept}</strong>?
        </p>

        <div style={{ background:'var(--inp-bg)', border:'1px solid var(--border)', borderRadius:14, padding:'16px 18px', marginBottom:24 }}>
          <div style={{ fontFamily:"'DM Mono',monospace", fontSize:11, color:'var(--subtle)', marginBottom:4 }}>{query.trackingId}</div>
          <div style={{ fontSize:14, fontWeight:700, color:'var(--text)', marginBottom:4 }}>{query.name}</div>
          <p style={{ fontSize:12.5, color:'var(--text-sub)', lineHeight:1.6, display:'-webkit-box', WebkitLineClamp:2, WebkitBoxOrient:'vertical', overflow:'hidden' }}>
            {query.queryText}
          </p>
        </div>

        <div style={{ display:'flex', gap:12 }}>
          <button onClick={onConfirm} className="btn-primary" style={{ flex:1, padding:'13px', fontSize:14 }}>
            {icon} Assign to {dept}
          </button>
          <button onClick={onCancel} className="btn-ghost" style={{ flex:1, padding:'13px', fontSize:14 }}>
            Cancel
          </button>
        </div>
      </div>
    </div>
  );
}

/* ── Skeleton loader ──────────────────────────────────────────────────────── */
function BoardSkeleton() {
  return (
    <div style={{ display:'flex', gap:16, overflowX:'auto', paddingBottom:8 }}>
      {COLUMNS.map(col => (
        <div key={col} style={{ minWidth:270, flex:1, borderRadius:18, overflow:'hidden', border:'1.5px solid var(--border)' }}>
          <div className="shimmer" style={{ height:52 }} />
          <div style={{ padding:12, display:'flex', flexDirection:'column', gap:12 }}>
            {[1,2,3].map(i => <div key={i} className="shimmer" style={{ height:140, borderRadius:16 }} />)}
          </div>
        </div>
      ))}
    </div>
  );
}

/* ── Main page ────────────────────────────────────────────────────────────── */
export default function DeptKanbanPage() {
  const router = useRouter();
  const { dept } = router.query;

  const [columns,  setColumns]  = useState(EMPTY_COLS());
  const [loading,  setLoading]  = useState(true);
  const [toast,    setToast]    = useState(null);
  const [modal,    setModal]    = useState(null);
  const [authed,   setAuthed]   = useState(false);
  const socketRef = useRef(null);

  // ── Auth guard ────────────────────────────────────────────────────────
  useEffect(() => {
    if (typeof window !== 'undefined') {
      if (sessionStorage.getItem('mc_admin_auth') !== 'true') {
        router.replace('/admin/login');
      } else {
        setAuthed(true);
      }
    }
  }, []);

  const showToast = (msg, type='success') => {
    setToast({ msg, type });
    setTimeout(() => setToast(null), 3500);
  };

  /* ── Fetch & distribute ────────────────────────────────────────────────── */
  const fetchQueries = useCallback(async () => {
    if (!dept) return;
    setLoading(true);
    try {
      const queries = await getDepartmentQueries(dept);
      const cols = EMPTY_COLS();
      queries.forEach(q => { if (cols[q.status]) cols[q.status].push(q); });
      setColumns(cols);
    } catch {
      showToast('Failed to load queries', 'error');
    } finally { setLoading(false); }
  }, [dept]);

  useEffect(() => { if (authed) fetchQueries(); }, [fetchQueries, authed]);

  /* ── Socket.io live updates ────────────────────────────────────────────── */
  useEffect(() => {
    if (!dept) return;
    const socket = io(process.env.NEXT_PUBLIC_SOCKET_URL || 'http://localhost:5000');
    socketRef.current = socket;

    socket.on('kanban_update', ({ trackingId, status, query }) => {
      if (query?.suggestedDepartment === dept || query?.assignedDepartment === dept) {
        setColumns(prev => {
          const next = EMPTY_COLS();
          COLUMNS.forEach(col => { next[col] = (prev[col]||[]).filter(q => q.trackingId !== trackingId); });
          if (next[status]) next[status] = [query, ...next[status]];
          return next;
        });
      }
    });

    return () => socket.disconnect();
  }, [dept]);

  /* ── Drag & drop ───────────────────────────────────────────────────────── */
  const onDragEnd = async ({ destination, source, draggableId }) => {
    if (!destination) return;
    const src = source.droppableId, dst = destination.droppableId;
    if (src === dst && source.index === destination.index) return;

    // Optimistic update
    setColumns(prev => {
      const next = { ...prev, [src]:[...prev[src]], [dst]:[...prev[dst]] };
      const card = next[src].splice(source.index, 1)[0];
      next[dst].splice(destination.index, 0, { ...card, status:dst });
      return next;
    });

    try {
      await updateQueryStatus({ trackingId:draggableId, status:dst, department:dept, note:`Moved to ${dst} by admin.` });
      showToast(`Moved to "${dst}"`);
    } catch {
      showToast('Failed to update status', 'error');
      fetchQueries();
    }
  };

  /* ── Assign ────────────────────────────────────────────────────────────── */
  const confirmAssign = async () => {
    if (!modal) return;
    try {
      await updateQueryStatus({ trackingId:modal.trackingId, status:'Assigned', department:dept, note:`Assigned to ${dept} by admin.` });
      setColumns(prev => {
        const next = { ...prev };
        next['Pending']  = next['Pending'].filter(q => q.trackingId !== modal.trackingId);
        next['Assigned'] = [{ ...modal, status:'Assigned', assignedDepartment:dept }, ...next['Assigned']];
        return next;
      });
      showToast(`Assigned to ${dept}`);
    } catch {
      showToast('Assignment failed', 'error');
    } finally { setModal(null); }
  };

  if (!authed) return null;

  const deptIcon  = DEPT_ICONS[dept]  || '🏥';
  const deptColor = DEPT_COLORS[dept] || '#0d7c6e';
  const total = COLUMNS.reduce((a,c) => a+(columns[c]?.length||0), 0);

  return (
    <div style={{ minHeight:'100vh', background:'var(--bg-grad)' }}>
      <Navbar />

      {toast && <Toast {...toast} />}
      {modal && <AssignModal query={modal} dept={dept} onConfirm={confirmAssign} onCancel={() => setModal(null)} />}

      <div style={{ padding:'40px 1.5rem 60px' }}>
        {/* Breadcrumb */}
        <div style={{ maxWidth:1400, margin:'0 auto', marginBottom:28 }}>
          <div style={{ display:'flex', alignItems:'center', gap:6, fontSize:12.5, color:'var(--subtle)', marginBottom:20 }}>
            <Link href="/admin" style={{ color:'var(--muted)', textDecoration:'none' }}>Admin</Link>
            <span>/</span>
            <span style={{ color:deptColor, fontWeight:600 }}>{dept}</span>
          </div>

          <div style={{ display:'flex', alignItems:'center', justifyContent:'space-between', flexWrap:'wrap', gap:14 }}>
            <div style={{ display:'flex', alignItems:'center', gap:16 }}>
              <div style={{
                width:58, height:58, borderRadius:18, fontSize:26, flexShrink:0,
                background:`${deptColor}12`, border:`2px solid ${deptColor}28`,
                display:'flex', alignItems:'center', justifyContent:'center',
              }}>
                {deptIcon}
              </div>
              <div>
                <h1 style={{ fontFamily:"'DM Serif Display',serif", fontSize:'clamp(1.5rem,3vw,2.2rem)', fontWeight:600, color:'var(--text)', lineHeight:1.2 }}>
                  {dept}
                </h1>
                <p style={{ fontSize:13, color:'var(--muted)', marginTop:3 }}>
                  {total} queries · Drag cards between columns to update status
                </p>
              </div>
            </div>
            <button onClick={fetchQueries} className="btn-ghost" style={{ padding:'10px 20px', fontSize:13 }}>
              ↺ Refresh
            </button>
          </div>
        </div>

        {/* Board */}
        <div style={{ maxWidth:1400, margin:'0 auto' }}>
          {loading ? <BoardSkeleton /> : (
            <DragDropContext onDragEnd={onDragEnd}>
              <div style={{ display:'flex', gap:14, overflowX:'auto', paddingBottom:12, alignItems:'flex-start' }}>
                {COLUMNS.map(col => (
                  <KanbanColumn
                    key={col}
                    status={col}
                    queries={columns[col] || []}
                    onAssign={col==='Pending' ? setModal : null}
                  />
                ))}
              </div>
            </DragDropContext>
          )}
        </div>
      </div>
    </div>
  );
}
