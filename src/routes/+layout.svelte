<script lang="ts">
	import './layout.css';
	import logoEduFinance from '#lib/assets/logo-edufinance.png';
	import type { LayoutProps } from './$types';

	let { children }: LayoutProps = $props();
</script>

<svelte:head>
	<link rel="icon" href={logoEduFinance} />
	<title>EduFinance — SMKN 4 Bojonegoro</title>
</svelte:head>

{@render children()}
