const KEY_ACTIONS: Record<string, string> = {
    KeyW: 'forward', ArrowUp: 'forward',
    KeyS: 'back', ArrowDown: 'back',
    KeyA: 'strafeLeft', KeyD: 'strafeRight',
    ArrowLeft: 'turnLeft', KeyQ: 'turnLeft',
    ArrowRight: 'turnRight', KeyE: 'turnRight',
};

const DRAG_TURN_PER_PIXEL = 0.008;
const DRAG_WALK_PER_PIXEL = 0.035;
const DRAG_DEAD_ZONE = 12;

// Keyboard and touch input for the demo. Dragging sideways turns, dragging up walks forward.
export class Controls {
    lastInputAt = -Infinity;
    private readonly pressed = new Set<string>();
    private dragStartY = 0;
    private dragLastX = 0;
    private dragY = 0;
    private isDragging = false;
    private pendingTurn = 0;

    constructor(surface: HTMLElement) {
        window.addEventListener('keydown', event => this.onKey(event, true));
        window.addEventListener('keyup', event => this.onKey(event, false));

        surface.addEventListener('pointerdown', event => {
            surface.setPointerCapture(event.pointerId);
            this.isDragging = true;
            this.dragStartY = event.clientY;
            this.dragY = event.clientY;
            this.dragLastX = event.clientX;
            this.lastInputAt = performance.now();
        });

        surface.addEventListener('pointermove', event => {
            if (!this.isDragging) return;

            this.pendingTurn += (event.clientX - this.dragLastX) * DRAG_TURN_PER_PIXEL;
            this.dragLastX = event.clientX;
            this.dragY = event.clientY;
            this.lastInputAt = performance.now();
        });

        const endDrag = () => {
            this.isDragging = false;
        };
        surface.addEventListener('pointerup', endDrag);
        surface.addEventListener('pointercancel', endDrag);
    }

    get isActive() {
        return this.isDragging || this.pressed.size > 0;
    }

    // Turning in radians since the last call (drag only; keys are read with axis()).
    takeDragTurn() {
        const turn = this.pendingTurn;
        this.pendingTurn = 0;

        return turn;
    }

    // How far the finger is above where it went down, as a walking speed from -1 to 1.
    dragWalk() {
        if (!this.isDragging) return 0;

        const pulledUp = this.dragStartY - this.dragY;
        if (Math.abs(pulledUp) < DRAG_DEAD_ZONE) return 0;

        return Math.max(-1, Math.min(1, pulledUp * DRAG_WALK_PER_PIXEL));
    }

    axis(negative: string, positive: string) {
        let value = 0;
        if (this.pressed.has(positive)) value += 1;
        if (this.pressed.has(negative)) value -= 1;

        return value;
    }

    private onKey(event: KeyboardEvent, isDown: boolean) {
        const action = KEY_ACTIONS[event.code];
        if (!action) return;

        event.preventDefault();
        this.lastInputAt = performance.now();

        if (isDown) {
            this.pressed.add(action);
        } else {
            this.pressed.delete(action);
        }
    }
}
