import { useEffect, useRef, useState } from 'react';
import type { PointerEvent as ReactPointerEvent } from 'react';
import { runtime } from '../../game/state';
type Stick = { x: number; y: number; dx: number; dy: number };
export default function TouchControls({ disabled, label }: { disabled: boolean; label: string }) {
  const movement = useRef<{ id: number; x: number; y: number } | null>(null), camera = useRef<{ id: number; x: number; y: number } | null>(null);
  const [stick, setStick] = useState<Stick | null>(null);
  useEffect(() => {
    const reset = () => { movement.current = null; camera.current = null; runtime.move.x = 0; runtime.move.y = 0; setStick(null); };
    window.addEventListener('blur', reset); document.addEventListener('visibilitychange', reset);
    return () => { reset(); window.removeEventListener('blur', reset); document.removeEventListener('visibilitychange', reset); };
  }, []);
  function down(e: ReactPointerEvent<HTMLDivElement>) {
    e.preventDefault(); const bounds = e.currentTarget.getBoundingClientRect();
    if (e.clientY - bounds.top > bounds.height * .62 && !movement.current) {
      movement.current = { id: e.pointerId, x: e.clientX, y: e.clientY }; setStick({ x: e.clientX, y: e.clientY, dx: 0, dy: 0 });
    } else if (!camera.current) camera.current = { id: e.pointerId, x: e.clientX, y: e.clientY };
    e.currentTarget.setPointerCapture(e.pointerId);
  }
  function move(e: ReactPointerEvent<HTMLDivElement>) {
    const origin = movement.current;
    if (origin?.id === e.pointerId) {
      let dx = e.clientX - origin.x, dy = e.clientY - origin.y; const length = Math.hypot(dx, dy), radius = 46;
      if (length > radius) { dx *= radius / length; dy *= radius / length; }
      runtime.move.x = dx / radius; runtime.move.y = -dy / radius; setStick({ x: origin.x, y: origin.y, dx, dy });
    }
    const look = camera.current;
    if (look?.id === e.pointerId) { runtime.look.x += (e.clientX - look.x) * .006; runtime.look.y += (e.clientY - look.y) * .004; look.x = e.clientX; look.y = e.clientY; }
  }
  function up(e: ReactPointerEvent<HTMLDivElement>) {
    if (movement.current?.id === e.pointerId) { movement.current = null; runtime.move.x = 0; runtime.move.y = 0; setStick(null); }
    if (camera.current?.id === e.pointerId) camera.current = null;
  }
  if (disabled) return null;
  return <div className="touch-surface" aria-label={label} onPointerDown={down} onPointerMove={move} onPointerUp={up} onPointerCancel={up} onLostPointerCapture={up}
    onWheel={e => { runtime.zoom = Math.max(2.2, Math.min(4.1, runtime.zoom + e.deltaY * .002)); }}>
    {stick && <div className="joystick" style={{ left: stick.x, top: stick.y }}><span style={{ transform: `translate(${stick.dx}px, ${stick.dy}px)` }} /></div>}
  </div>;
}
