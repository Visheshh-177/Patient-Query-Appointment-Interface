import '../styles/globals.css';
import { useEffect, useRef } from 'react';
import { AuthProvider } from '../context/AuthContext';

function CustomCursor() {
  const dotRef  = useRef(null);
  const ringRef = useRef(null);
  const pos  = useRef({ x: -100, y: -100 });
  const ring = useRef({ x: -100, y: -100 });
  const raf  = useRef(null);

  useEffect(() => {
    const dot    = dotRef.current;
    const ringEl = ringRef.current;
    if (!dot || !ringEl) return;
    const onMove = (e) => {
      pos.current = { x: e.clientX, y: e.clientY };
      dot.style.transform = `translate(${e.clientX}px,${e.clientY}px) translate(-50%,-50%)`;
    };
    const animate = () => {
      ring.current.x += (pos.current.x - ring.current.x) * 0.14;
      ring.current.y += (pos.current.y - ring.current.y) * 0.14;
      ringEl.style.transform = `translate(${ring.current.x}px,${ring.current.y}px) translate(-50%,-50%)`;
      raf.current = requestAnimationFrame(animate);
    };
    window.addEventListener('mousemove', onMove);
    raf.current = requestAnimationFrame(animate);
    return () => { window.removeEventListener('mousemove', onMove); cancelAnimationFrame(raf.current); };
  }, []);

  return (
    <>
      <div ref={dotRef} style={{ position:'fixed',top:0,left:0,pointerEvents:'none',zIndex:99999,width:8,height:8,background:'#2d7a6e',borderRadius:'50%',mixBlendMode:'multiply' }} />
      <div ref={ringRef} style={{ position:'fixed',top:0,left:0,pointerEvents:'none',zIndex:99998,width:32,height:32,border:'1.5px solid rgba(45,122,110,0.45)',borderRadius:'50%' }} />
    </>
  );
}

export default function App({ Component, pageProps }) {
  return (
    <AuthProvider>
      <CustomCursor />
      <Component {...pageProps} />
    </AuthProvider>
  );
}
