import type { Camera } from './Camera.ts';
import { castRay } from './castRay.ts';
import type { RayHit } from './castRay.ts';
import type { GridMap } from './GridMap.ts';

export type ColumnHit = RayHit & {
    // Distance measured along the view direction instead of along the ray. Wall heights use this
    // one: with the straight-line distance, flat walls would bulge in the middle (the fisheye effect).
    depth: number;
    angle: number;
};

// Casts one ray per screen column, spread across the camera's field of view.
// Columns with no wall in range are undefined.
export function castRays(map: GridMap, camera: Camera, columns: number, maxDistance = 64) {
    const hits: (ColumnHit | undefined)[] = [];
    const halfScreen = Math.tan(camera.fov / 2);

    for (let column = 0; column < columns; column++) {
        // -1 at the left edge of the screen, 1 at the right edge.
        const screenPosition = ((column + 0.5) / columns) * 2 - 1;

        // atan keeps the columns evenly spaced on the flat screen, not evenly spaced in angle.
        const angleFromCenter = Math.atan(screenPosition * halfScreen);
        const angle = camera.angle + angleFromCenter;

        const directionX = Math.cos(angle);
        const directionY = Math.sin(angle);
        const hit = castRay(map, camera.x, camera.y, directionX, directionY, maxDistance);

        if (!hit) {
            hits.push(undefined);
            continue;
        }

        const depth = hit.distance * Math.cos(angleFromCenter);
        hits.push({ ...hit, depth, angle });
    }

    return hits;
}
