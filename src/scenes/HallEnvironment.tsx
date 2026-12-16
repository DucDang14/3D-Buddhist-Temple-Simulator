import { useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import { CanvasTexture, Group, SRGBColorSpace, RepeatWrapping } from 'three';
import { seats, useGame } from '../game/state';

function WoodFloor() {
  const texture = useMemo(() => {
    const canvas = document.createElement('canvas'); canvas.width = 512; canvas.height = 512;
    const c = canvas.getContext('2d')!;
    for (let row = 0; row < 8; row++) {
      c.fillStyle = ['#846044', '#79563d', '#8b674a', '#785840'][row % 4]; c.fillRect(0, row * 64, 512, 64);
      c.strokeStyle = '#4e3828'; c.lineWidth = 2; c.strokeRect(0, row * 64, 512, 64);
      for (let j = 0; j < 10; j++) {
        c.strokeStyle = j % 2 ? '#ffffff08' : '#0000000c'; c.lineWidth = 1;
        c.beginPath(); c.moveTo(0, row * 64 + j * 6); c.bezierCurveTo(140, row * 64 + j * 6 + 5, 280, row * 64 + j * 6 - 4, 512, row * 64 + j * 6); c.stroke();
      }
      c.strokeStyle = '#4e3828'; c.beginPath(); c.moveTo(row % 2 ? 170 : 350, row * 64); c.lineTo(row % 2 ? 170 : 350, row * 64 + 64); c.stroke();
    }
    const t = new CanvasTexture(canvas); t.colorSpace = SRGBColorSpace; t.wrapS = t.wrapT = RepeatWrapping; t.repeat.set(3, 4); return t;
  }, []);
  return <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, .405, 0]} receiveShadow><planeGeometry args={[10, 14]} /><meshStandardMaterial map={texture} roughness={.87} /></mesh>;
}
function LotusVase({ x }: { x: number }) {
  return <group position={[x, 1.4, -5.4]}>
    <mesh position={[0, .2, 0]} scale={[.75, 1, .75]} castShadow><sphereGeometry args={[.23, 20, 16]} /><meshStandardMaterial color="#ded3b8" roughness={.4} /></mesh>
    <mesh position={[0, .43, 0]}><cylinderGeometry args={[.065, .1, .18, 16]} /><meshStandardMaterial color="#ded3b8" /></mesh>
    {[-1, 0, 1].map(i => <group key={i} position={[i * .14, 0, 0]}>
      <mesh position={[0, .66, 0]}><cylinderGeometry args={[.008, .008, .5 + (i === 0 ? .2 : 0), 6]} /><meshStandardMaterial color="#74845c" /></mesh>
      <mesh position={[0, i === 0 ? 1 : .9, 0]} scale={[.8, 1.3, .8]}><sphereGeometry args={[.12, 12, 12]} /><meshStandardMaterial color="#d8a0a2" /></mesh>
      <mesh position={[.08, .7, 0]} scale={[1.6, .15, .7]} rotation={[0, 0, .4]}><sphereGeometry args={[.12, 10, 8]} /><meshStandardMaterial color="#7f9065" /></mesh>
    </group>)}
  </group>;
}
function Backdrop() {
  const texture = useMemo(() => {
    const c = document.createElement('canvas'); c.width = 1024; c.height = 768; const p = c.getContext('2d')!;
    p.fillStyle = '#522d29'; p.fillRect(0, 0, 1024, 768); p.strokeStyle = '#a88b53'; p.lineWidth = 4; p.strokeRect(24, 24, 976, 720);
    p.save(); p.translate(512, 330); p.strokeStyle = '#ae9055'; p.fillStyle = '#745238'; p.lineWidth = 3;
    for (let i = 0; i < 16; i++) { p.save(); p.rotate(i * Math.PI / 8); p.beginPath(); p.moveTo(0, -100); p.bezierCurveTo(-60, -155, -45, -210, 0, -235); p.bezierCurveTo(45, -210, 60, -155, 0, -100); p.fill(); p.stroke(); p.restore(); }
    p.beginPath(); p.arc(0, 0, 112, 0, Math.PI * 2); p.stroke(); p.restore();
    const t = new CanvasTexture(c); t.colorSpace = SRGBColorSpace; return t;
  }, []);
  return <group position={[0, 3, -6.8]}><mesh><boxGeometry args={[6.2, 3.7, .12]} /><meshStandardMaterial color="#30231b" /></mesh><mesh position={[0, 0, .07]}><planeGeometry args={[6, 3.5]} /><meshStandardMaterial map={texture} roughness={1} /></mesh></group>;
}
function Statue() {
  const color = '#686e66';
  return <group position={[0, 1.4, -5.5]}>
    {/* Original seated silhouette. Replace with an approved GLB when available. */}
    <mesh position={[0, .1, 0]} castShadow><cylinderGeometry args={[.75, .85, .2, 32]} /><meshStandardMaterial color={color} /></mesh>
    <mesh position={[0, .3, 0]} scale={[1.3, .4, .8]} castShadow><sphereGeometry args={[.55, 24, 16]} /><meshStandardMaterial color={color} /></mesh>
    <mesh position={[0, .75, 0]} castShadow><cylinderGeometry args={[.23, .48, .85, 24]} /><meshStandardMaterial color={color} roughness={.75} /></mesh>
    <mesh position={[0, 1.42, 0]} castShadow><sphereGeometry args={[.27, 24, 18]} /><meshStandardMaterial color={color} /></mesh>
    <mesh position={[0, 1.7, 0]}><sphereGeometry args={[.095, 16, 12]} /><meshStandardMaterial color={color} /></mesh>
    {[-1, 1].map(side => <mesh key={side} position={[side * .34, .66, .14]} scale={[.6, 1.4, .6]} rotation={[0, 0, side * .3]} castShadow><sphereGeometry args={[.22, 16, 12]} /><meshStandardMaterial color={color} /></mesh>)}
    <mesh position={[0, .47, .34]} scale={[1, .3, .65]}><sphereGeometry args={[.23, 16, 12]} /><meshStandardMaterial color={color} /></mesh>
  </group>;
}
export function IncenseSmoke() {
  const group = useRef<Group>(null); const { incense, prefs } = useGame();
  useFrame(({ clock }) => {
    if (!group.current || !incense || prefs.reducedMotion) return;
    group.current.children.forEach((child, i) => { const t = (clock.elapsedTime * .13 + i / 10) % 1; child.position.set(Math.sin(t * 8 + i) * .07, t * 1.2, Math.cos(t * 7 + i) * .04); child.scale.setScalar(.3 + t * 2); });
  });
  if (!incense) return null;
  return <group ref={group} position={[0, 2.12, -3.5]}>{Array.from({ length: 10 }, (_, i) => <mesh key={i}><sphereGeometry args={[.035, 8, 8]} /><meshBasicMaterial color="#eadcc0" transparent opacity={.09} depthWrite={false} /></mesh>)}</group>;
}
export default function HallEnvironment() {
  return <group>
    <WoodFloor /><Backdrop /><Statue /><LotusVase x={-1.35} /><LotusVase x={1.35} />
    <mesh position={[0, 2.9, -7.1]} receiveShadow userData={{ cameraObstacle: true }}><boxGeometry args={[10, 5.4, .2]} /><meshStandardMaterial color="#b6a487" /></mesh>
    {[-1, 1].map(side => <group key={side}>
      <mesh position={[side * 5, .95, 0]}><boxGeometry args={[.16, 1.1, 14]} /><meshStandardMaterial color="#b9a88a" /></mesh>
      <mesh position={[side * 5, 4.5, 0]}><boxGeometry args={[.16, .9, 14]} /><meshStandardMaterial color="#3c2b22" /></mesh>
      {Array.from({ length: 20 }, (_, i) => <mesh key={i} position={[side * 5, 2.8, -6.65 + i * .7]}><boxGeometry args={[.1, 2.6, .04]} /><meshStandardMaterial color="#4b3324" /></mesh>)}
      {[1.5, 3.5, 3.95].map(y => <mesh key={y} position={[side * 5, y, 0]}><boxGeometry args={[.1, .05, 14]} /><meshStandardMaterial color="#4b3324" /></mesh>)}
      {[-5, 0, 5].map(z => <group key={z} position={[side * 8, .3, z]}>
        <mesh position={[0, 1.4, 0]}><cylinderGeometry args={[.12, .22, 2.8, 8]} /><meshStandardMaterial color="#66523d" /></mesh>
        <mesh position={[0, 3.2, 0]} scale={[1, 1.3, 1]}><icosahedronGeometry args={[1.65, 1]} /><meshStandardMaterial color={z === 0 ? '#8d9b75' : '#718768'} flatShading /></mesh>
        <mesh position={[1, 2.7, .5]}><icosahedronGeometry args={[1.1, 1]} /><meshStandardMaterial color="#87966f" flatShading /></mesh>
      </group>)}
    </group>)}
    {[-6, -3, 0, 3, 6].map(z => <mesh key={z} position={[0, 4.9, z]}><boxGeometry args={[10, .25, .22]} /><meshStandardMaterial color="#39291f" /></mesh>)}
    {seats.map(([x, y, z], i) => <group key={i} position={[x, y, z]}><mesh position={[0, .02, 0]}><boxGeometry args={[1.1, .04, 1]} /><meshStandardMaterial color="#6d4636" /></mesh><mesh position={[0, .1, 0]} receiveShadow><cylinderGeometry args={[.39, .42, .14, 24]} /><meshStandardMaterial color={i === 4 ? '#b9a16f' : '#9d8c60'} /></mesh></group>)}
    <mesh position={[0, -.02, 0]}><boxGeometry args={[65, .2, 65]} /><meshStandardMaterial color="#94a080" /></mesh>
    <IncenseSmoke />
  </group>;
}
