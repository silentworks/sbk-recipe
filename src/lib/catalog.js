import { getContext, setContext } from 'svelte';

const KEY = Symbol('catalog');

/**
 * @typedef {{ uuid: string, full_slug: string, name: string, content: Record<string, any> }} Story
 * @typedef {{ story: Story, recipes: Story[], categories: Story[] }} Catalog
 */

/**
 * Share the current story plus the recipe and category lists with every block on the page.
 * Pass getters so the values follow client-side navigation.
 * @param {Catalog} catalog
 */
export function setCatalog(catalog) {
	setContext(KEY, catalog);
}

/** @returns {Catalog} */
export function getCatalog() {
	return getContext(KEY) ?? { story: null, recipes: [], categories: [] };
}

/**
 * A recipe's `category` is a resolved story when it came through `resolve_relations`, or a
 * bare UUID inside lists and nested relations. Return the category story either way.
 * @param {Story | string | undefined} category
 * @param {Story[]} categories
 * @returns {Story | undefined}
 */
export function resolveCategory(category, categories) {
	if (!category) return undefined;
	if (typeof category === 'object') return category.content ? category : undefined;
	return categories.find((c) => c.uuid === category);
}

/**
 * A relation field holds a story when resolved, or a UUID while an editor is still picking.
 * @param {Story | string | undefined} value
 * @param {Story[]} recipes
 */
export function resolveRecipe(value, recipes) {
	if (!value) return undefined;
	if (typeof value === 'object') return value.content ? value : undefined;
	return recipes.find((r) => r.uuid === value);
}
