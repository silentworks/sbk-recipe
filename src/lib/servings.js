import { getContext, setContext } from 'svelte';

const KEY = Symbol('servings');

/** @param {{ readonly factor: number }} scale */
export const setServingScale = (scale) => setContext(KEY, scale);

/** How much to multiply quantities by: 1 outside a recipe, or when not scaled. */
export const getServingScale = () => getContext(KEY) ?? { factor: 1 };
