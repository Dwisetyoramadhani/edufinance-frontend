<script lang="ts">
	import { AdminDashboard } from '$features/admin/dashboard';
	import type { PageProps } from './$types';

	let { data }: PageProps = $props();
</script>

<svelte:head>
	<title>Dashboard Keuangan — EduFinance SMKN 4 Bojonegoro</title>
</svelte:head>

<AdminDashboard role={data.user.role} />
