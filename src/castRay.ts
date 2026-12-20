import type { GridMap } from './GridMap.ts';

export type RayHit = {
    // Straight-line distance from the origin to the wall, in cells.
    distance: number;
    wall: number;
    // 'vertical' when the ray crossed a vertical cell edge (an east or west face), 'horizontal' otherwise.
    side: 'vertical' | 'horizontal';
    hitX: number;
    hitY: number;
    // Where along the wall face the ray landed, from 0 to 1. Useful for textures.
    wallOffset: number;
};

// Walks the grid from (originX, originY) along (directionX, directionY) with DDA:
// it always steps to whichever cell edge is closer, so it visits every cell the ray crosses, in order.
// The direction must have length 1. Returns undefined when nothing is hit within maxDistance.
export function castRay(map: GridMap, originX: number, originY: number, directionX: number, directionY: number, maxDistance = 64) {
    let cellX = Math.floor(originX);
    let cellY = Math.floor(originY);

    // How far the ray travels to cross one whole cell along each axis.
    const distancePerCellX = Math.abs(1 / directionX);
    const distancePerCellY = Math.abs(1 / directionY);

    const stepX = directionX < 0 ? -1 : 1;
    const stepY = directionY < 0 ? -1 : 1;

    // How far the ray travels to reach the next vertical and horizontal edge.
    let nextEdgeX = distanceToFirstEdge(originX, cellX, directionX) * distancePerCellX;
    let nextEdgeY = distanceToFirstEdge(originY, cellY, directionY) * distancePerCellY;

    while (true) {
        let distance = 0;
        let side: RayHit['side'] = 'vertical';

        if (nextEdgeX < nextEdgeY) {
            distance = nextEdgeX;
            nextEdgeX += distancePerCellX;
            cellX += stepX;
        } else {
            distance = nextEdgeY;
            nextEdgeY += distancePerCellY;
            cellY += stepY;
            side = 'horizontal';
        }

        if (distance > maxDistance) return undefined;

        const wall = map.get(cellX, cellY);
        if (wall === 0) continue;

        const hitX = originX + directionX * distance;
        const hitY = originY + directionY * distance;
        const alongFace = side === 'vertical' ? hitY : hitX;
        const wallOffset = alongFace - Math.floor(alongFace);
        const hit: RayHit = { distance, wall, side, hitX, hitY, wallOffset };

        return hit;
    }
}

function distanceToFirstEdge(origin: number, cell: number, direction: number) {
    if (direction < 0) return origin - cell;

    return cell + 1 - origin;
}
