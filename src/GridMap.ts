// A rectangular map of cells. 0 is empty floor, any other number is a wall of that type.
// Everything outside the map counts as a wall of type 1, so rays and players never leave it.
export class GridMap {
    readonly width: number;
    readonly height: number;
    readonly cells: Uint8Array;

    constructor(width: number, height: number, cells?: Uint8Array) {
        this.width = width;
        this.height = height;
        this.cells = cells ?? new Uint8Array(width * height);
    }

    // '.' and ' ' are floor, the digits 1 to 9 are that wall type, and any other character is wall type 1.
    static fromStrings(rows: string[]) {
        const height = rows.length;
        let width = 0;

        for (const row of rows) {
            width = Math.max(width, row.length);
        }

        const map = new GridMap(width, height);

        for (let y = 0; y < height; y++) {
            for (let x = 0; x < rows[y].length; x++) {
                const character = rows[y][x];
                map.set(x, y, parseCell(character));
            }
        }

        return map;
    }

    isInside(x: number, y: number) {
        return x >= 0 && y >= 0 && x < this.width && y < this.height;
    }

    get(x: number, y: number) {
        const cellX = Math.floor(x);
        const cellY = Math.floor(y);
        if (!this.isInside(cellX, cellY)) return 1;

        return this.cells[cellY * this.width + cellX];
    }

    set(x: number, y: number, wall: number) {
        if (!this.isInside(x, y)) return;

        this.cells[y * this.width + x] = wall;
    }

    isWall(x: number, y: number) {
        return this.get(x, y) !== 0;
    }

    // Finds the biggest group of floor cells that connect side by side, turns every other floor cell
    // into wall (so no part of the map is out of reach), and returns the kept cells as indices into `cells`.
    keepLargestOpenArea(fillWall = 1) {
        const area = new Int32Array(this.cells.length).fill(-1);
        let largest: number[] = [];

        for (let start = 0; start < this.cells.length; start++) {
            const isUnvisitedFloor = this.cells[start] === 0 && area[start] === -1;
            if (!isUnvisitedFloor) continue;

            const group = this.floodFill(start, area);
            if (group.length > largest.length) largest = group;
        }

        const kept = new Set(largest);

        for (let cell = 0; cell < this.cells.length; cell++) {
            const isStrandedFloor = this.cells[cell] === 0 && !kept.has(cell);
            if (isStrandedFloor) this.cells[cell] = fillWall;
        }

        return largest;
    }

    private floodFill(start: number, area: Int32Array) {
        const group: number[] = [];
        const pending = [start];
        area[start] = start;

        while (pending.length > 0) {
            const cell = pending.pop()!;
            group.push(cell);

            const x = cell % this.width;
            const y = Math.floor(cell / this.width);
            const neighbors = [[x + 1, y], [x - 1, y], [x, y + 1], [x, y - 1]];

            for (const [neighborX, neighborY] of neighbors) {
                if (!this.isInside(neighborX, neighborY)) continue;

                const neighbor = neighborY * this.width + neighborX;
                const isOpenAndNew = this.cells[neighbor] === 0 && area[neighbor] === -1;
                if (!isOpenAndNew) continue;

                area[neighbor] = start;
                pending.push(neighbor);
            }
        }

        return group;
    }
}

function parseCell(character: string) {
    if (character === '.' || character === ' ') return 0;

    const digit = Number(character);
    const isWallDigit = Number.isInteger(digit) && digit >= 1 && digit <= 9;
    if (isWallDigit) return digit;

    return 1;
}
