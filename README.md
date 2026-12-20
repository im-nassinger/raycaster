# @nassinger/raycaster

A grid raycaster in the style of Wolfenstein 3D, in plain TypeScript with no dependencies. It draws the same map two ways: a top view that shows every ray, and the first-person view those rays produce.

[Live demo](https://nassinger.com/#lab) | [npm](https://www.npmjs.com/package/@nassinger/raycaster)

> Status: in development. This is a rewrite of [2d-raycaster](https://github.com/im-nassinger/2d-raycaster). The API below is the plan and may change before 1.0.

## Install

```sh
npm install @nassinger/raycaster
```

## Quick start

```ts
import { GridMap, Camera, castRays, drawFirstPerson, drawTopView } from '@nassinger/raycaster';

const map = GridMap.fromStrings([
  '########',
  '#......#',
  '#..##..#',
  '#......#',
  '########',
]);

const camera = new Camera({ x: 1.5, y: 1.5, angle: 0, fov: Math.PI / 3 });

function frame() {
  const hits = castRays(map, camera, 320); // one ray per screen column
  drawFirstPerson(ctx3d, hits, { colors: ['#c8ff4d', '#ff6b9a'] });
  drawTopView(ctxTop, map, camera, hits);
  requestAnimationFrame(frame);
}
frame();
```

## API

| Call | What it does |
| --- | --- |
| `GridMap.fromStrings(rows)` / `new GridMap(w, h, cells)` | A map where each cell is empty (0) or a wall type. |
| `new Camera({ x, y, angle, fov })` | Position in cells, angle in radians. |
| `camera.move(forward, strafe, map)` | Moves with wall sliding, so you never walk through walls. |
| `castRays(map, camera, columns)` | Returns one hit per column: distance, wall type, side, and where on the wall it landed. |
| `drawFirstPerson(ctx, hits, options)` | Draws one vertical strip per column, darker with distance. |
| `drawTopView(ctx, map, camera, hits)` | Draws the grid, the player and every ray. |

## How it works

1. **One ray per column.** The screen is split into columns. Each column gets a ray at a slightly different angle inside the field of view.
2. **DDA.** Each ray walks the grid one cell edge at a time, always stepping to whichever edge (vertical or horizontal) is closer, until it enters a wall cell. That is exact and fast.
3. **Fix the fisheye.** The distance is multiplied by the cosine of the ray's angle from the center, so flat walls look flat.
4. **Draw.** Wall height on screen = screen height / distance. Walls hit on a vertical edge are shaded a bit darker than horizontal ones, which gives depth for free.

## Works with

[@nassinger/collapse](https://github.com/im-nassinger/collapse) can generate dungeons that load straight into `GridMap`.

## License

MIT
