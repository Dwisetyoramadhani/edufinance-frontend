<script lang="ts">
	import { MyBillList } from '$features/siswa/bills';
	import type { PageProps } from './$types';

	let { data }: PageProps = $props();
</script>

<svelte:head>
	<title>Tagihan Saya — Portal Keuangan Siswa EduFinance</title>
</svelte:head>

<MyBillList user={data.user} />
