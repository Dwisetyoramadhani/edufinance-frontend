<script lang="ts">
	import SummaryCards from '#lib/features/dashboard/SummaryCards.svelte';
	import CashFlowChart from '#lib/features/dashboard/CashFlowChart.svelte';
	import PendingApprovalsCard from '#lib/features/dashboard/PendingApprovalsCard.svelte';
	import RecentTransactionsCard from '#lib/features/dashboard/RecentTransactionsCard.svelte';
	import ActiveArrearsCard from '#lib/features/dashboard/ActiveArrearsCard.svelte';
	import { ADMIN_DASHBOARD_MOCK } from '#lib/features/dashboard/dashboard.mock.ts';
	import type { PageProps } from './$types';

	let { data }: PageProps = $props();

	const dashboard = ADMIN_DASHBOARD_MOCK;
</script>

<svelte:head>
	<title>Dashboard Keuangan — EduFinance SMKN 4 Bojonegoro</title>
</svelte:head>

<div class="space-y-5">
	<!-- Row 1: Hero Saldo Kas + Realisasi Anggaran -->
	<SummaryCards
		summary={dashboard.summary}
		budgetRealization={dashboard.budgetRealization}
		role={data.user.role}
	/>

	<!-- Row 2: Grafik Arus Kas (6 Bulan) + Menunggu Persetujuan -->
	<section class="grid grid-cols-1 gap-5 lg:grid-cols-12">
		<div class="flex flex-col lg:col-span-7">
			<div class="flex-1 [&>div]:h-full">
				<CashFlowChart rangeLabel={dashboard.cashFlowRangeLabel} data={dashboard.cashFlow} />
			</div>
		</div>

		<div class="flex flex-col lg:col-span-5">
			<div class="flex-1 [&>div]:h-full">
				<PendingApprovalsCard items={dashboard.pendingBudgets} />
			</div>
		</div>
	</section>

	<!-- Row 3: Transaksi Kas & Pembayaran Terbaru + Tunggakan & Cicilan Aktif -->
	<section class="grid grid-cols-1 gap-5 lg:grid-cols-12">
		<div class="flex flex-col lg:col-span-7">
			<div class="flex-1 [&>div]:h-full">
				<RecentTransactionsCard transactions={dashboard.recentTransactions} />
			</div>
		</div>

		<div class="flex flex-col lg:col-span-5">
			<div class="flex-1 [&>div]:h-full">
				<ActiveArrearsCard items={dashboard.activeArrears} />
			</div>
		</div>
	</section>
</div>
