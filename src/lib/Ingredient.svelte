<script>
	import { formatQuantity } from '#lib/scale.js';
	import { getServingScale } from '#lib/servings.js';

	let { block, editable } = $props();
	const scale = getServingScale();

	const quantity = $derived(Number(block.quantity));
	// No quantity ("to taste", "pinch"): show the unit as written and never scale it.
	const amount = $derived(
		quantity > 0 ? formatQuantity(quantity * scale.factor, block.unit ?? '') : null,
	);
</script>

<li class="ingredient" {...editable}>
	<span class="ingredient__amount" class:ingredient__amount--scaled={amount && scale.factor !== 1}>
		{#if amount}{amount.amount}{#if amount.unit}&nbsp;{amount.unit}{/if}{:else}{block.unit ?? ''}{/if}
	</span>
	<span class="ingredient__name">
		{block.name}{#if block.note}<span class="ingredient__note">, {block.note}</span>{/if}
	</span>
</li>
