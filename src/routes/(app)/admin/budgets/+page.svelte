<script lang="ts">
	import { BudgetsPage } from '$features/admin/budgets';
	import type { PageProps } from './$types';

	let { data }: PageProps = $props();
</script>

<svelte:head>
	<title>Manajemen Anggaran Kegiatan — EduFinance SMKN 4 Bojonegoro</title>
</svelte:head>

<BudgetsPage role={data.user.role} />
