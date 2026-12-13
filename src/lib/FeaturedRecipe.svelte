<script>
	import { getCatalog, resolveCategory, resolveRecipe } from '#lib/catalog.js';
	import { difficultyLabel, formatMinutes, imageSrcset, imageUrl, totalMinutes } from '#lib/recipe.js';

	let { block, editable } = $props();
	const catalog = getCatalog();

	const recipe = $derived(resolveRecipe(block.recipe, catalog.recipes));
	const c = $derived(recipe?.content);
	const category = $derived(c && resolveCategory(c.category, catalog.categories));
	const total = $derived(c ? totalMinutes(c.prep_time, c.cook_time) : 0);
</script>

{#if recipe}
	<section class="featured" {...editable} aria-labelledby="featured-{block._uid}">
		<a class="featured__media" href="/{recipe.full_slug}" tabindex="-1" aria-hidden="true">
			{#if c.image?.filename}
				<img
					src={imageUrl(c.image, 1200, 900)}
					srcset={imageSrcset(c.image, [600, 900, 1200, 1600], 0.75)}
					sizes="(min-width: 900px) 55vw, 100vw"
					alt=""
					width="1200"
					height="900"
					fetchpriority="high"
				/>
			{/if}
		</a>
		<div class="featured__body">
			<p class="featured__label">{block.label || 'Featured recipe'}</p>
			<h2 id="featured-{block._uid}">
				<a href="/{recipe.full_slug}">{c.title || recipe.name}</a>
			</h2>
			{#if category}
				<a class="pill" href="/{category.full_slug}">{category.content.icon} {category.content.name}</a>
			{/if}
			<p class="featured__blurb">{block.blurb || c.summary}</p>
			<ul class="meta">
				{#if total}<li>⏱ {formatMinutes(total)}</li>{/if}
				{#if c.servings}<li>🍽 Serves {c.servings}</li>{/if}
				{#if c.difficulty}<li class="difficulty difficulty--{c.difficulty}">{difficultyLabel(c.difficulty)}</li>{/if}
			</ul>
			<a class="button" href="/{recipe.full_slug}">{block.cta_label || 'View recipe'} →</a>
		</div>
	</section>
{:else}
	<section class="featured featured--empty" {...editable}>
		<p class="empty">Choose a recipe to feature.</p>
	</section>
{/if}
