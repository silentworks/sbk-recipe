# AI prompts

This project was built with [Claude Code](https://claude.com/claude-code), using the [Storyblok MCP server](https://www.storyblok.com/docs) to create the Storyblok space's components and content. These are the prompts used, in order and word for word. Nothing in the project was rewritten by hand.

## 1. Storyblok space and content

> Create a recipe project with Storyblok that has a main recipe listing page and a detail section for each recipe listed. Only give it 3 recipes for now and fill with some content. Create all this using the Storyblok mcp server.

When asked which region the Storyblok space is in, the answer was:

> EU

> Yes let the listing be at the site root. And for the hero images use royalty free images from the internet.

## 2. Frontend

> Now create a frontent using the storyblok svelte starter from the quickstart. The project should be in the directory the agent is running in now.

## 3. More recipes, categories, search, filters and servings

> Add 20 more recipes to the project and also update it to have a featured recipe section on the homepage. Also create categories for these recipes and provide a search and filter for the project. I should be able to filter by difficulty and total time along with category. The recipe detail page should allow me to customize the serving and update the ingredients automatically along with any other information related to this.

## 4. Homepage and All Recipes page

> Change the All Recipes page to show all recipes and the homepage to only show if there is a show on homepage checkbox checked.

## 5. Development server

> Stop the development server and start it again.

## 6. Servings bug fix

> The servings button is freezing the website when I try to increase it. Look into what is causing this and report back to me and fix it.

## 7. Scaling prep and cook times

> It would seem the prep, cook and total time doesn't change when the servings change. This seems incorrect to me as if the recipe increases then these times would change too.

## 8. Print page and layout shift

> Create a printer friendly page for the recipe details. Also fix the layout shift that happenes when the servings is increased and the info banner is shown below Method and the was times show below the current new time.

> The print version of the page should render correctly on an A4 page and the layout should show the ingredients first then the method followed by nutrition last. The website name doesn't need to be included on this page and the photo of the recipe doesn't need to show either.

## 9. Git and README

> Create the initial commit for the recipe project into git and push to the repository

> Update the README to describe this project

> Yes commit and push to main

## 10. This file

> Write all the prompts that are used to create these projects instead of the ai.md file.
