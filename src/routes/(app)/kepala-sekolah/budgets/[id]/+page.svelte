<script lang="ts">
	import { page } from '$app/state';
	import { KepsekBudgetsPage } from '$features/kepala-sekolah/budgets';

	let selectedId = $derived(Number(page.params.id) || null);
</script>

<svelte:head>
	<title>Detail Persetujuan Ajuan — EduFinance SMKN 4 Bojonegoro</title>
</svelte:head>

<KepsekBudgetsPage initialSelectedId={selectedId} />
