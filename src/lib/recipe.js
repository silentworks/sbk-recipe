/**
 * Resize and compress a Storyblok asset with the Image Service.
 * Learn more: https://www.storyblok.com/docs/api/image-service
 * @param {{ filename?: string } | undefined} asset
 * @param {number} width
 * @param {number} [height] 0 keeps the aspect ratio
 */
export function imageUrl(asset, width, height = 0) {
	if (!asset?.filename) return '';
	return `${asset.filename}/m/${width}x${height}/filters:quality(75):format(webp)`;
}

/** @param {{ filename?: string } | undefined} asset */
export function imageSrcset(asset, widths = [480, 800, 1200, 1600], ratio = 0) {
	return widths.map((w) => `${imageUrl(asset, w, Math.round(w * ratio))} ${w}w`).join(', ');
}

export const DIFFICULTIES = [
	{ value: 'easy', label: 'Easy' },
	{ value: 'medium', label: 'Medium' },
	{ value: 'hard', label: 'Hard' },
];
const DIFFICULTY = Object.fromEntries(DIFFICULTIES.map((d) => [d.value, d.label]));

/** Total-time filter buckets, in minutes (min exclusive, max inclusive). */
export const TIME_BUCKETS = [
	{ value: 'under-30', label: '30 min or less', min: -1, max: 30 },
	{ value: '30-60', label: '30 min – 1 hr', min: 30, max: 60 },
	{ value: '1-2h', label: '1 – 2 hrs', min: 60, max: 120 },
	{ value: 'over-2h', label: 'Over 2 hrs', min: 120, max: Infinity },
];

/** @param {string} value */
export const difficultyLabel = (value) => DIFFICULTY[value] ?? value;

/** @param {string | number} prep @param {string | number} cook */
export function totalMinutes(prep, cook) {
	return (Number(prep) || 0) + (Number(cook) || 0);
}

/** @param {number} minutes */
export function formatMinutes(minutes) {
	if (!minutes) return '';
	const h = Math.floor(minutes / 60);
	const m = minutes % 60;
	if (!h) return `${m} min`;
	return m ? `${h} hr ${m} min` : `${h} hr`;
}
