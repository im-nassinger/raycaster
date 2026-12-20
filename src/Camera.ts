import type { GridMap } from './GridMap.ts';

export type CameraOptions = {
    x: number;
    y: number;
    angle?: number;
    fov?: number;
    radius?: number;
};

// The player's eye: a position in cells, the direction it looks (radians) and how wide it sees.
export class Camera {
    x: number;
    y: number;
    angle: number;
    fov: number;
    // How close the camera may get to a wall, in cells.
    radius: number;

    constructor(options: CameraOptions) {
        this.x = options.x;
        this.y = options.y;
        this.angle = options.angle ?? 0;
        this.fov = options.fov ?? Math.PI / 3;
        this.radius = options.radius ?? 0.2;
    }

    get directionX() {
        return Math.cos(this.angle);
    }

    get directionY() {
        return Math.sin(this.angle);
    }

    turn(radians: number) {
        this.angle += radians;
    }

    // Moves forward and sideways (in cells). Each axis is checked on its own,
    // so walking into a wall at an angle slides along it instead of stopping.
    move(forward: number, strafe: number, map: GridMap) {
        const stepX = this.directionX * forward - this.directionY * strafe;
        const stepY = this.directionY * forward + this.directionX * strafe;

        const nextX = this.x + stepX;
        const edgeX = nextX + Math.sign(stepX) * this.radius;
        if (!map.isWall(edgeX, this.y)) {
            this.x = nextX;
        }

        const nextY = this.y + stepY;
        const edgeY = nextY + Math.sign(stepY) * this.radius;
        if (!map.isWall(this.x, edgeY)) {
            this.y = nextY;
        }
    }
}
