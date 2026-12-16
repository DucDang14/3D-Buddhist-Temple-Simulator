import { useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import { Group } from 'three';
import { runtime, useGame } from '../game/state';

type TempleBellProps = { position: [number, number, number] };
export default function TempleBell({ position }: TempleBellProps) {
  const bell = useRef<Group>(null);
  const { prefs } = useGame();
  useFrame(() => {
    if (!bell.current) return;
    const age = (Date.now() - runtime.bellAt) / 1000;
    bell.current.rotation.z = !prefs.reducedMotion && age >= 0 && age < 6 ? Math.sin(age * 6) * .012 * Math.exp(-age) : 0;
  });
  return <group position={position}>
    {/* Original wooden support frame; this object is informational, not clickable. */}
    {[-.7, .7].map(x => <mesh key={x} position={[x, 1.2, 0]} castShadow><boxGeometry args={[.16, 2.4, .25]} /><meshStandardMaterial color="#35251e" /></mesh>)}
    <mesh position={[0, 2.4, 0]}><boxGeometry args={[1.8, .18, .3]} /><meshStandardMaterial color="#35251e" /></mesh>
    <mesh position={[0, 2.13, 0]}><cylinderGeometry args={[.04, .04, .36, 12]} /><meshStandardMaterial color="#747a72" metalness={.6} /></mesh>
    {/* Tiny vibration around the suspension point accompanies the hourly sound. */}
    <group ref={bell} position={[0, 1.95, 0]}>
      <mesh position={[0, -.45, 0]} castShadow><cylinderGeometry args={[.3, .45, .9, 24]} /><meshStandardMaterial color="#747a72" metalness={.6} roughness={.5} /></mesh>
      <mesh position={[0, -.9, 0]}><cylinderGeometry args={[.48, .48, .1, 24]} /><meshStandardMaterial color="#747a72" metalness={.6} roughness={.5} /></mesh>
    </group>
  </group>;
}
