export type Rgb = [number, number, number];

// '#rrggbb' to [red, green, blue].
export function parseHex(hex: string): Rgb {
    const value = Number.parseInt(hex.slice(1, 7), 16);
    const red = (value >> 16) & 255;
    const green = (value >> 8) & 255;
    const blue = value & 255;

    return [red, green, blue];
}

export function scale(color: Rgb, brightness: number): Rgb {
    return [color[0] * brightness, color[1] * brightness, color[2] * brightness];
}

export function shade(color: Rgb, brightness: number) {
    const red = Math.round(color[0] * brightness);
    const green = Math.round(color[1] * brightness);
    const blue = Math.round(color[2] * brightness);

    return `rgb(${red},${green},${blue})`;
}

// amount 1 gives color, amount 0 gives the other color.
export function mix(color: Rgb, other: Rgb, amount: number) {
    const red = Math.round(other[0] + (color[0] - other[0]) * amount);
    const green = Math.round(other[1] + (color[1] - other[1]) * amount);
    const blue = Math.round(other[2] + (color[2] - other[2]) * amount);

    return `rgb(${red},${green},${blue})`;
}
