<script>
	import { onStoryblokEditorEvent } from '@storyblok/svelte';
	import { StoryblokBlock } from '#lib/storyblok.js';
	import { RESOLVE_RELATIONS } from '#lib/relations.js';
	import { setCatalog } from '#lib/catalog.js';

	let { data } = $props();
	// Resets to the loaded story on navigation, and takes Visual Editor updates in between.
	let story = $derived(data.story);

	setCatalog({
		get story() {
			return story;
		},
		get recipes() {
			return data.recipes;
		},
		get categories() {
			return data.categories;
		},
	});

	$effect(() =>
		onStoryblokEditorEvent(
			(newStory) => {
				// The Visual Editor can send another story's updates, for example after a
				// client-side navigation inside the preview. Only take this page's story.
				if (newStory.id === data.story.id) story = newStory;
			},
			{ resolveRelations: RESOLVE_RELATIONS },
		),
	);

	const title = $derived(story.content?.title || story.content?.name || story.name);
	const description = $derived(story.content?.summary || story.content?.description);
</script>

<svelte:head>
	<title>{story.full_slug === 'home' ? 'Recipe Box' : `${title} · Recipe Box`}</title>
	{#if description}
		<meta name="description" content={description} />
	{/if}
</svelte:head>

<!-- Remount per story, so state such as filters and servings starts fresh on navigation. -->
{#key story.id}
	<StoryblokBlock block={story.content} />
{/key}
