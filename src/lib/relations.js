/**
 * Relation fields to resolve, as `component.field`. Shared by the server fetch and the
 * Visual Editor bridge, so live edits keep the same resolved relations.
 */
export const RESOLVE_RELATIONS = ['recipe_list.recipes', 'featured_recipe.recipe', 'recipe.category'];
