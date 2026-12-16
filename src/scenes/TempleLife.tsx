import { useRef, useState } from 'react';
import { useFrame } from '@react-three/fiber';
import { Group } from 'three';
import { runtime, seats, useGame } from '../game/state';
import Character from '../player/Character';

function Visitor({ index }: { index: number }) {
  const root = useRef<Group>(null), phase = useRef('waiting'), timer = useRef(index * 18 + 8);
  const [seated, setSeated] = useState(false); const { started, panel } = useGame();
  // Seat 4 is always reserved for the player. Others are assigned uniquely.
  const seat = seats[[1, 2, 3][index]];
  useFrame((_, delta) => {
    if (!root.current || !started || panel !== 'none') return;
    const dt = Math.min(delta, .1); timer.current -= dt;
    if (phase.current === 'waiting') {
      root.current.visible = false;
      if (timer.current <= 0) { root.current.visible = true; root.current.position.set(index % 2 ? -.8 : .8, .4, 6.7); phase.current = 'enter'; }
      return;
    }
    if (phase.current === 'sit') {
      if (timer.current <= 0) { phase.current = 'exit'; root.current.position.y = .4; setSeated(false); }
      return;
    }
    const p = root.current.position;
    // Follow a side lane first, then turn into the assigned seat.
    const targetX = phase.current === 'enter' ? seat[0] : (p.z < 5.6 ? seat[0] : .8);
    const targetZ = phase.current === 'enter' ? (Math.abs(p.x - seat[0]) > .08 ? 5.6 : seat[2]) : 6.8;
    const dx = targetX - p.x, dz = targetZ - p.z, d = Math.hypot(dx, dz);
    if (d > .06) {
      const step = Math.min(d, dt * .65), nx = p.x + dx / d * step, nz = p.z + dz / d * step;
      if (Math.hypot(nx - runtime.position.x, nz - runtime.position.z) > .65) { p.x = nx; p.z = nz; }
      root.current.rotation.y = Math.atan2(-dx, -dz);
    } else if (phase.current === 'enter') { phase.current = 'sit'; timer.current = (index % 2 ? 45 : 30) * 60; root.current.position.y = .55; root.current.rotation.y = 0; setSeated(true); }
    else { phase.current = 'waiting'; timer.current = 40 + index * 23; root.current.visible = false; }
  });
  return <group ref={root} visible={false}><Character seated={seated} /></group>;
}
function Monk() {
  const root = useRef<Group>(null), arm = useRef<Group>(null);
  const [walking, setWalking] = useState(false); const wasWalking = useRef(false);
  useFrame(() => {
    if (!root.current || !arm.current) return;
    const t = runtime.monkJourney ? (Date.now() - runtime.monkJourney) / 1000 : -1;
    const active = t >= 0 && t < 24;
    if (active !== wasWalking.current) { wasWalking.current = active; setWalking(active); }
    const blend = !active ? 0 : t < 10 ? t / 10 : t < 14 ? 1 : Math.max(0, 1 - (t - 14) / 10);
    root.current.position.set(-2.45 - .55 * blend, .55 - .15 * blend, -.2 - 2.9 * blend);
    root.current.rotation.y = active && t >= 14 ? Math.PI : 0;
    // Peak of the strike is t=10, exactly when the hourly sound is scheduled.
    arm.current.rotation.x = active && t > 9 && t < 11 ? -Math.sin((t - 9) * Math.PI / 2) * 1.4 : 0;
  });
  return <group ref={root} position={[-2.45, .4, -.2]}><Character monk seated={!walking} /><group ref={arm} position={[.3, .85, 0]}><mesh position={[0, -.15, -.13]}><boxGeometry args={[.13, .4, .13]} /><meshStandardMaterial color="#a37a44" /></mesh></group></group>;
}
export default function TempleLife() { return <group><Monk />{[0, 1, 2].map(i => <Visitor key={i} index={i} />)}</group>; }
