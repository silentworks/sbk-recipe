import { defineStoryblokBlocks } from '@storyblok/svelte';
import Category from './Category.svelte';
import Feature from './Feature.svelte';
import FeaturedRecipe from './FeaturedRecipe.svelte';
import Grid from './Grid.svelte';
import Ingredient from './Ingredient.svelte';
import Page from './Page.svelte';
import Recipe from './Recipe.svelte';
import RecipeList from './RecipeList.svelte';
import RecipeStep from './RecipeStep.svelte';
import Teaser from './Teaser.svelte';

/** Register every block component here, keyed by its technical name in Storyblok. */
export const { StoryblokBlock } = defineStoryblokBlocks(() => ({
	components: {
		teaser: Teaser,
		feature: Feature,
		grid: Grid,
		page: Page,
		recipe: Recipe,
		recipe_list: RecipeList,
		recipe_step: RecipeStep,
		ingredient: Ingredient,
		featured_recipe: FeaturedRecipe,
		category: Category,
	},
}));
