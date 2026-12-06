<script lang="ts">
	import { page } from '$app/state';
	import { StudentBillCheckout } from '$features/siswa/bills';
	import type { PageProps } from './$types';

	let { data }: PageProps = $props();

	let billId = $derived(Number(page.params.billId) || 2);
</script>

<svelte:head>
	<title>Pembayaran Tagihan — Portal Keuangan Siswa EduFinance</title>
</svelte:head>

<StudentBillCheckout {billId} user={data.user} />
