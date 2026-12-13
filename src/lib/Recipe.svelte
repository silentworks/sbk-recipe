<script>
	import { page } from '$app/state';
	import { StoryblokRichText } from '@storyblok/svelte';
	import { StoryblokBlock } from '#lib/storyblok.js';
	import { getCatalog, resolveCategory } from '#lib/catalog.js';
	import { setServingScale } from '#lib/servings.js';
	import { writeSearchParams } from '#lib/url.js';
	import { scaleTimes } from '#lib/timing.js';
	import { difficultyLabel, formatMinutes, imageSrcset, imageUrl, totalMinutes } from '#lib/recipe.js';

	let { block, editable } = $props();
	const catalog = getCatalog();

	const hasTips = $derived(Boolean(block.tips?.content?.some((node) => node.content?.length)));
	const category = $derived(resolveCategory(block.category, catalog.categories));

	// Servings: start from ?serves= when shared, otherwise the recipe's own yield.
	const baseServings = $derived(Math.max(1, Number(block.servings) || 1));
	const MAX_SERVINGS = 48;
	let savedTitle = '';
	let chosen = $state(Number(page.url.searchParams.get('serves')) || 0);
	const servings = $derived(Math.min(MAX_SERVINGS, chosen || baseServings));
	const factor = $derived(servings / baseServings);
	const scaled = $derived(servings !== baseServings);

	// Times scale too, but not in a straight line: see `#lib/timing.js`. The recipe's own
	// setting wins; otherwise its category's default; otherwise the cook time stays the same.
	const cookScaling = $derived(block.cook_scaling || category?.content.cook_scaling || 'fixed');
	const base = $derived({
		prep: Number(block.prep_time) || 0,
		cook: Number(block.cook_time) || 0,
	});
	const times = $derived(
		scaleTimes({
			...base,
			factor,
			mode: cookScaling,
			batchTime: Number(block.batch_time) || 0,
		}),
	);
	const baseTotal = $derived(totalMinutes(base.prep, base.cook));

	setServingScale({
		get factor() {
			return factor;
		},
	});

	/** @param {number} n */
	function setServings(n) {
		chosen = Math.min(MAX_SERVINGS, Math.max(1, Math.round(n) || 1));
	}

	// Keep ?serves= in step, so a scaled recipe can be shared.
	$effect(() => {
		writeSearchParams({ serves: scaled ? servings : null });
	});

	const NUTRIENTS = [
		{ key: 'calories', label: 'Calories', unit: 'kcal' },
		{ key: 'protein', label: 'Protein', unit: 'g' },
		{ key: 'carbs', label: 'Carbs', unit: 'g' },
		{ key: 'fat', label: 'Fat', unit: 'g' },
	];
	const nutrition = $derived(
		NUTRIENTS.filter((n) => Number(block[n.key]) > 0).map((n) => ({
			...n,
			perServing: Number(block[n.key]),
			batch: Math.round(Number(block[n.key]) * servings),
		})),
	);
</script>

<!-- Browsers may print the page title in their own header: use just the recipe name. -->
<svelte:window
	onbeforeprint={() => {
		savedTitle = document.title;
		document.title = block.title;
	}}
	onafterprint={() => {
		if (savedTitle) document.title = savedTitle;
	}}
/>

<article class="recipe" {...editable}>
	<a class="back-link" href="/recipes">← All recipes</a>

	<header class="recipe__header">
		<div class="recipe__heading">
			{#if category}
				<a class="pill" href="/{category.full_slug}">{category.content.icon} {category.content.name}</a>
			{/if}
			<h1>{block.title}</h1>
			{#if block.summary}<p class="recipe__summary">{block.summary}</p>{/if}
		</div>

		{#if block.image?.filename}
			<figure class="recipe__hero">
				<img
					src={imageUrl(block.image, 1600, 900)}
					srcset={imageSrcset(block.image, [640, 1024, 1600, 2000], 0.5625)}
					sizes="(min-width: 1100px) 1040px, 100vw"
					alt={block.image.alt || block.title}
					width="1600"
					height="900"
					fetchpriority="high"
				/>
				{#if block.image.copyright}<figcaption>{block.image.copyright}</figcaption>{/if}
			</figure>
		{/if}

		<dl class="recipe__facts">
			{#if base.prep}
				<div>
					<dt>Prep</dt>
					<dd class:fact--scaled={times.prep !== base.prep}>{formatMinutes(times.prep)}</dd>
					<dd class="fact__was" class:fact__was--hidden={times.prep === base.prep}>
						was {formatMinutes(base.prep)}
					</dd>
				</div>
			{/if}
			{#if base.cook}
				<div>
					<dt>Cook</dt>
					<dd class:fact--scaled={times.cook !== base.cook}>{formatMinutes(times.cook)}</dd>
					<dd class="fact__was" class:fact__was--hidden={times.cook === base.cook}>
						was {formatMinutes(base.cook)}
					</dd>
				</div>
			{/if}
			{#if times.total}
				<div>
					<dt>Total</dt>
					<dd class:fact--scaled={times.total !== baseTotal}>{formatMinutes(times.total)}</dd>
					<dd class="fact__was" class:fact__was--hidden={times.total === baseTotal}>
						was {formatMinutes(baseTotal)}
					</dd>
				</div>
			{/if}
			<div><dt>Serves</dt><dd>{servings}</dd></div>
			{#if block.difficulty}<div><dt>Difficulty</dt><dd>{difficultyLabel(block.difficulty)}</dd></div>{/if}
			{#if nutrition[0]?.key === 'calories'}
				<div><dt>Per serving</dt><dd>{nutrition[0].perServing} kcal</dd></div>
			{/if}
		</dl>

		<div class="recipe__actions">
			<button type="button" class="button button--ghost" onclick={() => window.print()}>
				<span aria-hidden="true">🖨</span> Print recipe
			</button>
		</div>
	</header>

	<div class="recipe__body">
		<aside class="recipe__ingredients">
			<h2>Ingredients</h2>

			<div class="servings" role="group" aria-labelledby="servings-label-{block._uid}">
				<span id="servings-label-{block._uid}" class="servings__label">Servings</span>
				<div class="stepper">
					<button
						type="button"
						aria-label="Fewer servings"
						disabled={servings <= 1}
						onclick={() => setServings(servings - 1)}>−</button
					>
					<input
						type="number"
						inputmode="numeric"
						min="1"
						max={MAX_SERVINGS}
						value={servings}
						aria-label="Number of servings"
						onchange={(e) => setServings(Number(e.currentTarget.value))}
					/>
					<button
						type="button"
						aria-label="More servings"
						disabled={servings >= MAX_SERVINGS}
						onclick={() => setServings(servings + 1)}>+</button
					>
				</div>
			</div>
			<div class="servings__note stack" aria-live="polite">
				<p class:stack--hidden={!scaled} aria-hidden={!scaled}>
					Scaled from {baseServings} to {servings} servings.
					<button
						type="button"
						class="link-button"
						tabindex={scaled ? 0 : -1}
						onclick={() => setServings(baseServings)}>Reset</button
					>
				</p>
				<p class:stack--hidden={scaled} aria-hidden={scaled}>
					Change the servings to scale everything.
				</p>
			</div>

			<ul>
				{#each block.ingredients ?? [] as ingredient (ingredient._uid)}
					<StoryblokBlock block={ingredient} />
				{/each}
			</ul>

			{#if nutrition.length}
				<div class="nutrition">
					<h2>Nutrition</h2>
					<table>
						<thead>
							<tr><th scope="col"></th><th scope="col">Per serving</th><th scope="col">All {servings}</th></tr>
						</thead>
						<tbody>
							{#each nutrition as n (n.key)}
								<tr>
									<th scope="row">{n.label}</th>
									<td>{n.perServing} {n.unit}</td>
									<td>{n.batch.toLocaleString('en-GB')} {n.unit}</td>
								</tr>
							{/each}
						</tbody>
					</table>
					<p class="nutrition__note">Approximate values.</p>
					<!-- Print: the same values on two lines instead of a tall table. -->
					<dl class="nutrition__compact print-only">
						<div>
							<dt>Per serving</dt>
							<dd>{nutrition.map((n) => `${n.label} ${n.perServing} ${n.unit}`).join(' · ')}</dd>
						</div>
						<div>
							<dt>All {servings} servings</dt>
							<dd>{nutrition.map((n) => `${n.label} ${n.batch.toLocaleString('en-GB')} ${n.unit}`).join(' · ')}</dd>
						</div>
					</dl>
				</div>
			{/if}
		</aside>

		<section class="recipe__method">
			<h2>Method</h2>
			<div class="method__note stack" class:method__note--scaled={scaled}>
				<p class:stack--hidden={!scaled} aria-hidden={!scaled}>
					Amounts in bold are scaled for {servings} servings. The prep and cook times above are
					estimates for that amount{#if cookScaling === 'batches'}, cooked in {times.batches}
						{times.batches === 1 ? 'batch' : 'batches'}{/if}. Times in the steps are for each pan, tray
					or batch, so check for doneness rather than relying on the clock.
				</p>
				<p class:stack--hidden={scaled} aria-hidden={scaled}>
					Written for {baseServings} servings. Change the servings to scale the amounts in bold and
					the prep and cook times; times in the steps are for each pan, tray or batch.
				</p>
			</div>
			<ol>
				{#each block.steps ?? [] as step (step._uid)}
					<StoryblokBlock block={step} />
				{/each}
			</ol>

			{#if hasTips}
				<div class="recipe__tips">
					<h2>Tips</h2>
					<StoryblokRichText document={block.tips} />
				</div>
			{/if}
		</section>
	</div>

	<p class="print-only print-footer">
		{block.title} · {servings} servings{#if scaled}{' '}(scaled from {baseServings}){/if} ·
		{page.url.origin}{page.url.pathname}
	</p>
</article>
