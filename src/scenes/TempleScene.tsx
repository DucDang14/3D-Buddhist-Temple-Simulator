import { Canvas } from '@react-three/fiber';
import { HALL, ALTAR_POSITION, INCENSE_BURNER_POSITION, BOWING_POSITION, BELL_POSOTION, LISTENING_POSITION } from '../config/templeLayout';
import TemplePillar from '../components/TemplePillar';
import TempleAltar from '../components/TempleAltar';
import IncenseTable from '../components/IncenseTable';
import TempleBell from '../components/TempleBell';
import ListeningStand from '../components/ListeningStand';
import Player from '../player/Player';
import HallEnvironment from './HallEnvironment';
import TempleLife from './TempleLife';
import { useGame } from '../game/state';

export default function TempleScene() {
  const { prefs } = useGame();
  return <Canvas shadows={prefs.quality === 'high'} dpr={[1, prefs.quality === 'high' ? 1.75 : 1.25]} camera={{ position: [0, 2.6, 8.5], fov: 57, near: .1, far: 70 }} gl={{ antialias: prefs.quality === 'high', powerPreference: 'low-power' }}>
    <color attach="background" args={['#c6c7ad']} /><fog attach="fog" args={['#c6c7ad', 22, 58]} />
    <hemisphereLight args={['#fff0d3', '#77735b', 1.6]} />
    <directionalLight position={[-8, 10, 3]} color="#ffe0a4" intensity={2.6} castShadow={prefs.quality === 'high'} shadow-mapSize={[1024, 1024]} shadow-camera-left={-12} shadow-camera-right={12} shadow-camera-top={12} shadow-camera-bottom={-12} shadow-normalBias={.04} />
    <pointLight position={[0, 3.6, -4.9]} color="#ffce85" intensity={15} distance={7} />
    <mesh position={[0, .2, 0]} receiveShadow><boxGeometry args={[HALL.width, .4, HALL.depth]} /><meshStandardMaterial color="#76533a" /></mesh>
    {[-1, 1].flatMap(side => [-6, 0, 6].map(z => <TemplePillar key={`${side}:${z}`} position={[side * 4.4, 2.6, z]} />))}
    <TempleAltar position={ALTAR_POSITION} /><IncenseTable position={INCENSE_BURNER_POSITION} />
    <TempleBell position={BELL_POSOTION} /><ListeningStand position={LISTENING_POSITION} />
    <mesh position={[BOWING_POSITION[0], .425, BOWING_POSITION[2]]}><boxGeometry args={[1.2, .05, 1.4]} /><meshStandardMaterial color="#a08d60" /></mesh>
    <mesh position={[0, 5, 0]} userData={{ cameraObstacle: true }}><boxGeometry args={[10.6, .3, 14.6]} /><meshStandardMaterial color="#3a2a21" /></mesh>
    <HallEnvironment /><TempleLife /><Player />
  </Canvas>;
}
