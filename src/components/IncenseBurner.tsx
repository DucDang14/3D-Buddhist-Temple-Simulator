import { useGame } from '../game/state';
type IncenseBurnerProps = { position: [number, number, number] };
export default function IncenseBurner({ position }: IncenseBurnerProps) {
  const { incense: isLit } = useGame();
  return <group position={position}>
    <mesh position={[0, .15, 0]}><cylinderGeometry args={[.25, .18, .3, 24]} /><meshStandardMaterial color="#967444" metalness={.6} roughness={.4} /></mesh>
    <mesh position={[0, .302, 0]} rotation={[-Math.PI / 2, 0, 0]}><circleGeometry args={[.22, 24]} /><meshStandardMaterial color="#b5aaa0" /></mesh>
    {[-.065, 0, .065].map(x => <group key={x} position={[x, 0, 0]}>
      <mesh position={[0, .55, 0]}><cylinderGeometry args={[.009, .009, .5, 8]} /><meshStandardMaterial color="#795438" /></mesh>
      <mesh position={[0, .805, 0]}><sphereGeometry args={[.014, 8, 8]} /><meshStandardMaterial color={isLit ? '#ff9c57' : '#49352a'} emissive={isLit ? '#ff4500' : '#000000'} emissiveIntensity={isLit ? 2 : 0} /></mesh>
    </group>)}
  </group>;
}
