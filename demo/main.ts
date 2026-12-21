import { Camera, GridMap, castRays, drawFirstPerson, drawTopView } from '../src/index.ts';
import { AutoWalker } from './AutoWalker.ts';
import { Controls } from './Controls.ts';
import { MAPS } from './maps.ts';
import type { DemoMap } from './maps.ts';

const WALL_COLORS = ['#9a86ff', '#c8ff4d', '#ff6b9a', '#ffb347'];
const TOP_VIEW_COLORS = ['#3a3150', '#c8ff4d', '#ff6b9a', '#ffb347'];
const WALK_SPEED = 2.6;
const TURN_SPEED = 2.4;
const IDLE_BEFORE_AUTOWALK_MS = 2000;
const COLUMN_WIDTH = 2;

const viewCanvas = document.querySelector<HTMLCanvasElement>('#view')!;
const mapCanvas = document.querySelector<HTMLCanvasElement>('#map')!;
const mapButtons = document.querySelector<HTMLElement>('#maps')!;
const statsLine = document.querySelector<HTMLElement>('#stats')!;
const viewContext = viewCanvas.getContext('2d')!;
const mapContext = mapCanvas.getContext('2d')!;

const controls = new Controls(viewCanvas);
const autoWalker = new AutoWalker();

let currentMap = MAPS[0];
let map = GridMap.fromStrings(currentMap.rows);
let camera = new Camera({ x: currentMap.startX, y: currentMap.startY });
let lastFrameAt = performance.now();

function fitCanvas(canvas: HTMLCanvasElement, context: CanvasRenderingContext2D) {
    const pixelRatio = Math.min(2, window.devicePixelRatio || 1);
    canvas.width = Math.round(canvas.clientWidth * pixelRatio);
    canvas.height = Math.round(canvas.clientHeight * pixelRatio);
    context.setTransform(pixelRatio, 0, 0, pixelRatio, 0, 0);
}

function resize() {
    fitCanvas(viewCanvas, viewContext);
    fitCanvas(mapCanvas, mapContext);
}

function loadMap(demoMap: DemoMap) {
    currentMap = demoMap;
    map = GridMap.fromStrings(demoMap.rows);
    camera = new Camera({ x: demoMap.startX, y: demoMap.startY });
    renderButtons();
}

function renderButtons() {
    const buttons = MAPS.map(demoMap => {
        const button = document.createElement('button');
        button.type = 'button';
        button.textContent = demoMap.name;
        button.classList.toggle('active', demoMap === currentMap);
        button.addEventListener('click', () => loadMap(demoMap));

        return button;
    });

    mapButtons.replaceChildren(...buttons);
}

function moveCamera(elapsedSeconds: number, now: number) {
    const idleMs = now - controls.lastInputAt;
    const shouldAutoWalk = !controls.isActive && idleMs > IDLE_BEFORE_AUTOWALK_MS;

    if (shouldAutoWalk) {
        autoWalker.update(camera, map, elapsedSeconds);
        return;
    }

    const turn = controls.axis('turnLeft', 'turnRight') * TURN_SPEED * elapsedSeconds;
    camera.turn(turn + controls.takeDragTurn());

    const forward = controls.axis('back', 'forward') + controls.dragWalk();
    const strafe = controls.axis('strafeLeft', 'strafeRight');
    camera.move(forward * WALK_SPEED * elapsedSeconds, strafe * WALK_SPEED * elapsedSeconds, map);
}

function drawMap() {
    const width = mapCanvas.clientWidth;
    const height = mapCanvas.clientHeight;
    const cellSize = Math.floor(Math.min(width / map.width, height / map.height));
    const offsetX = (width - cellSize * map.width) / 2;
    const offsetY = (height - cellSize * map.height) / 2;

    // Fewer, wider rays for the top view, so each line can be seen.
    const topViewHits = castRays(map, camera, 48);

    mapContext.clearRect(0, 0, width, height);
    drawTopView(mapContext, map, camera, topViewHits, { cellSize, offsetX, offsetY, colors: TOP_VIEW_COLORS });
}

function frame(now: number) {
    const elapsedSeconds = Math.min(0.05, (now - lastFrameAt) / 1000);
    lastFrameAt = now;

    moveCamera(elapsedSeconds, now);

    const width = viewCanvas.clientWidth;
    const height = viewCanvas.clientHeight;
    const columns = Math.ceil(width / COLUMN_WIDTH);
    const hits = castRays(map, camera, columns);
    drawFirstPerson(viewContext, camera, hits, { width, height, colors: WALL_COLORS, blockEdges: true, ceiling: '#07060a', floor: '#2b2338', fog: '#151120', viewDistance: 10 });
    drawMap();

    statsLine.textContent = `${columns} rays, ${map.width} x ${map.height} cells, at ${camera.x.toFixed(1)}, ${camera.y.toFixed(1)}`;

    requestAnimationFrame(frame);
}

// Watches the canvases, not the window: the header changes height when the web font loads.
const resizeObserver = new ResizeObserver(resize);
resizeObserver.observe(viewCanvas);
resizeObserver.observe(mapCanvas);

renderButtons();
requestAnimationFrame(frame);
