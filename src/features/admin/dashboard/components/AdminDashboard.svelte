<script lang="ts">
	import CashFlowChart from '$shared/components/ui/CashFlowChart.svelte';
	import type { UserRole } from '$shared/types/role.type';
	import { ADMIN_DASHBOARD_MOCK } from '../api/getAdminDashboard.mock';
	import SummaryCards from './SummaryCards.svelte';
	import PendingApprovalsCard from './PendingApprovalsCard.svelte';
	import RecentTransactionsCard from './RecentTransactionsCard.svelte';
	import ActiveArrearsCard from './ActiveArrearsCard.svelte';

	interface Props {
		role: UserRole;
	}

	let { role }: Props = $props();

	const dashboard = ADMIN_DASHBOARD_MOCK;
</script>

<div class="space-y-4 sm:space-y-5">
	<SummaryCards
		summary={dashboard.summary}
		budgetRealization={dashboard.budgetRealization}
		{role}
	/>

	<section class="grid grid-cols-1 gap-4 2xl:grid-cols-12 2xl:gap-5">
		<div class="flex flex-col 2xl:col-span-7">
			<div class="flex-1 [&>div]:h-full">
				<CashFlowChart rangeLabel={dashboard.cashFlowRangeLabel} data={dashboard.cashFlow} />
			</div>
		</div>

		<div class="flex flex-col 2xl:col-span-5">
			<div class="flex-1 [&>div]:h-full">
				<PendingApprovalsCard items={dashboard.pendingBudgets} />
			</div>
		</div>
	</section>

	<section class="grid grid-cols-1 gap-4 2xl:grid-cols-12 2xl:gap-5">
		<div class="flex flex-col 2xl:col-span-7">
			<div class="flex-1 [&>div]:h-full">
				<RecentTransactionsCard transactions={dashboard.recentTransactions} />
			</div>
		</div>

		<div class="flex flex-col 2xl:col-span-5">
			<div class="flex-1 [&>div]:h-full">
				<ActiveArrearsCard items={dashboard.activeArrears} />
			</div>
		</div>
	</section>
</div>
