<script lang="ts">
	import CashFlowChart from '$shared/components/ui/CashFlowChart.svelte';
	import { KEPSEK_DASHBOARD_MOCK } from '../api/getKepsekDashboard.mock';
	import BudgetRealizationSummary from './BudgetRealizationSummary.svelte';
	import BudgetProposalsCard from './BudgetProposalsCard.svelte';
	import ApprovalLogsTable from './ApprovalLogsTable.svelte';

	const dashboard = KEPSEK_DASHBOARD_MOCK;
</script>

<div class="space-y-5">
	<BudgetRealizationSummary
		summary={dashboard.summary}
		budgetRealization={dashboard.budgetRealization}
	/>

	<section class="grid grid-cols-1 gap-5 lg:grid-cols-12">
		<div class="flex flex-col lg:col-span-7">
			<div class="flex-1 [&>div]:h-full">
				<CashFlowChart
					title="Tren Pemasukan & Pengeluaran Sekolah"
					rangeLabel={dashboard.cashFlowRangeLabel}
					data={dashboard.cashFlow}
				/>
			</div>
		</div>

		<div class="flex flex-col lg:col-span-5">
			<div class="flex-1 [&>div]:h-full">
				<BudgetProposalsCard items={dashboard.adminProposals} />
			</div>
		</div>
	</section>

	<ApprovalLogsTable logs={dashboard.approvalLogs} />
</div>
