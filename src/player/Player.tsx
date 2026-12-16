import { useEffect, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import { Group, MathUtils, Raycaster, Vector3 } from 'three';
import type { Object3D } from 'three';
import { ALTAR_POSITION, BOWING_POSITION, PLAYER_SPAWN } from '../config/templeLayout';
import { canOccupy, nearestPlace, runtime, useGame } from '../game/state';
import Character from './Character';
import { altarFacing, bowTilt } from './bowPose';

export default function Player() {
  const player = useRef<Group>(null), body = useRef<Group>(null);
  const torso = useRef<Group>(null), walkFacing = useRef(0);
  const keys = useRef(new Set<string>()), cameraGoal = useRef(new Vector3());
  const game = useGame(), lastPlace = useRef(game.nearby), elapsed = useRef(0);
  const previousMode = useRef(game.mode), walkPosition = useRef(new Vector3(...PLAYER_SPAWN));
  const sightline = useRef(new Raycaster()), focus = useRef(new Vector3()), direction = useRef(new Vector3());
  const obstacles = useRef<Object3D[]>([]);
  useEffect(() => {
    const down = (event: KeyboardEvent) => {
      if ((event.target as HTMLElement).matches('input, select, textarea, button')) return;
      if (['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight', 'Space'].includes(event.code)) event.preventDefault();
      keys.current.add(event.code);
    };
    const up = (event: KeyboardEvent) => keys.current.delete(event.code);
    const clear = () => { keys.current.clear(); runtime.move.x = 0; runtime.move.y = 0; };
    window.addEventListener('keydown', down); window.addEventListener('keyup', up); window.addEventListener('blur', clear);
    document.addEventListener('visibilitychange', clear);
    return () => { window.removeEventListener('keydown', down); window.removeEventListener('keyup', up); window.removeEventListener('blur', clear); document.removeEventListener('visibilitychange', clear); };
  }, []);
  useFrame(({ camera, scene }, rawDelta) => {
    if (!player.current || !body.current) return;
    const dt = Math.min(rawDelta, .05), p = player.current.position;
    // Rituals use a fixed, clear position and return to the previous walking point.
    if (previousMode.current !== game.mode) {
      if (game.mode === 'walk') { p.copy(walkPosition.current); player.current.rotation.y = walkFacing.current; }
      else {
        walkPosition.current.copy(p); walkFacing.current = player.current.rotation.y;
        if (game.mode === 'bow') p.set(...BOWING_POSITION);
        else p.set(2.45, .4, 2);
        elapsed.current = 0;
        // Frame the ritual from behind, regardless of the prior orbit angle.
        runtime.yaw = altarFacing(p.x, p.z, ALTAR_POSITION[0], ALTAR_POSITION[2]);
        runtime.pitch = .24;
      }
      previousMode.current = game.mode;
    }
    const locked = !game.started || game.panel !== 'none' || game.mode !== 'walk';
    if (!locked) { runtime.yaw -= runtime.look.x; runtime.pitch = MathUtils.clamp(runtime.pitch + runtime.look.y, .12, .65); }
    runtime.look.x = 0; runtime.look.y = 0;
    const k = keys.current;
    let x = locked ? 0 : runtime.move.x + Number(k.has('KeyD') || k.has('ArrowRight')) - Number(k.has('KeyA') || k.has('ArrowLeft'));
    let y = locked ? 0 : runtime.move.y + Number(k.has('KeyW') || k.has('ArrowUp')) - Number(k.has('KeyS') || k.has('ArrowDown'));
    const length = Math.hypot(x, y);
    if (length > 1) { x /= length; y /= length; }
    const dx = x * Math.cos(runtime.yaw) - y * Math.sin(runtime.yaw), dz = -x * Math.sin(runtime.yaw) - y * Math.cos(runtime.yaw);
    if (canOccupy(p.x + dx * dt * 2, p.z)) p.x += dx * dt * 2;
    if (canOccupy(p.x, p.z + dz * dt * 2)) p.z += dz * dt * 2;
    runtime.position.x = p.x; runtime.position.y = p.y; runtime.position.z = p.z;
    if (length > .05) player.current.rotation.y = Math.atan2(-dx, -dz);
    if (game.mode !== 'walk') player.current.rotation.y = altarFacing(p.x, p.z, ALTAR_POSITION[0], ALTAR_POSITION[2]);
    elapsed.current += dt;
    body.current.position.y = MathUtils.damp(body.current.position.y, game.mode === 'bow' ? .06 : game.mode === 'meditate' ? .15 : 0, 9, dt);
    body.current.rotation.x = 0;
    // Keep the folded legs on the mat; only the torso leans toward the altar.
    if (torso.current) torso.current.rotation.x = game.mode === 'bow' ? bowTilt(elapsed.current) : 0;
    if (game.mode === 'walk') elapsed.current = 0;
    if (!game.prefs.reducedMotion && length > .1 && !locked) body.current.position.y += Math.sin(performance.now() * .012) * .006;
    const place = nearestPlace(p.x, p.z);
    if (place !== lastPlace.current) { lastPlace.current = place; game.setNearby(place); }
    const distance = runtime.zoom;
    cameraGoal.current.set(p.x + Math.sin(runtime.yaw) * distance, p.y + 1.2 + Math.sin(runtime.pitch) * distance, p.z + Math.cos(runtime.yaw) * distance);
    // Keep the follow camera inside the side walls and under the roof.
    cameraGoal.current.x = MathUtils.clamp(cameraGoal.current.x, -4.6, 4.6);
    cameraGoal.current.z = MathUtils.clamp(cameraGoal.current.z, -6.5, 8.5);
    cameraGoal.current.y = Math.min(cameraGoal.current.y, 4.4);
    // Shorten the camera boom when a pillar, wall, or roof blocks the view.
    if (!obstacles.current.length) scene.traverse(object => { if (object.userData.cameraObstacle) obstacles.current.push(object); });
    focus.current.set(p.x, p.y + .95, p.z);
    direction.current.copy(cameraGoal.current).sub(focus.current);
    const boomLength = direction.current.length(); direction.current.normalize();
    sightline.current.set(focus.current, direction.current); sightline.current.far = boomLength;
    const hit = sightline.current.intersectObjects(obstacles.current, false)[0];
    if (hit) cameraGoal.current.copy(focus.current).addScaledVector(direction.current, Math.max(.4, hit.distance - .2));
    camera.position.lerp(cameraGoal.current, game.prefs.reducedMotion ? 1 : 1 - Math.exp(-10 * dt));
    camera.lookAt(p.x, p.y + .95, p.z);
  });
  return <group ref={player} position={PLAYER_SPAWN}><group ref={body}><Character torsoRef={torso} seated={game.mode !== 'walk'} /></group></group>;
}
