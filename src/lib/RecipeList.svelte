<script>
	import RecipeBrowser from '#lib/RecipeBrowser.svelte';
	import { getCatalog, resolveRecipe } from '#lib/catalog.js';

	let { block, editable } = $props();
	const catalog = getCatalog();

	// Which recipes to list: every recipe, the ones ticked "Show on homepage", or the
	// hand-picked ones. Picked entries are full stories via `resolve_relations`, or UUIDs
	// while an editor is still choosing: skip anything unresolved.
	const recipes = $derived.by(() => {
		if (block.show_all) return catalog.recipes;
		if (block.homepage_only) return catalog.recipes.filter((r) => r.content.show_on_homepage);
		return (block.recipes ?? []).map((r) => resolveRecipe(r, catalog.recipes)).filter(Boolean);
	});
	// A partial list links on to the full one.
	const linkToAll = $derived(!block.show_all && catalog.story?.full_slug !== 'recipes/');
</script>

<section class="recipe-list" {...editable}>
	<header class="recipe-list__intro">
		{#if block.headline}<h1>{block.headline}</h1>{/if}
		{#if block.intro}<p>{block.intro}</p>{/if}
	</header>

	{#if recipes.length}
		<RecipeBrowser {recipes} categories={catalog.categories} showFilters={Boolean(block.show_filters)} />
	{:else}
		<p class="empty">No recipes selected yet.</p>
	{/if}

	{#if linkToAll}
		<p class="recipe-list__more"><a class="button" href="/recipes">Browse all recipes →</a></p>
	{/if}
</section>
