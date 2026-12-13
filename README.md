# Recipe Box

A recipe website built with [SvelteKit](https://svelte.dev/docs/kit) and [Storyblok](https://www.storyblok.com) as a headless CMS. Editors manage recipes, categories and the homepage in Storyblok; the site renders them and lets readers search, filter and scale recipes to the number of people they're cooking for.

The project started from the [Storyblok Svelte blueprint](https://github.com/storyblok/blueprint-core-svelte) and uses [`@storyblok/svelte`](https://storyblok.com/docs/libraries/js/svelte-sdk) with Svelte 5.

## Features

- **Homepage** with a featured recipe and a list of the recipes marked _Show on homepage_.
- **All Recipes page** (`/recipes`) listing every recipe.
- **Search and filters**: search titles, summaries, ingredients and tags; filter by category, difficulty and total time (30 min or less, 30 min – 1 hr, 1 – 2 hrs, over 2 hrs); sort by name or quickest. Filters are kept in the URL, so a filtered view can be shared.
- **Category pages** (for example `/categories/baking`) listing the recipes in each category.
- **Servings scaler** on every recipe. Changing the servings updates:
  - ingredient quantities, as kitchen fractions (½, ¾) or sensibly rounded metric amounts (switching between g/kg and ml/litres);
  - quantities written into the method, such as the number of ramekins;
  - nutrition totals for the whole batch;
  - estimated prep, cook and total times, with the original times shown alongside.

  The chosen servings are kept in the URL (`?serves=8`).
- **Print layout** sized for A4: ingredients, then method, then nutrition, without the site header or photo. It prints at the servings currently chosen.
- **Visual Editor** live preview, including resolved relations (featured recipe, recipe lists and categories).

## Getting started

### Set up the Storyblok project

The Storyblok space was created with [Claude Code](https://claude.com/claude-code) and the [Storyblok MCP server](https://www.storyblok.com/docs). To create your own, connect the Storyblok MCP server to Claude Code and give it these prompts in order:

1. > Create a recipe project with Storyblok that has a main recipe listing page and a detail section for each recipe listed. Only give it 3 recipes for now and fill with some content. Create all this using the Storyblok mcp server.

2. When asked which region the Storyblok space is in, answer with your region:

   > EU

3. > Yes let the listing be at the site root. And for the hero images use royalty free images from the internet.

This creates the space with a listing page and three recipes. The categories, the extra recipes and the other fields this site uses were added by later prompts, listed in [AI.md](AI.md).

### Run the site

Requires Node.js 22.17 or later.

```sh
npm install
cp .env.example .env
```

Fill in `.env`:

```sh
STORYBLOK_DELIVERY_API_TOKEN=<your space's preview access token>
STORYBLOK_REGION=eu
```

Copy the preview token from **Settings > Access Tokens** in your Storyblok space, and set the region your space was created in (`eu`, `us`, `ca`, `ap` or `cn`). The preview token is needed because the site loads draft content, so editors see changes before they publish. Never commit `.env`.

Run the development server:

```sh
npm run dev
```

The site is served at https://localhost:5173. It runs over HTTPS (through `vite-plugin-mkcert`) because the Storyblok Visual Editor requires it; the first run creates a local certificate.

> [!NOTE]
> The site renders whatever is in the Storyblok space it is connected to. A new, empty space needs the components and content described below before the recipe pages will work; see [Set up the Storyblok project](#set-up-the-storyblok-project).

### Connect the Visual Editor

1. In your space, go to **Settings > Visual Editor** and set the default environment to `https://localhost:5173/`.
2. Open the **Home** story, click **Config** and set the **Real path** to `/`.

Changes you make in the editor appear in the preview as you type.

### Build

```sh
npm run build
npm run preview
```

The project uses `@sveltejs/adapter-auto` and includes `netlify.toml` and `vercel.json`, so it deploys to Netlify or Vercel as is. For another host, swap in the [matching adapter](https://svelte.dev/docs/kit/adapters). Set `STORYBLOK_DELIVERY_API_TOKEN` and `STORYBLOK_REGION` in the host's environment variables.

## Content model

Content lives in three places in the space:

| Path            | Content                                                  |
| --------------- | -------------------------------------------------------- |
| `home`          | The homepage (`page`), served at `/`                     |
| `recipes/`      | One `recipe` story per recipe, plus the All Recipes page |
| `categories/`   | One `category` story per category                        |

### Components

| Component         | Type        | Fields                                                                                                                                                                                                                                                                                 |
| ----------------- | ----------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `page`            | Content type | `body`: blocks                                                                                                                                                                                                                                                                       |
| `recipe`          | Content type | **Content:** `title`, `summary`, `image`, `category` (a category story), `difficulty` (easy, medium or hard), `prep_time`, `cook_time` and `servings` (numbers), `show_on_homepage`. **Ingredients & Method:** `ingredients`, `steps`, `tips` (rich text). **Nutrition:** `calories`, `protein`, `carbs`, `fat`, per serving. **Scaling:** `cook_scaling`, `batch_time`. |
| `category`        | Content type | `name`, `icon` (an emoji), `description`, `cook_scaling` (the default for its recipes)                                                                                                                                                                                              |
| `ingredient`      | Nested      | `quantity` (number), `unit`, `name`, `note`                                                                                                                                                                                                                                            |
| `recipe_step`     | Nested      | `title`, `instruction`                                                                                                                                                                                                                                                                 |
| `recipe_list`     | Nested      | `headline`, `intro`, `show_all`, `homepage_only`, `show_filters`, `recipes` (hand-picked recipe stories)                                                                                                                                                                              |
| `featured_recipe` | Nested      | `label`, `recipe`, `blurb`, `cta_label`                                                                                                                                                                                                                                                |

A `recipe_list` shows, in order of precedence: every recipe (`show_all`), the recipes with _Show on homepage_ ticked (`homepage_only`), or the recipes picked in `recipes`. Times are in minutes.

### Writing recipes that scale

- **Ingredients.** Put the amount in `quantity` and the unit in `unit` (`g`, `kg`, `ml`, `litres`, `tsp`, `tbsp`, `cloves` …). Leave `quantity` empty for amounts that shouldn't scale, such as "to taste" or "pinch", and put those words in `unit`.
- **Quantities in the method.** Wrap a number in double square brackets to scale it with the servings: `Butter [[4]] ramekins` or `add [[60 ml]] of the pasta water`. A bare number is rounded to a whole number; a number with a unit is formatted like an ingredient. Other text, including cooking times in the steps, is left as written.
- **Times.** Prep time grows more slowly than the quantity (twice the food is about 1.5× the prep). How cook time changes is set with **Cook time when servings change**:

  | Setting             | Use for                               | Effect                                                  |
  | ------------------- | ------------------------------------- | ------------------------------------------------------- |
  | Stays the same      | Roasts, one tray of bakes, chilling   | Cook time does not change                               |
  | Grows a little      | Soups, stews, curries, pasta          | A bigger pot takes longer to heat (doubling ≈ +20%)     |
  | Cooked in batches   | Pancakes, cookies, pizzas             | Each extra batch adds _Minutes per extra batch_         |

  Set a default on each category; a recipe's own setting overrides it. With neither, the cook time stays the same. The results are estimates, so check the numbers when you add a recipe.

## Project structure

```
src/
├── app.css                       Site styles, including the print stylesheet
├── routes/
│   ├── +layout.svelte            Header, footer
│   └── [...slug]/
│       ├── +page.server.js       Loads the story for the path (`home` for `/`), plus the
│       │                         category list and, where needed, every recipe
│       └── +page.svelte          Renders the story; Visual Editor live updates
└── lib/
    ├── storyblok.js              Registers each Storyblok component with its Svelte component
    ├── server/storyblok.js       Content Delivery API client (server only)
    ├── relations.js              Relation fields resolved for each story
    ├── catalog.js                Shares the recipe and category lists with every block
    ├── Recipe.svelte             Recipe page: servings, scaled times, nutrition, print
    ├── RecipeList.svelte         `recipe_list` block
    ├── RecipeBrowser.svelte      Search, filters and results grid
    ├── RecipeCard.svelte         Recipe card used in lists
    ├── FeaturedRecipe.svelte     `featured_recipe` block
    ├── Category.svelte           Category page
    ├── Ingredient.svelte         Scaled ingredient line
    ├── RecipeStep.svelte         Method step with scaled `[[…]]` quantities
    ├── scale.js                  Quantity scaling and formatting
    ├── timing.js                 Prep and cook time estimates
    ├── servings.js               Shares the scale factor with ingredients and steps
    ├── recipe.js                 Image URLs, labels, time formatting, filter options
    └── url.js                    Keeps filters and servings in the query string
```

To add a new block type, create its Svelte component in `src/lib` and register it in `src/lib/storyblok.js` under the component's technical name in Storyblok.

## Photo credits

Recipe photos are from [Unsplash](https://unsplash.com) and used under the [Unsplash License](https://unsplash.com/license). Each photographer is credited in the image's copyright field in Storyblok, which the recipe page shows under the photo.

## Resources

- [Storyblok documentation](https://www.storyblok.com/docs)
- [`@storyblok/svelte` reference](https://storyblok.com/docs/libraries/js/svelte-sdk)
- [Storyblok Svelte guide](https://storyblok.com/docs/guides/svelte)
- [SvelteKit documentation](https://svelte.dev/docs/kit)
