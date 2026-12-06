<script lang="ts">
	import '$styles/app.css';
	import type { LayoutProps } from './$types';

	let { children }: LayoutProps = $props();
</script>

<svelte:head>
	<link rel="icon" href="/images/logo-edufinance.png" />
	<title>EduFinance — SMKN 4 Bojonegoro</title>
</svelte:head>

{@render children()}
