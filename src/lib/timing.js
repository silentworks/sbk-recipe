/**
 * Estimate prep and cook times for a scaled recipe. Times never scale in a straight line:
 * - Prep grows more slowly than the quantity (twice the food ≈ 1.5× the chopping).
 * - Cook time depends on how the dish is cooked (`cook_scaling`, set per recipe or category):
 *   - fixed:   the same time whatever the amount (roasts, one tray of bakes, chilling)
 *   - volume:  a bigger pot takes a little longer to heat (soups, stews, curries)
 *   - batches: each extra batch adds `batch_time` (pancakes, cookies, pizzas)
 */

export const COOK_SCALING = {
	fixed: 'stays the same',
	volume: 'grows a little with a bigger pot',
	batches: 'grows with each extra batch',
};

/** @param {number} minutes */
function round(minutes) {
	if (minutes <= 0) return 0;
	if (minutes < 20) return Math.max(1, Math.round(minutes));
	return Math.round(minutes / 5) * 5;
}

/**
 * @param {{ prep: number, cook: number, factor: number, mode?: string, batchTime?: number }} options
 * @returns {{ prep: number, cook: number, total: number, batches: number }}
 */
export function scaleTimes({ prep, cook, factor, mode = 'fixed', batchTime = 0 }) {
	if (factor === 1) return { prep, cook, total: prep + cook, batches: 1 };

	const scaledPrep = prep ? round(prep * factor ** 0.6) : 0;

	let scaledCook = cook;
	let batches = 1;
	if (mode === 'volume') {
		scaledCook = round(cook * factor ** 0.25);
	} else if (mode === 'batches') {
		// Fewer servings still need one batch; more need extra ones.
		batches = Math.max(1, Math.ceil(factor - 1e-9));
		scaledCook = cook + (batches - 1) * (batchTime || cook);
	}

	return { prep: scaledPrep, cook: scaledCook, total: scaledPrep + scaledCook, batches };
}
