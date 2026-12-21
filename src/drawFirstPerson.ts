import type { Camera } from './Camera.ts';
import type { ColumnHit } from './castRays.ts';
import { mix, parseHex, scale, shade } from './color.ts';

export type FirstPersonOptions = {
    width: number;
    height: number;
    // One color per wall type: colors[0] is wall type 1, colors[1] is type 2, and so on (it wraps around).
    colors: string[];
    ceiling?: string;
    floor?: string;
    // Walls fade out by this distance, in cells.
    viewDistance?: number;
    // Walls fade into this color instead of black, and the ceiling and floor become gradients
    // that meet it at the horizon, like a haze in the distance.
    fog?: string;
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

    const ceiling = options.ceiling ?? '#0f0d13';
    const floor = options.floor ?? '#1a1620';
    const fogColor = options.fog === undefined ? undefined : parseHex(options.fog);

    if (options.fog === undefined) {
        context.fillStyle = ceiling;
        context.fillRect(0, 0, width, horizon);
        context.fillStyle = floor;
        context.fillRect(0, horizon, width, height - horizon);
    } else {
        drawHazyBackdrop(context, width, height, ceiling, floor, options.fog);
    }

    for (let column = 0; column < hits.length; column++) {
        const hit = hits[column];
        if (!hit) continue;

        const wallHeight = focalLength / Math.max(hit.depth, 0.01);

        const nearness = Math.max(0, 1 - hit.depth / viewDistance);
        let lighting = 1;

        if (hit.side === 'vertical') {
            lighting *= VERTICAL_SIDE_BRIGHTNESS;
        }

        const isNearBlockEdge = hit.wallOffset < BLOCK_EDGE_WIDTH || hit.wallOffset > 1 - BLOCK_EDGE_WIDTH;
        if (options.blockEdges && isNearBlockEdge) {
            lighting *= BLOCK_EDGE_BRIGHTNESS;
        }

        const colorIndex = (hit.wall - 1) % wallColors.length;
        const litColor = scale(wallColors[colorIndex], lighting);

        if (fogColor === undefined) {
            context.fillStyle = shade(litColor, nearness);
        } else {
            context.fillStyle = mix(litColor, fogColor, nearness);
        }

        // Whole-pixel edges, so neighboring columns neither overlap nor leave hairline gaps.
        const left = Math.round(column * columnWidth);
        const right = Math.round((column + 1) * columnWidth);
        context.fillRect(left, horizon - wallHeight / 2, right - left, wallHeight);
    }
}

function drawHazyBackdrop(context: CanvasRenderingContext2D, width: number, height: number, ceiling: string, floor: string, fog: string) {
    const horizon = height / 2;

    const ceilingGradient = context.createLinearGradient(0, 0, 0, horizon);
    ceilingGradient.addColorStop(0, ceiling);
    ceilingGradient.addColorStop(1, fog);
    context.fillStyle = ceilingGradient;
    context.fillRect(0, 0, width, horizon);

    const floorGradient = context.createLinearGradient(0, horizon, 0, height);
    floorGradient.addColorStop(0, fog);
    floorGradient.addColorStop(1, floor);
    context.fillStyle = floorGradient;
    context.fillRect(0, horizon, width, height - horizon);
}
