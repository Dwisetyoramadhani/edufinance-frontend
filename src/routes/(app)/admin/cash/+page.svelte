<script lang="ts">
	import { CashPage } from '$features/admin/cash';
	import type { PageProps } from './$types';

	let { data }: PageProps = $props();
</script>

<svelte:head>
	<title>Buku Kas Sekolah — EduFinance SMKN 4 Bojonegoro</title>
</svelte:head>

<CashPage role={data.user.role} />
