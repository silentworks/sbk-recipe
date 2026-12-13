<script>
	import { scaleTokens } from '#lib/scale.js';
	import { getServingScale } from '#lib/servings.js';

	let { block, editable } = $props();
	const scale = getServingScale();

	// `[[4]]` and `[[200 ml]]` in the instruction follow the chosen servings.
	const parts = $derived(scaleTokens(block.instruction, scale.factor));
</script>

<li class="step" {...editable}>
	{#if block.title}<h3>{block.title}</h3>{/if}
	<p>
		{#each parts as part, i (i)}{#if part.scaled}<strong class="scaled">{part.text}</strong>{:else}{part.text}{/if}{/each}
	</p>
</li>
