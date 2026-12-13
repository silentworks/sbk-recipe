<script>
	import RecipeBrowser from '#lib/RecipeBrowser.svelte';
	import { getCatalog } from '#lib/catalog.js';

	let { block, editable } = $props();
	const catalog = getCatalog();
	const uuid = $derived(catalog.story?.uuid);
</script>

<section class="page category" {...editable}>
	<a class="back-link" href="/recipes">← All recipes</a>
	<header class="recipe-list__intro">
		<h1><span aria-hidden="true">{block.icon}</span> {block.name}</h1>
		{#if block.description}<p>{block.description}</p>{/if}
	</header>

	<nav class="category-nav" aria-label="Other categories">
		{#each catalog.categories as cat (cat.uuid)}
			<a class="chip" href="/{cat.full_slug}" aria-current={cat.uuid === uuid ? 'page' : undefined}>
				<span aria-hidden="true">{cat.content.icon}</span>
				{cat.content.name}
			</a>
		{/each}
	</nav>

	{#key uuid}
		<RecipeBrowser recipes={catalog.recipes} categories={catalog.categories} fixedCategory={uuid} />
	{/key}
</section>
