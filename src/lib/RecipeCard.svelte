<script>
	import { difficultyLabel, formatMinutes, imageSrcset, imageUrl, totalMinutes } from '#lib/recipe.js';

	/** @type {{ recipe: any, category?: any }} */
	let { recipe, category } = $props();

	const c = $derived(recipe.content);
	const total = $derived(totalMinutes(c.prep_time, c.cook_time));
</script>

<a class="recipe-card" href="/{recipe.full_slug}">
	<div class="recipe-card__media">
		{#if c.image?.filename}
			<img
				src={imageUrl(c.image, 800, 560)}
				srcset={imageSrcset(c.image, [400, 800, 1200], 0.7)}
				sizes="(min-width: 960px) 30vw, (min-width: 640px) 45vw, 100vw"
				alt={c.image.alt || c.title}
				width="800"
				height="560"
				loading="lazy"
			/>
		{/if}
		{#if category}
			<span class="pill pill--overlay">{category.content.icon} {category.content.name}</span>
		{/if}
	</div>
	<div class="recipe-card__body">
		<h2>{c.title || recipe.name}</h2>
		{#if c.summary}<p>{c.summary}</p>{/if}
		<ul class="meta">
			{#if total}<li>⏱ {formatMinutes(total)}</li>{/if}
			{#if c.servings}<li>🍽 Serves {c.servings}</li>{/if}
			{#if c.difficulty}<li class="difficulty difficulty--{c.difficulty}">{difficultyLabel(c.difficulty)}</li>{/if}
		</ul>
	</div>
</a>
