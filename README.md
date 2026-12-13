# Tangga 272: Batu Caves Impossible

A five-level, single-player optical puzzle for WebGL 2 browsers. The 272 painted treads are shared across the five dioramas. All geometry, the cave landscape, light effects and sounds are generated locally. Fonts are bundled through Fontsource.

## Run locally

Use Node.js 22.13+ and npm.

```sh
npm ci
npm run dev
```

Run `npm test` to check the tread count, reachability, movement and face transitions. Run `npm run build` for TypeScript checks and an optimized Vite build, then `npm run preview` to serve it. Vercel can use the Vite preset with `npm run build` and output directory `dist`. No environment variables or server functions are needed.

## Play

Select a path, a pelita or its matching lamp icon to walk. At a gold wheel, shift gravity to carry on around a corner. Floating spans meet their landings when viewed from the right direction. A chime confirms each alignment and the connection stays open until the level restarts.

| Action | Controls |
| --- | --- |
| Orbit | Drag |
| Turn a quarter circle | Q / E or left / right arrow |
| Zoom | Wheel, pinch or + / − |
| Travel to a pelita | Click or tap a lamp, or use 1–6 |
| Shift gravity | Space or Shift Gravity |
| Choose level | L or the level name |
| Help and hint | H or ? |
| Restart the current level | R |
| Toggle sound or fullscreen | M or F |

All levels are open from the start. Completion badges and the sound preference stay in the browser's local storage. Reloading starts a new visit on Rainbow Ascent.

## Project layout

- `src/world.ts` holds hand-placed landings, face directions, bridge alignments and staircase data.
- `src/navigation.ts` finds paths through the landing and face pairs. Both the mesh builder and the walk sampler use the same route geometry.
- `src/temple.ts`, `src/carving.ts`, `src/traveler.ts` and `src/draft.ts` build the models and batch static geometry.
- `src/camera.ts`, `src/render.ts`, `src/materials.ts` and `src/valley.ts` handle the view, shaders and landscape.
- `src/main.ts`, `src/ui.ts` and `src/audio.ts` coordinate puzzle state, controls and sound.
