import { createContext, useContext } from 'react';
import type { Place } from './rules';
export { nearestPlace, canOccupy } from './rules';
export type { Place } from './rules';
export type Mode = 'walk' | 'bow' | 'meditate';
export type Panel = 'none' | 'settings' | 'listen';
export type Preferences = { language: 'en' | 'vi'; volume: number; muted: boolean; quality: 'low' | 'high'; timer: boolean; reducedMotion: boolean };
export function readPreferences(): Preferences {
  try {
    const s = JSON.parse(localStorage.getItem('pagoda.preferences') || '{}');
    return { language: s.language === 'vi' ? 'vi' : 'en', volume: typeof s.volume === 'number' ? Math.max(0, Math.min(1, s.volume)) : .35, muted: s.muted === true, quality: s.quality === 'high' ? 'high' : 'low', timer: s.timer !== false, reducedMotion: s.reducedMotion === true || matchMedia('(prefers-reduced-motion: reduce)').matches };
  } catch { return { language: 'en', volume: .35, muted: false, quality: 'low', timer: true, reducedMotion: false }; }
}
// Transient frame/input data does not trigger React rendering.
export const runtime = { move: { x: 0, y: 0 }, look: { x: 0, y: 0 }, zoom: 3.6, yaw: 0, pitch: .24, position: { x: 0, y: .4, z: 5 }, bellAt: 0, monkJourney: 0 };
export const seats: [number, number, number][] = [-2.45, 2.45].flatMap(x => [-.2, 2, 4.2].map(z => [x, .4, z] as [number, number, number]));
export type GameState = { started: boolean; mode: Mode; panel: Panel; nearby: Place; incense: boolean; prefs: Preferences; setNearby: (place: Place) => void };
export const GameContext = createContext<GameState | null>(null);
export function useGame() { const game = useContext(GameContext); if (!game) throw new Error('Missing GameContext'); return game; }
