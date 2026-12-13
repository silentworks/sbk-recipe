<script>
	import { page } from '$app/state';
	import RecipeCard from '#lib/RecipeCard.svelte';
	import { resolveCategory } from '#lib/catalog.js';
	import { DIFFICULTIES, TIME_BUCKETS, totalMinutes } from '#lib/recipe.js';
	import { writeSearchParams } from '#lib/url.js';

	/**
	 * @type {{
	 *   recipes: any[],
	 *   categories: any[],
	 *   showFilters?: boolean,
	 *   fixedCategory?: string,
	 * }}
	 */
	let { recipes, categories, showFilters = true, fixedCategory } = $props();

	// Filters start from the URL, so a filtered view can be shared or bookmarked.
	const params = page.url.searchParams;
	let query = $state(params.get('q') ?? '');
	let category = $state(params.get('category') ?? '');
	let difficulty = $state(params.get('difficulty') ?? '');
	let time = $state(params.get('time') ?? '');
	let sort = $state(params.get('sort') ?? '');

	/** Lowercase and strip accents, so "puree" finds "purée". */
	const normalize = (/** @type {string} */ s) =>
		s.normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase();

	const items = $derived(
		recipes.map((recipe) => {
			const c = recipe.content;
			const cat = resolveCategory(c.category, categories);
			const haystack = normalize(
				[
					c.title,
					c.summary,
					cat?.content.name,
					...(recipe.tag_list ?? []),
					...(c.ingredients ?? []).map((i) => i.name),
				]
					.filter(Boolean)
					.join(' '),
			);
			return { recipe, category: cat, haystack, total: totalMinutes(c.prep_time, c.cook_time) };
		}),
	);

	const categoryOptions = $derived(
		categories.filter((cat) => items.some((i) => i.category?.uuid === cat.uuid)),
	);

	const results = $derived.by(() => {
		const words = normalize(query).split(/\s+/).filter(Boolean);
		const bucket = TIME_BUCKETS.find((b) => b.value === time);
		const activeCategory = fixedCategory ?? categories.find((c) => c.slug === category)?.uuid;
		const list = items.filter(
			(i) =>
				words.every((w) => i.haystack.includes(w)) &&
				(!activeCategory || i.category?.uuid === activeCategory) &&
				(!difficulty || i.recipe.content.difficulty === difficulty) &&
				(!bucket || (i.total > bucket.min && i.total <= bucket.max)),
		);
		if (sort === 'quickest') list.sort((a, b) => a.total - b.total);
		if (sort === 'az') list.sort((a, b) => a.recipe.content.title.localeCompare(b.recipe.content.title));
		return list;
	});

	const active = $derived(Boolean(query || (!fixedCategory && category) || difficulty || time));

	function clear() {
		query = '';
		category = '';
		difficulty = '';
		time = '';
	}

	// Keep the URL in step with the filters, without a navigation or a server round trip.
	$effect(() => {
		if (!showFilters) return;
		writeSearchParams({
			q: query.trim(),
			category: fixedCategory ? '' : category,
			difficulty,
			time,
			sort,
		});
	});
</script>

{#if showFilters}
	<form class="filters" role="search" onsubmit={(e) => e.preventDefault()}>
		<label class="filters__search">
			<span class="visually-hidden">Search recipes</span>
			<input
				type="search"
				bind:value={query}
				placeholder="Search recipes or ingredients, e.g. chicken, feta…"
				autocomplete="off"
			/>
		</label>

		{#if !fixedCategory}
			<fieldset class="filters__chips">
				<legend class="visually-hidden">Category</legend>
				<button type="button" class="chip" aria-pressed={!category} onclick={() => (category = '')}>
					All
				</button>
				{#each categoryOptions as cat (cat.uuid)}
					<button
						type="button"
						class="chip"
						aria-pressed={category === cat.slug}
						onclick={() => (category = category === cat.slug ? '' : cat.slug)}
					>
						<span aria-hidden="true">{cat.content.icon}</span>
						{cat.content.name}
					</button>
				{/each}
			</fieldset>
		{/if}

		<div class="filters__row">
			<label>
				<span>Difficulty</span>
				<select bind:value={difficulty}>
					<option value="">Any</option>
					{#each DIFFICULTIES as d (d.value)}<option value={d.value}>{d.label}</option>{/each}
				</select>
			</label>
			<label>
				<span>Total time</span>
				<select bind:value={time}>
					<option value="">Any</option>
					{#each TIME_BUCKETS as b (b.value)}<option value={b.value}>{b.label}</option>{/each}
				</select>
			</label>
			<label>
				<span>Sort</span>
				<select bind:value={sort}>
					<option value="">Name</option>
					<option value="quickest">Quickest first</option>
				</select>
			</label>
			<p class="filters__count" aria-live="polite">
				{results.length}
				{results.length === 1 ? 'recipe' : 'recipes'}
				{#if active}
					<button type="button" class="link-button" onclick={clear}>Clear filters</button>
				{/if}
			</p>
		</div>
	</form>
{/if}

{#if results.length}
	<ul class="recipe-grid">
		{#each results as item (item.recipe.uuid)}
			<li><RecipeCard recipe={item.recipe} category={item.category} /></li>
		{/each}
	</ul>
{:else}
	<div class="empty">
		<p>No recipes match those filters.</p>
		{#if active}<button type="button" class="button" onclick={clear}>Clear filters</button>{/if}
	</div>
{/if}
