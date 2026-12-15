import { describe, it, expect, vi } from 'vitest';

vi.mock('Renderer/Effects/Shaders/VerticalFlip.js', () => ({ default: { isActive: () => false } }));
import glMatrix from 'Vendors/gl-matrix.js';
import Altitude from 'Renderer/Map/Altitude.js';
import Mouse from 'Controls/MouseEventHandler.js';

const { mat4, vec4 } = glMatrix;

// Synthetic sloped map: mesh height (y down) is h(x) = -0.25 * x, so every cell corner is exact.
const W = 64;
const H = 64;
const slope = x => -0.25 * x;

function buildCells() {
	const cells = new Float32Array(W * H * 5);
	for (let y = 0; y < H; ++y) {
		for (let x = 0; x < W; ++x) {
			const i = (x + y * W) * 5;
			cells[i + 0] = slope(x);
			cells[i + 1] = slope(x + 1);
			cells[i + 2] = slope(x);
			cells[i + 3] = slope(x + 1);
			cells[i + 4] = 0; // walkable
		}
	}
	return cells;
}

describe('Altitude.intersectFine', () => {
	it('returns the exact ground point under the mouse (matches projecting that point to the screen)', () => {
		Altitude.init({ cells: buildCells(), width: W, height: H });

		const modelView = mat4.create();
		const projection = mat4.create();
		mat4.perspective(projection, (45 * Math.PI) / 180, 4 / 3, 1, 1000);
		mat4.lookAt(modelView, [30, -40, 48], [32, slope(32), 30], [0, -1, 0]);

		const target = [33.62, slope(33.62), 28.37]; // mesh point, the ground there
		const clip = vec4.fromValues(target[0], target[1], target[2], 1);
		const m = mat4.create();
		mat4.multiply(m, projection, modelView);
		vec4.transformMat4(clip, clip, m);
		const nx = clip[0] / clip[3];
		const ny = clip[1] / clip[3];

		Mouse.screen.width = 800;
		Mouse.screen.height = 600;
		Mouse.screen.x = ((nx + 1) / 2) * 800;
		Mouse.screen.y = ((1 - ny) / 2) * 600;

		const out = [0, 0];
		expect(Altitude.intersectFine(modelView, projection, out)).toBe(true);
		expect(Math.abs(out[0] - target[0])).toBeLessThan(0.01);
		expect(Math.abs(out[1] - target[2])).toBeLessThan(0.01);
	});
});

