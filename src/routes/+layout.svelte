<script>
	import '../app.css';

	let { children } = $props();
	const currentYear = new Date().getFullYear();
</script>

<header class="site-header">
	<a class="brand" href="/">Recipe Box</a>
	<nav aria-label="Main">
		<a href="/">Home</a>
		<a href="/recipes">All recipes</a>
	</nav>
</header>

{@render children()}

<footer class="site-footer">All rights reserved © {currentYear}</footer>
