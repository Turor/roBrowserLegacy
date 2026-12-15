import { describe, it, expect } from 'vitest';
import { intersectGround, clampFinePoint, toFinePoint } from 'Renderer/Map/GroundPick.js';

// Mesh space: y points down, the ground of a flat map sits at y = 0 and the eye is above it (y < 0).
const flat = () => 0;

function ray(from, to) {
	const d = [to[0] - from[0], to[1] - from[1], to[2] - from[2]];
	const len = Math.hypot(...d);
	return d.map(v => v / len);
}

describe('GroundPick', () => {
	it('finds the exact crossing on flat ground, finer than the 0.5 march', () => {
		const eye = [40, -30, 52];
		const target = [47.37, 0, 41.81];
		const out = [0, 0];
		expect(intersectGround(eye, ray(eye, target), flat, 128, 128, out)).toBe(true);
		expect(Math.abs(out[0] - target[0])).toBeLessThan(0.002);
		expect(Math.abs(out[1] - target[2])).toBeLessThan(0.002);
	});

	it('follows a slope instead of the flat plane', () => {
		const slope = (x) => -0.5 * x; // rises (y gets more negative) with x
		const eye = [10, -60, 30];
		const target = [20.25, slope(20.25), 12.6];
		const out = [0, 0];
		expect(intersectGround(eye, ray(eye, target), slope, 128, 128, out)).toBe(true);
		expect(Math.abs(out[0] - target[0])).toBeLessThan(0.002);
		expect(Math.abs(out[1] - target[2])).toBeLessThan(0.002);
	});

	it('misses when the ray points up or leaves the map', () => {
		const out = [0, 0];
		expect(intersectGround([10, -30, 10], [0, -1, 0], flat, 64, 64, out)).toBe(false);
		expect(intersectGround([200, -30, 200], ray([200, -30, 200], [190, 0, 190]), flat, 64, 64, out)).toBe(false);
	});

	it('clamps a fine point into its cell', () => {
		expect(clampFinePoint(5 * 256 + 100, 5)).toBe(5 * 256 + 100);
		expect(clampFinePoint(5 * 256 - 3, 5)).toBe(5 * 256);
		expect(clampFinePoint(6 * 256 + 9, 5)).toBe(5 * 256 + 255);
		expect(clampFinePoint(NaN, 5)).toBe(5 * 256);
	});

	it('resolves a hit to fine units inside the chosen cell', () => {
		const out = [0, 0];
		toFinePoint(47.37, 41.81, 47, 41, out);
		expect(out[0]).toBe(Math.floor(47.37 * 256));
		expect(out[1]).toBe(Math.floor(41.81 * 256));
		// highlighted cell differs from the hit cell: point lands on that cell's edge
		toFinePoint(47.37, 41.81, 46, 41, out);
		expect(out[0]).toBe(46 * 256 + 255);
	});
});

