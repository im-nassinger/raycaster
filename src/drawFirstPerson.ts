import type { Camera } from './Camera.ts';
import type { ColumnHit } from './castRays.ts';
import { parseHex, shade } from './color.ts';

export type FirstPersonOptions = {
    width: number;
    height: number;
    // One color per wall type: colors[0] is wall type 1, colors[1] is type 2, and so on (it wraps around).
    colors: string[];
    ceiling?: string;
    floor?: string;
    // Walls fade to black at this distance, in cells.
    viewDistance?: number;
    // Darkens a thin band at both ends of each cell face, so walls read as separate blocks.
    blockEdges?: boolean;
};

const VERTICAL_SIDE_BRIGHTNESS = 0.65;
const BLOCK_EDGE_WIDTH = 0.04;
const BLOCK_EDGE_BRIGHTNESS = 0.7;

// Draws one vertical strip per hit. A wall twice as far away is drawn half as tall.
export function drawFirstPerson(context: CanvasRenderingContext2D, camera: Camera, hits: (ColumnHit | undefined)[], options: FirstPersonOptions) {
    const { width, height } = options;
    const viewDistance = options.viewDistance ?? 12;
    const wallColors = options.colors.map(parseHex);
    const columnWidth = width / hits.length;
    const horizon = height / 2;

    // Pixels per cell at distance 1: the screen's half width spans tan(fov / 2) cells there.
    const halfScreen = Math.tan(camera.fov / 2);
    const focalLength = width / 2 / halfScreen;

    context.fillStyle = options.ceiling ?? '#0f0d13';
    context.fillRect(0, 0, width, horizon);
    context.fillStyle = options.floor ?? '#1a1620';
    context.fillRect(0, horizon, width, height - horizon);

    for (let column = 0; column < hits.length; column++) {
        const hit = hits[column];
        if (!hit) continue;

        const wallHeight = focalLength / Math.max(hit.depth, 0.01);

        let brightness = Math.max(0, 1 - hit.depth / viewDistance);
        if (hit.side === 'vertical') {
            brightness *= VERTICAL_SIDE_BRIGHTNESS;
        }

        const isNearBlockEdge = hit.wallOffset < BLOCK_EDGE_WIDTH || hit.wallOffset > 1 - BLOCK_EDGE_WIDTH;
        if (options.blockEdges && isNearBlockEdge) {
            brightness *= BLOCK_EDGE_BRIGHTNESS;
        }

        const colorIndex = (hit.wall - 1) % wallColors.length;
        context.fillStyle = shade(wallColors[colorIndex], brightness);

        // Whole-pixel edges, so neighboring columns neither overlap nor leave hairline gaps.
        const left = Math.round(column * columnWidth);
        const right = Math.round((column + 1) * columnWidth);
        context.fillRect(left, horizon - wallHeight / 2, right - left, wallHeight);
    }
}
