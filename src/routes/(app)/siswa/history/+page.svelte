<script lang="ts">
	import { MyPaymentHistory } from '$features/siswa/bills';
	import type { PageProps } from './$types';

	let { data }: PageProps = $props();
</script>

<svelte:head>
	<title>Riwayat Pembayaran &amp; Kuitansi — Portal Keuangan Siswa EduFinance</title>
</svelte:head>

<MyPaymentHistory user={data.user} />
