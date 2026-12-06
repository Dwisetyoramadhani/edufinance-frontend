<script lang="ts">
	import { PaymentsPage } from '$features/admin/payments';
	import type { PageProps } from './$types';

	let { data }: PageProps = $props();
</script>

<svelte:head>
	<title>Pembayaran &amp; Tagihan Siswa — EduFinance SMKN 4 Bojonegoro</title>
</svelte:head>

<PaymentsPage cashierName={data.user.fullName} />
