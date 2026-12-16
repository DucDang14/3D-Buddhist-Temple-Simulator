import type { Ref } from 'react';
import type { Group } from 'three';

// The upper body has its own hip pivot so bowing does not tip the whole character.
export default function Character({ monk = false, seated = false, torsoRef }: {
  monk?: boolean;
  seated?: boolean;
  torsoRef?: Ref<Group>;
}) {
  const color = monk ? '#a37a44' : '#829286';
  return <group>
    {!seated && [-.12, .12].map(x => <mesh key={x} position={[x, .16, 0]} castShadow><boxGeometry args={[.15, .32, .2]} /><meshStandardMaterial color="#4d5147" /></mesh>)}
    {seated && <mesh position={[0, .12, -.03]} scale={[1.4, .5, 1]} castShadow><sphereGeometry args={[.29, 16, 12]} /><meshStandardMaterial color={color} /></mesh>}
    <group ref={torsoRef} position={[0, .25, 0]}>
      <group position={[0, -.25, 0]}>
        <mesh position={[0, seated ? .3 : .62, 0]} castShadow><cylinderGeometry args={[.2, .32, .65, 16]} /><meshStandardMaterial color={color} roughness={1} /></mesh>
        {[-1, 1].map(side => <mesh key={side} position={[side * .27, seated ? .35 : .63, seated ? -.1 : 0]} rotation={[seated ? -.8 : 0, 0, side * .12]} castShadow><capsuleGeometry args={[.075, .32, 4, 8]} /><meshStandardMaterial color={color} /></mesh>)}
        <mesh position={[0, seated ? .82 : 1.15, 0]} castShadow><sphereGeometry args={[.21, 20, 16]} /><meshStandardMaterial color="#c6a483" roughness={1} /></mesh>
        {!monk && <mesh position={[0, seated ? .95 : 1.28, .025]}><sphereGeometry args={[.18, 16, 12]} /><meshStandardMaterial color="#382e26" /></mesh>}
        <mesh position={[0, seated ? .33 : .65, -.205]} rotation={[0, 0, -.45]}><boxGeometry args={[.075, .5, .045]} /><meshStandardMaterial color="#c6b47e" /></mesh>
      </group>
    </group>
  </group>;
}
