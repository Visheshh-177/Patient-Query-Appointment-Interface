import { Droppable } from '@hello-pangea/dnd';
import KanbanCard from './KanbanCard';

const COL_CFG = {
  'Pending':    { icon:'⏳', color:'#c47c1a', bg:'rgba(196,124,26,0.05)', hd:'rgba(196,124,26,0.09)', border:'rgba(196,124,26,0.22)' },
  'Assigned':   { icon:'📋', color:'#0891b2', bg:'rgba(8,145,178,0.05)',  hd:'rgba(8,145,178,0.09)',  border:'rgba(8,145,178,0.22)' },
  'In Progress':{ icon:'⚡', color:'#0d7c6e', bg:'rgba(13,124,110,0.05)', hd:'rgba(13,124,110,0.09)', border:'rgba(13,124,110,0.22)' },
  'Completed':  { icon:'✅', color:'#059669', bg:'rgba(5,150,105,0.05)',  hd:'rgba(5,150,105,0.09)',  border:'rgba(5,150,105,0.22)' },
};

export default function KanbanColumn({ status, queries, onAssign }) {
  const cfg = COL_CFG[status] || COL_CFG['Pending'];

  return (
    <div style={{
      flex:1, minWidth:260, borderRadius:18, overflow:'hidden',
      border:`1.5px solid ${cfg.border}`,
      display:'flex', flexDirection:'column',
    }}>
      {/* Header */}
      <div style={{
        background:cfg.hd, padding:'14px 16px',
        display:'flex', alignItems:'center', justifyContent:'space-between',
        borderBottom:`1.5px solid ${cfg.border}`,
      }}>
        <div style={{ display:'flex', alignItems:'center', gap:8 }}>
          <span>{cfg.icon}</span>
          <span style={{ fontSize:13, fontWeight:700, color:cfg.color }}>{status}</span>
        </div>
        <div style={{
          minWidth:24, height:24, borderRadius:12, padding:'0 8px',
          display:'flex', alignItems:'center', justifyContent:'center',
          background:`${cfg.color}20`, color:cfg.color, fontSize:12, fontWeight:700,
        }}>
          {queries.length}
        </div>
      </div>

      {/* Drop zone */}
      <Droppable droppableId={status}>
        {(provided, snapshot) => (
          <div
            ref={provided.innerRef}
            {...provided.droppableProps}
            style={{
              flex:1, padding:'12px 10px', overflowY:'auto', minHeight:220,
              background: snapshot.isDraggingOver ? `${cfg.color}08` : cfg.bg,
              outline: snapshot.isDraggingOver ? `2px dashed ${cfg.color}40` : '2px dashed transparent',
              outlineOffset:-3,
              transition:'background .2s ease',
            }}
          >
            {queries.length === 0 && !snapshot.isDraggingOver && (
              <div style={{ padding:'40px 16px', textAlign:'center' }}>
                <div style={{ fontSize:26, marginBottom:8, opacity:.35 }}>{cfg.icon}</div>
                <div style={{ fontSize:12, color:'var(--subtle)' }}>No queries</div>
                <div style={{ fontSize:11, color:'var(--subtle)', marginTop:3, opacity:.7 }}>Drag cards here</div>
              </div>
            )}
            {queries.map((q, i) => (
              <KanbanCard key={q.trackingId} query={q} index={i} onAssign={onAssign} />
            ))}
            {provided.placeholder}
          </div>
        )}
      </Droppable>
    </div>
  );
}
