import { Draggable } from '@hello-pangea/dnd';

const BLOOD_COLORS = {
  'A+':'#c0392b','A-':'#e74c3c','B+':'#8e44ad','B-':'#9b59b6',
  'O+':'#0d7c6e','O-':'#1ab8a4','AB+':'#c47c1a','AB-':'#e09530',
};
const DEPT_ICONS = {
  'Cardiologist':'❤️','Neurologist':'🧠','Emergency Medical':'🚨',
  'Pediatrics':'👶','Orthopedic':'🦴','Maternity':'🤱','Radiology':'🔬','General':'🏥',
};
const STATUS_DOT = {
  'Pending':    '#c47c1a',
  'Assigned':   '#0891b2',
  'In Progress':'#0d7c6e',
  'Completed':  '#059669',
};

export default function KanbanCard({ query, index, onAssign }) {
  const isPending   = query.status === 'Pending';
  const isCompleted = query.status === 'Completed';
  const bc = BLOOD_COLORS[query.bloodGroup] || '#8c7355';
  const dot = STATUS_DOT[query.status] || '#8c7355';

  const accentLine = isCompleted
    ? 'linear-gradient(90deg,#059669,#10b981)'
    : isPending
      ? 'linear-gradient(90deg,#c47c1a,#f0a832)'
      : 'linear-gradient(90deg,#0d7c6e,#1ab8a4)';

  return (
    <Draggable draggableId={query.trackingId} index={index}>
      {(provided, snapshot) => (
        <div
          ref={provided.innerRef}
          {...provided.draggableProps}
          {...provided.dragHandleProps}
          style={{
            background: snapshot.isDragging ? '#fffcf7' : 'var(--surface)',
            border: snapshot.isDragging ? '1.5px solid rgba(13,124,110,0.35)' : '1px solid var(--border)',
            borderRadius: 18,
            marginBottom: 12,
            boxShadow: snapshot.isDragging
              ? '0 18px 52px rgba(13,124,110,0.2), 0 6px 20px rgba(0,0,0,0.10)'
              : 'var(--shadow-card)',
            transform: snapshot.isDragging ? 'rotate(1.8deg) scale(1.01)' : 'none',
            cursor: 'grab',
            transition: snapshot.isDragging ? 'none' : 'box-shadow .2s ease',
            overflow: 'hidden',
            ...provided.draggableProps.style,
          }}
        >
          {/* Top colour accent */}
          <div style={{ height:4, background:accentLine }} />

          <div style={{ padding:'14px 16px' }}>
            {/* Row 1: tracking ID + blood group */}
            <div style={{ display:'flex', alignItems:'center', justifyContent:'space-between', marginBottom:8 }}>
              <span style={{ fontFamily:"'DM Mono',monospace", fontSize:10.5, color:'var(--subtle)', letterSpacing:'0.04em' }}>
                {query.trackingId}
              </span>
              <span style={{
                fontSize:11, fontWeight:700, padding:'2px 9px', borderRadius:20,
                background:`${bc}18`, color:bc,
              }}>
                {query.bloodGroup}
              </span>
            </div>

            {/* Row 2: name */}
            <div style={{ fontSize:14, fontWeight:700, color:'var(--text)', marginBottom:4, lineHeight:1.3 }}>
              {query.name}
            </div>

            {/* Row 3: age + phone */}
            <div style={{ display:'flex', alignItems:'center', gap:10, marginBottom:10 }}>
              <span style={{ fontSize:11.5, color:'var(--muted)' }}>Age <b style={{ color:'var(--text)' }}>{query.age}</b></span>
              <span style={{ width:3, height:3, borderRadius:'50%', background:'rgba(180,140,90,0.3)', display:'inline-block' }} />
              <span style={{ fontSize:11, color:'var(--subtle)' }}>{query.phoneNumber}</span>
            </div>

            {/* Query preview */}
            <p style={{
              fontSize:12, color:'var(--text-sub)', lineHeight:1.6, marginBottom:12,
              display:'-webkit-box', WebkitLineClamp:2, WebkitBoxOrient:'vertical', overflow:'hidden',
            }}>
              {query.query}
            </p>

            {/* Dept tag + report badge */}
            <div style={{ display:'flex', alignItems:'center', gap:6, marginBottom:12, flexWrap:'wrap' }}>
              <span style={{ fontSize:13 }}>{DEPT_ICONS[query.suggestedDepartment]||'🏥'}</span>
              <span style={{ fontSize:11, fontWeight:600, padding:'2px 9px', borderRadius:20, background:'rgba(13,124,110,0.08)', color:'var(--teal)' }}>
                {query.suggestedDepartment}
              </span>
              {query.report && (
                <span style={{ fontSize:11, padding:'2px 9px', borderRadius:20, background:'rgba(8,145,178,0.08)', color:'#0891b2', marginLeft:'auto' }}>
                  📎 Report
                </span>
              )}
            </div>

            {/* Bottom row: status dot + assign btn */}
            <div style={{ display:'flex', alignItems:'center', justifyContent:'space-between' }}>
              <div style={{ display:'flex', alignItems:'center', gap:6 }}>
                <span style={{ width:7, height:7, borderRadius:'50%', background:dot, display:'inline-block' }} />
                <span style={{ fontSize:11.5, fontWeight:600, color:dot }}>{query.status}</span>
              </div>

              <div style={{ display:'flex', alignItems:'center', gap:8 }}>
                {/* Date */}
                <span style={{ fontSize:10.5, color:'var(--subtle)', fontFamily:"'DM Mono',monospace" }}>
                  {new Date(query.createdAt).toLocaleDateString()}
                </span>

                {/* Assign button */}
                {isPending && onAssign && (
                  <button
                    onClick={e => { e.stopPropagation(); onAssign(query); }}
                    className="btn-primary"
                    style={{ padding:'5px 12px', fontSize:11.5 }}
                  >
                    Assign
                  </button>
                )}
              </div>
            </div>
          </div>
        </div>
      )}
    </Draggable>
  );
}
