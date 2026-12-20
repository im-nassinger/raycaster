import { castRay } from '../src/index.ts';
import type { Camera, GridMap } from '../src/index.ts';

const WALK_SPEED = 2.1;
const TURN_SPEED = 2.6;
const STEER_STRENGTH = 0.7;
const MAX_STEER = 1.8;
const TURN_WHEN_CLOSER_THAN = 1.3;
const SIDE_ANGLE = 0.6;

// Walks the camera around on its own: it keeps to the middle of corridors and turns away from walls ahead.
export class AutoWalker {
    private turnDirection = 1;

    update(camera: Camera, map: GridMap, elapsedSeconds: number) {
        const distanceAhead = this.look(camera, map, 0);

        if (distanceAhead < TURN_WHEN_CLOSER_THAN) {
            camera.turn(this.turnDirection * TURN_SPEED * elapsedSeconds);
            return;
        }

        // Steer toward whichever side has more room.
        const distanceLeft = this.look(camera, map, -SIDE_ANGLE);
        const distanceRight = this.look(camera, map, SIDE_ANGLE);
        const roomDifference = distanceRight - distanceLeft;
        const steer = Math.max(-MAX_STEER, Math.min(MAX_STEER, roomDifference * STEER_STRENGTH));
        camera.turn(steer * elapsedSeconds);

        // Now and then, pick the other way to turn at the next wall, so it does not loop forever.
        if (Math.random() < 0.6 * elapsedSeconds) {
            this.turnDirection = -this.turnDirection;
        }

        camera.move(WALK_SPEED * elapsedSeconds, 0, map);
    }

    private look(camera: Camera, map: GridMap, angleOffset: number) {
        const angle = camera.angle + angleOffset;
        const hit = castRay(map, camera.x, camera.y, Math.cos(angle), Math.sin(angle), 32);

        return hit?.distance ?? 32;
    }
}
