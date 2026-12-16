# Pagoda Online · Chùa Online

A peaceful, portrait-first 3D Vietnamese-inspired worship hall. Explore, offer incense, bow, sit in stillness, or listen to a recording of your choice. No accounts, scores, or backend.

## Run locally

Use Node 22.12 or newer on the Node 22 line, with npm installed.

```bash
npm ci
npm run dev
```

Open the localhost URL printed by Vite. For your phone, connect it to the same trusted Wi-Fi as your computer and run:

```bash
npm run dev -- --host 0.0.0.0
```

Open Vite's **Network** URL on the phone, not `localhost`. Your computer's firewall must allow the connection. Stop the development server when finished. For a publicly accessible copy, build and host the `dist/` folder on a static HTTPS host.

## Controls

- **Phone, portrait:** touch anywhere in the lower 38% of the scene and drag to move. Release to stop. Drag in the upper scene to rotate the camera; a second finger can look while the first moves.
- **Desktop:** WASD or arrow keys to move; drag above the movement zone to look; mouse wheel to zoom.
- **Nearby objects:** tap the contextual button or press E. Settings also expose camera distance.
- **Pause/settings:** top-right menu or Escape. Native dialogs support keyboard navigation and Escape to close.

The gold mat in the central aisle is the bowing area. The gold cushion on the right, midway down the hall, is reserved for meditation. The stand on the right opens listening. The bell on the left is informational only.

## Activities

- Incense lights once per session and produces subtle procedural smoke.
- Bowing locks walking during a short, placeholder reverence animation.
- Meditation counts up while sitting, with an optional hidden timer and a session duration on standing. Background time counts as elapsed sitting time.
- The monk travels to the bell just before each local hour, strikes it on the hour, and returns. No missed bells are replayed when a hidden tab resumes; browsers cannot guarantee background schedules. Device sleep or changing the clock can affect timing.
- Three simulated visitors arrive at staggered intervals, use different cushions, sit for 30 or 45 **active-session** minutes, and leave. They yield near the player. These are local characters, not connected people.
- English/Vietnamese interface, volume/mute, quality, reduced motion, and timer visibility are saved locally when storage is available.

## Audio and assets

All included geometry, decorative artwork, floor texture, wind ambience, and bell synthesis are procedural originals. The Buddha is a simple seated **silhouette study**, not the selected external statue or a historically authenticated sculpture. No downloaded Sketchfab, Poly Haven, or Freesound files are bundled. See [asset credits](public/ASSET_CREDITS.md).

Use Listening to choose your own local audio file (up to 40 MB). Files are not uploaded. Play/pause survives closing the menu; playing replaces the default ambience, and pausing restores it. Choose the file again after a page reload. Audio begins after user interaction; browser audio policies still apply. There is no scripture reader or supplied canonical text.

## Verification

```bash
npm run lint
npm test
npm run build
npm run preview
```

Tests cover reachable interactions and furniture/walking boundaries. Browser checks during implementation covered a 390×844 portrait viewport, joystick release, menus, bowing lock, incense, sitting/standing timer, and hourly deduplication. Real iOS/Android device performance and audio compatibility still need testing. Three.js can produce a large-chunk build advisory; it is separate from a build failure.

## Code map

- `src/App.tsx`: interface, preferences, activity transitions, audio selection, hourly scheduling.
- `src/game/state.ts`: shared React context and transient input/runtime data.
- `src/game/rules.ts`: proximity and collision rules.
- `src/game/audio.ts`: original Web Audio ambience and bell.
- `src/components/ui/TouchControls.tsx`: pointer ownership and floating joystick.
- `src/player/Player.tsx`: camera-relative movement, ritual positioning, follow camera and obstacle checks.
- `src/scenes/TempleScene.tsx`: scene composition, quality and lighting.
- `src/scenes/HallEnvironment.tsx`: procedural hall details, statue, vases, trees, smoke, cushions.
- `src/scenes/TempleLife.tsx`: monk and visitor routines.

## Remaining production work

Verify licenses and cultural suitability before replacing the procedural statue/bell or shipping chanting tracks. Refine character/ritual animation with suitable licensed rigs. Test on real phones, review religious/cultural details, and choose a deployment destination. The app is a working local implementation; it is not yet published or certified for all browsers.
