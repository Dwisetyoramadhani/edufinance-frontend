<script lang="ts">
	import type { UserRole } from '$shared/types/role.type';
	import { ADMIN_DASHBOARD_MOCK } from '../api/dashboard.mock';
	import SummaryCards from './SummaryCards.svelte';
	import CashFlowChart from './CashFlowChart.svelte';
	import PendingApprovalsCard from './PendingApprovalsCard.svelte';
	import RecentTransactionsCard from './RecentTransactionsCard.svelte';
	import ActiveArrearsCard from './ActiveArrearsCard.svelte';

	interface Props {
		role: UserRole;
	}

	let { role }: Props = $props();

	const dashboard = ADMIN_DASHBOARD_MOCK;
</script>

<div class="space-y-5">
	<!-- Row 1: Hero Saldo Kas + Realisasi Anggaran -->
	<SummaryCards
		summary={dashboard.summary}
		budgetRealization={dashboard.budgetRealization}
		{role}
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
