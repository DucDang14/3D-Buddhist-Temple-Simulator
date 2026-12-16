# Architecture

Pagoda Online is a portrait-first browser-local 3D temple experience using React, TypeScript, Vite, React Three Fiber, and Three.js. The existing altar, pillars, incense table, listening stand, and bell remain reusable scene components.

## Input and simulation

`TouchControls` owns pointer capture independently for movement and camera input. Lower-screen touches create a floating joystick; another pointer can rotate the view. Pointer cancellation, capture loss, focus loss, panel changes, and activity changes clear movement. Keyboard input feeds the same camera-relative movement calculations.

`runtime` stores rapidly changing inputs and position without React rerenders on every frame. React context stores UI/activity state: walking, bowing, meditation, active panel, incense state, and preferences. No server or database is needed. Component frames clamp delta time after stalls.

`rules.ts` selects the nearest in-range activity and prevents walking through the altar region or furniture. Movement resolves X and Z independently to slide along boundaries. The camera uses a clamped boom and raycasts against structural obstacles. Collision is intentionally simple and does not use a physics engine.

## Activity flow

Approach -> contextual button / E -> activity state. Bowing and sitting move the player to a designated clear location, lock walking, and restore the prior walking position afterward. Settings and listening dialogs pause movement and contain keyboard focus. The bell has an informational prompt only.

The hourly scheduler follows the device's local clock, prepares the monk 10 seconds early, and deduplicates each observed hour. It rings only near a visible hour boundary; hidden-tab/device-sleep gaps are not replayed. The visual monk routine shares timestamps with sound and bell vibration.

Visitors reserve separate cushions. The monk has its own seat and the player has a permanently reserved cushion. Visitor timing is based on active simulation time; meditation duration is wall-clock elapsed time. NPC routes are basic scripted side lanes, with player avoidance rather than full navigation/pathfinding.

## Rendering and assets

Scene code is lazy-loaded. Low quality caps device pixel ratio at 1.25 and disables shadows; high quality enables a single 1024 shadow map and caps DPR at 1.75. Environment details use low-detail geometry, a shared procedural floor texture, and a canvas-drawn backdrop. Original placeholder sculpture and animations require further art review before a final release. Reduced motion disables smoke motion and decorative camera smoothing/bobbing.

## Audio and persistence

Web Audio creates an original wind bed and bell. An HTML audio element plays a user-selected local recording via an object URL, replacing the wind bed during playback. No file upload occurs. Preferences use guarded localStorage; audio files and religious activity history are not stored. All visuals and sound are browser-local, with no external runtime asset requests.

## Verification and limits

Run lint, rules tests, and production build. Browser smoke checks are documented in README. Real-device Safari/Android testing, cultural review, verified production assets, final animation, and hosting remain release tasks.
