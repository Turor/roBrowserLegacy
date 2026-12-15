/**
 * Renderer/Map/GroundPick.js
 *
 * Exact ground point under a mouse ray (pure maths, no GL / DOM).
 *
 * Turoran sub-cell servers (turoran_subcell, feature bit 3 in 0x0EF1) take ground skills at an
 * exact point, in 1/256 of a cell, through 0x0EEE. Coordinates here are the ground mesh space of
 * Altitude: cell (x, y) spans [x, x + 1) x [y, y + 1) and mesh height is y-down.
 */

/** Fine units (1/256 cell) per cell. */
export const FINE_PER_CELL = 256;

/** Marching step along the ray (cells), same as the coarse picker's order of magnitude but finer. */
const RAY_STEP = 0.5;

/** Farthest hit searched from the eye. */
const RAY_MAX_DISTANCE = 300;

/** Bisection rounds, 0.5 / 2^20 is well below 1/256 cell. */
const REFINE_ROUNDS = 20;

/**
 * Clamp one fine coordinate (1/256 cell) into a cell, so the point never leaves the cell the
 * server will target.
 *
 * @param {number} value fine coordinate
 * @param {number} cell cell index
 * @return {number} integer in [cell * 256, cell * 256 + 255]
 */
export function clampFinePoint(value, cell) {
	const lo = cell * FINE_PER_CELL;
	const v = Math.floor(value);
	if (!(v >= lo)) {
		return lo;
	}
	if (v > lo + FINE_PER_CELL - 1) {
		return lo + FINE_PER_CELL - 1;
	}
	return v;
}

/**
 * Walk a ray to the first ground crossing and refine the hit to the true crossing.
 *
 * @param {ArrayLike<number>} from ray origin [x, y, z] (mesh space, y down)
 * @param {ArrayLike<number>} dir unit ray direction
 * @param {function(number, number): number} heightAt mesh terrain y at mesh (x, z)
 * @param {number} width map width in cells
 * @param {number} height map height in cells
 * @param {number[]} out receives [x, z] in cells (fractional)
 * @return {boolean} true when the ray hits the ground inside the map
 */
export function intersectGround(from, dir, heightAt, width, height, out) {
	// y points down, so a ray that reaches the ground goes towards +y
	if (!(dir[1] > 0)) {
		return false;
	}

	let prevT = -1;
	for (let t = RAY_STEP; t <= RAY_MAX_DISTANCE; t += RAY_STEP) {
		const x = from[0] + dir[0] * t;
		const y = from[1] + dir[1] * t;
		const z = from[2] + dir[2] * t;

		if (x < 0 || z < 0 || x >= width || z >= height) {
			prevT = -1;
			continue;
		}

		if (y - heightAt(x, z) < 0) {
			prevT = t;
			continue;
		}

		// Crossed the ground. Without an in-map sample above it the ray entered below the surface
		// (map edge): the sample itself is the best answer.
		let lo = prevT;
		let hi = t;
		if (lo < 0) {
			out[0] = x;
			out[1] = z;
			return true;
		}

		for (let i = 0; i < REFINE_ROUNDS; ++i) {
			const mid = (lo + hi) * 0.5;
			const mx = from[0] + dir[0] * mid;
			const my = from[1] + dir[1] * mid;
			const mz = from[2] + dir[2] * mid;
			if (my - heightAt(mx, mz) < 0) {
				lo = mid;
			} else {
				hi = mid;
			}
		}

		out[0] = from[0] + dir[0] * hi;
		out[1] = from[2] + dir[2] * hi;
		return true;
	}

	return false;
}

/**
 * Resolve a ray hit to a ground cell and an exact point inside it.
 *
 * @param {number} px hit x in cells
 * @param {number} pz hit z in cells
 * @param {number} cellX cell the point is clamped into
 * @param {number} cellY cell the point is clamped into
 * @param {number[]} out receives [fx, fy] in 1/256 cell
 */
export function toFinePoint(px, pz, cellX, cellY, out) {
	out[0] = clampFinePoint(px * FINE_PER_CELL, cellX);
	out[1] = clampFinePoint(pz * FINE_PER_CELL, cellY);
}
