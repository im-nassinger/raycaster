# @nassinger/raycaster

A grid raycaster in the style of Wolfenstein 3D, in plain TypeScript with no dependencies. It draws the same map two ways: a top view that shows every ray, and the first-person view those rays produce.

[Live demo](https://nassinger.com/#lab) | [npm](https://www.npmjs.com/package/@nassinger/raycaster)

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
  '#..23..#',
  '#......#',
  '########',
]);

const camera = new Camera({ x: 1.5, y: 1.5, angle: 0, fov: Math.PI / 3 });
const colors = ['#9a86ff', '#c8ff4d', '#ff6b9a'];

function frame() {
  camera.turn(0.01);

  const hits = castRays(map, camera, 320); // one ray per screen column
  drawFirstPerson(viewContext, camera, hits, { width: 640, height: 400, colors });
  drawTopView(mapContext, map, camera, hits, { cellSize: 20, colors, rayEvery: 8 });

  requestAnimationFrame(frame);
}
frame();
```

## API

| Call | What it does |
| --- | --- |
| `GridMap.fromStrings(rows)` | Builds a map from text. `.` and space are floor, `1` to `9` are wall types, any other character is wall type 1. |
| `map.keepLargestOpenArea(fillWall?)` | Walls off every floor cell that the biggest connected area cannot reach, and returns the kept cells. Handy for generated maps. |
| `new GridMap(width, height, cells?)` | An empty map. `get(x, y)`, `set(x, y, wall)`, `isWall(x, y)`. Outside the map counts as a wall. |
| `new Camera({ x, y, angle?, fov?, radius? })` | Position in cells, angle and field of view in radians, `radius` is how close it gets to walls. |
| `camera.move(forward, strafe, map)` | Moves in cells, sliding along walls instead of going through them. |
| `camera.turn(radians)` | Turns left (negative) or right (positive). |
| `castRay(map, x, y, directionX, directionY, maxDistance?)` | One ray. Returns `{ distance, wall, side, hitX, hitY, wallOffset }`, or `undefined` if nothing is hit. |
| `castRays(map, camera, columns, maxDistance?)` | One ray per column. Each hit also has `depth` (distance along the view direction) and `angle`. |
| `drawFirstPerson(context, camera, hits, options)` | One vertical strip per column. Options: `width`, `height`, `colors`, `ceiling`, `floor`, `viewDistance`, `blockEdges`, `fog` (walls fade into this color and the ceiling and floor become gradients toward it). |
| `drawTopView(context, map, camera, hits, options)` | The grid, every ray and the camera. Options: `cellSize`, `colors`, `offsetX`, `offsetY`, `rayColor`, `playerColor`, `rayEvery`, `isRevealed(x, y)` (draw only explored cells), `floorColor`. |

## How it works

1. **One ray per column.** The screen is split into columns, and each column gets a ray at a slightly different angle inside the field of view.
2. **DDA.** Each ray walks the grid one cell edge at a time, always stepping to whichever edge (vertical or horizontal) is closer, until it enters a wall cell. It never misses a cell and never checks one twice.
3. **Fix the fisheye.** The straight-line distance is multiplied by the cosine of the ray's angle from the center. Without that, flat walls bulge toward you in the middle of the screen.
4. **Draw.** Wall height on screen is the focal length divided by that distance, so a wall twice as far away is half as tall. Faces hit on a vertical edge are drawn darker than horizontal ones, and everything fades with distance. That is all the lighting there is.

## Demo

```sh
npm install
npm run demo
```

Three maps (Dungeon, Pillars, Maze). Drag or use WASD and the arrows to walk; when idle, the camera walks on its own.

## Works with

[@nassinger/collapse](https://github.com/im-nassinger/collapse) can generate dungeons that load straight into `GridMap`.

## License

MIT
