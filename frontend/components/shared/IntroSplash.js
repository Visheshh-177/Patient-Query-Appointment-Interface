import { useState, useEffect } from 'react';

const BUBBLES = Array.from({ length: 20 }, (_, i) => {
  const s = (i * 6271 + 13) % 100;
  return { id:i, size:18+(s%48), left:(s*1.3+i*6.1)%100, delay:(i*0.16)%2.8, dur:2.0+(s%1.4), opacity:0.12+(s%18)*0.012 };
});

const PARTICLES = Array.from({ length: 12 }, (_, i) => {
  const s = (i * 3517 + 29) % 100;
  return { id:i, size:3+(s%5), left:(s*1.8+i*8.2)%100, delay:(i*0.3)%3, dur:3+(s%4) };
});

export default function IntroSplash({ onDone }) {
  const [phase, setPhase] = useState('enter');
  const [counter, setCounter] = useState(0);

  useEffect(() => {
    const t1 = setTimeout(() => setPhase('bar'),  400);
    const t2 = setTimeout(() => setPhase('exit'), 2700);
    const t3 = setTimeout(() => { setPhase('done'); onDone?.(); }, 3380);

    // Animate counter 0→100 over ~1.9s from t=500ms
    const cStart = Date.now() + 500;
    const cDur   = 1900;
    const tickC  = () => {
      const elapsed = Date.now() - cStart;
      if (elapsed < 0) { requestAnimationFrame(tickC); return; }
      const prog = Math.min(elapsed / cDur, 1);
      const ease = 1 - Math.pow(1 - prog, 2.2);
      setCounter(Math.round(ease * 100));
      if (prog < 1) requestAnimationFrame(tickC);
    };
    requestAnimationFrame(tickC);

    return () => { clearTimeout(t1); clearTimeout(t2); clearTimeout(t3); };
  }, []);

  if (phase === 'done') return null;

  return (
    <div style={{
      position:'fixed', inset:0, zIndex:9999,
      display:'flex', flexDirection:'column', alignItems:'center', justifyContent:'center',
      background:'linear-gradient(145deg, #083d35 0%, #0a5446 20%, #0d7c6e 50%, #1ab8a4 80%, #0fa896 100%)',
      backgroundSize:'200% 200%',
      animation: phase==='exit'
        ? 'splashExit .72s cubic-bezier(.4,0,.2,1) forwards'
        : 'splashGradAnim 5s ease infinite',
      overflow:'hidden',
    }}>
      <style>{`
        @keyframes splashExit {
          0%   { opacity:1; transform:scale(1);    filter:blur(0); }
          35%  { opacity:1; transform:scale(1.06); filter:blur(0); }
          100% { opacity:0; transform:scale(1.2);  filter:blur(18px); }
        }
        @keyframes splashLogoIn {
          0%   { opacity:0; transform:scale(0.25) rotate(-22deg); filter:blur(12px); }
          55%  { opacity:1; transform:scale(1.15) rotate(3deg);  filter:blur(0); }
          78%  { transform:scale(0.96) rotate(-1deg); }
          100% { opacity:1; transform:scale(1) rotate(0); }
        }
        @keyframes splashTextIn {
          from { opacity:0; transform:translateY(24px); letter-spacing:.22em; }
          to   { opacity:1; transform:translateY(0);    letter-spacing:.07em; }
        }
        @keyframes splashSubIn {
          from { opacity:0; transform:translateY(14px); }
          to   { opacity:.88; transform:translateY(0); }
        }
        @keyframes barFill {
          from { width:0%; }
          to   { width:100%; }
        }
        @keyframes barShine {
          0%   { left:-60px; }
          100% { left:110%; }
        }
        @keyframes bubbleSplash {
          0%   { transform:translateY(0) scale(1); opacity:0; }
          10%  { opacity:1; }
          100% { transform:translateY(-115vh) scale(.65); opacity:0; }
        }
        @keyframes ringPulse {
          0%   { transform:scale(0.88); opacity:.4; }
          100% { transform:scale(2.6);  opacity:0; }
        }
        @keyframes gridFade {
          0%,100% { opacity:.07; }
          50%     { opacity:.15; }
        }
        @keyframes waveRoll {
          0%   { transform:translateX(0); }
          100% { transform:translateX(-50%); }
        }
        @keyframes dotsIn {
          0%,80%,100% { opacity:.3; transform:translateY(0); }
          40%         { opacity:1;  transform:translateY(-6px); }
        }
        @keyframes splashGradAnim {
          0%   { background-position:0% 50%; }
          50%  { background-position:100% 50%; }
          100% { background-position:0% 50%; }
        }
        @keyframes iconRotate {
          0%,100% { transform:rotate(-3deg) scale(1); }
          50%     { transform:rotate(3deg) scale(1.05); }
        }
        @keyframes taglineFade {
          from { opacity:0; transform:translateY(10px) scaleX(0.85); letter-spacing:.3em; }
          to   { opacity:.82; transform:translateY(0) scaleX(1); letter-spacing:.16em; }
        }
        @keyframes counterPop {
          from { opacity:0; transform:scale(0.6); }
          to   { opacity:1; transform:scale(1); }
        }
      `}</style>

      {/* Animated grid */}
      <div style={{ position:'absolute', inset:0, pointerEvents:'none',
        backgroundImage:'linear-gradient(rgba(255,255,255,0.07) 1px,transparent 1px),linear-gradient(90deg,rgba(255,255,255,0.07) 1px,transparent 1px)',
        backgroundSize:'52px 52px', animation:'gridFade 4s ease infinite',
      }} />

      {/* Floating particles */}
      {PARTICLES.map(p => (
        <div key={p.id} style={{
          position:'absolute', bottom:'-20px', left:`${p.left}%`,
          width:p.size, height:p.size, borderRadius:'50%',
          background:`rgba(255,255,255,${0.25+p.opacity})`,
          animation:`bubbleSplash ${p.dur}s ${p.delay}s infinite ease-in`,
        }} />
      ))}

      {/* Rising bubbles */}
      {BUBBLES.map(b => (
        <div key={b.id} style={{
          position:'absolute', bottom:'-60px', left:`${b.left}%`,
          width:b.size, height:b.size, borderRadius:'50%',
          background:`radial-gradient(circle at 30% 30%, rgba(255,255,255,${b.opacity*2.8}), rgba(255,255,255,${b.opacity}), transparent 72%)`,
          border:`1px solid rgba(255,255,255,${b.opacity*3.2})`,
          animation:`bubbleSplash ${b.dur}s ${b.delay}s infinite ease-in`,
          backdropFilter:'blur(1px)',
          boxShadow:`inset 0 0 ${b.size*.4}px rgba(255,255,255,0.28)`,
        }} />
      ))}

      {/* Pulsing rings behind logo */}
      {[1,2,3,4].map(i => (
        <div key={i} style={{
          position:'absolute', width:130, height:130, borderRadius:'50%',
          border:`${i<3?'1.5px':'1px'} solid rgba(255,255,255,${0.35-i*0.05})`,
          animation:`ringPulse ${1.8+i*.55}s ${i*.38}s ease-out infinite`,
        }} />
      ))}

      {/* Main content */}
      <div style={{ position:'relative', zIndex:2, display:'flex', flexDirection:'column', alignItems:'center', gap:0, opacity:0, animation:'splashLogoIn .78s .05s cubic-bezier(.34,1.56,.64,1) forwards' }}>

        {/* Icon box */}
        <div style={{
          width:96, height:96, borderRadius:30,
          background:'rgba(255,255,255,0.16)',
          backdropFilter:'blur(16px)',
          border:'2px solid rgba(255,255,255,0.38)',
          boxShadow:'0 20px 60px rgba(0,0,0,0.22), inset 0 1px 0 rgba(255,255,255,0.5), 0 0 0 12px rgba(255,255,255,0.06)',
          display:'flex', alignItems:'center', justifyContent:'center',
          marginBottom:28, animation:'iconRotate 3s ease-in-out infinite 1s',
        }}>
          <span style={{
            fontFamily:"'DM Serif Display',serif",
            fontSize:48, fontWeight:700, color:'#fff',
            textShadow:'0 3px 16px rgba(0,0,0,0.22)',
          }}>M</span>
        </div>

        {/* Brand */}
        <div style={{ opacity:0, animation:'splashTextIn .52s .48s cubic-bezier(.22,1,.36,1) forwards' }}>
          <div style={{
            fontFamily:"'DM Serif Display',serif",
            fontSize:'clamp(2.2rem,6.5vw,3.2rem)', fontWeight:600,
            color:'#fff', letterSpacing:'.07em', textAlign:'center',
            textShadow:'0 2px 24px rgba(0,0,0,0.18)',
          }}>
            Medicore
          </div>
        </div>

        {/* Tagline */}
        <div style={{ opacity:0, animation:'taglineFade .48s .82s ease forwards' }}>
          <div style={{
            fontSize:11, fontWeight:700, letterSpacing:'.16em',
            textTransform:'uppercase', color:'rgba(255,255,255,0.78)',
            textAlign:'center', marginTop:7,
          }}>
            Hospital Workflow System
          </div>
        </div>

        {/* Progress bar */}
        <div style={{ marginTop:38, width:220, opacity: phase==='bar'||phase==='exit'?1:0, transition:'opacity .35s ease' }}>
          {/* Track */}
          <div style={{ width:'100%', height:3.5, borderRadius:10, background:'rgba(255,255,255,0.18)', overflow:'hidden', position:'relative' }}>
            <div style={{
              height:'100%', borderRadius:10,
              background:'linear-gradient(90deg, rgba(255,255,255,0.65), #fff, rgba(255,255,255,0.9))',
              animation: phase==='bar' ? 'barFill 1.95s cubic-bezier(.4,0,.2,1) forwards' : 'none',
              width:'0%', position:'relative', overflow:'hidden',
            }}>
              {/* Shine */}
              <div style={{ position:'absolute', top:0, width:60, height:'100%', background:'linear-gradient(90deg,transparent,rgba(255,255,255,0.8),transparent)', animation:'barShine 1.2s ease-in-out infinite' }} />
            </div>
          </div>

          {/* Counter & dots */}
          <div style={{ display:'flex', alignItems:'center', justifyContent:'space-between', marginTop:11 }}>
            <div style={{ display:'flex', gap:6 }}>
              {[0,1,2].map(i => (
                <div key={i} style={{
                  width:5, height:5, borderRadius:'50%',
                  background:'rgba(255,255,255,0.72)',
                  animation:`dotsIn 1.1s ${i*.16}s ease infinite`,
                }} />
              ))}
            </div>
            <div style={{
              fontSize:12, fontWeight:700, color:'rgba(255,255,255,0.75)',
              fontFamily:"'DM Mono',monospace",
              opacity:0, animation: phase==='bar' ? 'counterPop .4s .5s ease forwards' : 'none',
            }}>
              {counter}%
            </div>
          </div>
        </div>
      </div>

      {/* Bottom wave */}
      <div style={{ position:'absolute', bottom:0, left:0, right:0, height:90, overflow:'hidden', pointerEvents:'none' }}>
        <svg viewBox="0 0 1440 90" preserveAspectRatio="none" style={{ width:'200%', height:'100%', animation:'waveRoll 7s linear infinite' }}>
          <path d="M0,45 C180,12 360,72 540,45 C720,18 900,68 1080,45 C1260,22 1380,58 1440,45 L1440,90 L0,90 Z" fill="rgba(255,255,255,0.13)" />
          <path d="M0,62 C150,30 330,80 540,56 C720,32 930,76 1080,56 C1230,34 1370,66 1440,56 L1440,90 L0,90 Z" fill="rgba(255,255,255,0.08)" />
          <path d="M0,75 C200,55 440,85 720,72 C960,60 1200,82 1440,72 L1440,90 L0,90 Z" fill="rgba(255,255,255,0.05)" />
        </svg>
      </div>
    </div>
  );
}
