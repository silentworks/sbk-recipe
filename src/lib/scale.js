/**
 * Scale recipe quantities to a different number of servings and format them for cooks:
 * metric weights and volumes are rounded sensibly (and switch between g/kg, ml/litres),
 * everything else is shown as a kitchen fraction such as 1½ or ¾.
 */

const FRACTIONS = [
	[0, ''],
	[1 / 8, '⅛'],
	[1 / 4, '¼'],
	[1 / 3, '⅓'],
	[1 / 2, '½'],
	[2 / 3, '⅔'],
	[3 / 4, '¾'],
	[1, ''],
];

const WEIGHT = { g: 1, kg: 1000 };
const VOLUME = { ml: 1, l: 1000, litre: 1000, litres: 1000 };

/** Singular and plural forms of count units, so "1 cloves" reads "1 clove". */
const PLURALS = {
	clove: 'cloves',
	sprig: 'sprigs',
	litre: 'litres',
	slice: 'slices',
	tin: 'tins',
	can: 'cans',
	handful: 'handfuls',
	bunch: 'bunches',
};
const SINGULARS = Object.fromEntries(Object.entries(PLURALS).map(([s, p]) => [p, s]));

/** @param {number} value */
export function toFraction(value) {
	if (value <= 0) return '0';
	let whole = Math.floor(value);
	let rest = value - whole;
	// Pick the nearest kitchen fraction.
	let best = FRACTIONS[0];
	for (const f of FRACTIONS) if (Math.abs(rest - f[0]) < Math.abs(rest - best[0])) best = f;
	if (best[0] === 1) {
		whole += 1;
		best = FRACTIONS[0];
	}
	if (!whole && !best[1]) return '⅛';
	return `${whole || ''}${best[1]}`;
}

/** @param {number} n @param {number} step */
const roundTo = (n, step) => Math.max(step, Math.round(n / step) * step);

/** @param {number} n */
const trim = (n) => String(Number(n.toFixed(2)));

/**
 * @param {string} unit
 * @param {number} value
 */
function matchUnit(unit, value) {
	const key = unit.toLowerCase();
	// Only the first word decides plurality: "small handful" -> "small handful(s)" is left alone.
	if (value > 1 && SINGULARS[key] === undefined && PLURALS[key]) return PLURALS[key];
	if (value <= 1 && SINGULARS[key]) return SINGULARS[key];
	return unit;
}

/**
 * @param {number} value the already-scaled amount
 * @param {string} [unit]
 * @returns {{ amount: string, unit: string }}
 */
export function formatQuantity(value, unit = '') {
	const key = unit.trim().toLowerCase();

	if (key in WEIGHT || key in VOLUME) {
		const base = value * (WEIGHT[key] ?? VOLUME[key]);
		const small = key in WEIGHT ? 'g' : 'ml';
		if (base >= 1000) {
			const amount = trim((Math.round(base / 50) * 50) / 1000);
			const big = key in WEIGHT ? 'kg' : amount === '1' ? 'litre' : 'litres';
			return { amount, unit: big };
		}
		const step = base >= 100 ? 5 : base >= 20 ? 1 : 0.5;
		return { amount: trim(roundTo(base, step)), unit: small };
	}

	return { amount: toFraction(value), unit: matchUnit(unit, value) };
}

/**
 * Scale `[[4]]` and `[[200 ml]]` tokens inside step text. Returns text and scaled parts,
 * so components can highlight what changed.
 * @param {string} text
 * @param {number} factor
 * @returns {Array<{ text: string, scaled?: boolean }>}
 */
export function scaleTokens(text = '', factor = 1) {
	const parts = [];
	const re = /\[\[\s*(\d+(?:\.\d+)?)\s*([^\]]*?)\s*\]\]/g;
	let last = 0;
	for (const m of text.matchAll(re)) {
		if (m.index > last) parts.push({ text: text.slice(last, m.index) });
		const n = Number(m[1]) * factor;
		const unit = m[2];
		let label;
		if (!unit) {
			// A bare count (ramekins, cookies, pizzas): whole numbers only.
			label = String(Math.max(1, Math.round(n)));
		} else {
			const q = formatQuantity(n, unit);
			label = `${q.amount} ${q.unit}`;
		}
		parts.push({ text: label, scaled: factor !== 1 });
		last = m.index + m[0].length;
	}
	if (last < text.length) parts.push({ text: text.slice(last) });
	return parts;
}
