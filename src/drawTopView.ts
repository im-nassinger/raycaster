import type { Camera } from './Camera.ts';
import type { ColumnHit } from './castRays.ts';
import type { GridMap } from './GridMap.ts';

export type TopViewOptions = {
    cellSize: number;
    colors: string[];
    offsetX?: number;
    offsetY?: number;
    rayColor?: string;
    playerColor?: string;
    // Draw only every nth ray, so the fan stays readable when there are hundreds of columns.
    rayEvery?: number;
    // Only cells this returns true for are drawn, for a map that fills in as the player explores.
    isRevealed?: (x: number, y: number) => boolean;
    // Revealed floor cells are drawn in this color. Without it, floor is left empty.
    floorColor?: string;
};

// Draws the map from above, every ray as a line from the camera to where it hit, and the camera itself.
export function drawTopView(context: CanvasRenderingContext2D, map: GridMap, camera: Camera, hits: (ColumnHit | undefined)[], options: TopViewOptions) {
    const { cellSize } = options;
    const offsetX = options.offsetX ?? 0;
    const offsetY = options.offsetY ?? 0;
    const rayEvery = options.rayEvery ?? 1;

    for (let y = 0; y < map.height; y++) {
        for (let x = 0; x < map.width; x++) {
            const isHidden = options.isRevealed !== undefined && !options.isRevealed(x, y);
            if (isHidden) continue;

            const wall = map.get(x, y);

            if (wall === 0) {
                if (options.floorColor === undefined) continue;

                context.fillStyle = options.floorColor;
                context.fillRect(offsetX + x * cellSize, offsetY + y * cellSize, cellSize, cellSize);
                continue;
            }

            const colorIndex = (wall - 1) % options.colors.length;
            context.fillStyle = options.colors[colorIndex];
            context.fillRect(offsetX + x * cellSize, offsetY + y * cellSize, cellSize, cellSize);
        }
    }

    const cameraX = offsetX + camera.x * cellSize;
    const cameraY = offsetY + camera.y * cellSize;

    context.strokeStyle = options.rayColor ?? 'rgba(241,236,246,0.25)';
    context.lineWidth = 1;
    context.beginPath();

    for (let column = 0; column < hits.length; column += rayEvery) {
        const hit = hits[column];
        if (!hit) continue;

        context.moveTo(cameraX, cameraY);
        context.lineTo(offsetX + hit.hitX * cellSize, offsetY + hit.hitY * cellSize);
    }

    context.stroke();

    const playerRadius = Math.max(2, cellSize * 0.25);
    context.fillStyle = options.playerColor ?? '#f1ecf6';
    context.beginPath();
    context.arc(cameraX, cameraY, playerRadius, 0, Math.PI * 2);
    context.fill();
}
