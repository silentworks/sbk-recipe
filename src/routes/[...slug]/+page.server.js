import { error } from '@sveltejs/kit';
import { apiClient, RESOLVE_RELATIONS } from '#lib/server/storyblok.js';

/** Does this story need the full recipe list (a filterable listing or a category page)? */
function needsAllRecipes(content) {
	if (content?.component === 'category') return true;
	return (content?.body ?? []).some(
		(b) => b.component === 'recipe_list' && (b.show_all || b.homepage_only || b.show_filters),
	);
}

async function listAll(query) {
	const { data, error: apiError } = await apiClient.stories.list({
		query: { version: 'draft', per_page: 100, ...query },
	});
	if (!data) throw apiError ?? new Error('Failed to fetch stories');
	return data.stories;
}

/** @type {import('./$types').PageServerLoad} */
export async function load({ params }) {
	const { data, error: apiError } = await apiClient.stories.get(params.slug || 'home', {
		query: { version: 'draft', resolve_relations: RESOLVE_RELATIONS.join(',') },
	});
	if (apiError?.response.status === 404) error(404, 'Story not found');
	// A wrong token or region, a rate limit or a network failure: surface it instead of a 404.
	if (!data) throw apiError ?? new Error('Failed to fetch story');

	const story = data.story;
	const [categories, recipes] = await Promise.all([
		// Small and used for labels everywhere (cards, the featured recipe, filters).
		listAll({ starts_with: 'categories/', content_type: 'category', sort_by: 'position:asc' }),
		needsAllRecipes(story.content)
			? listAll({
					starts_with: 'recipes/',
					content_type: 'recipe',
					sort_by: 'name:asc',
					// The listing only needs card fields and ingredients (for search).
					excluding_fields: 'steps,tips',
				})
			: Promise.resolve([]),
	]);

	return { story, categories, recipes };
}
