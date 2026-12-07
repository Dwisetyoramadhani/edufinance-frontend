<script lang="ts">
	import { onMount } from 'svelte';
	import { apiGet } from '$shared/lib/api-client';
	import CashFlowChart from '$shared/components/ui/CashFlowChart.svelte';
	import { formatFullDate } from '$shared/utils/format-date';
	import { getCurrentPeriod } from '$shared/utils/period-options';
	import type { CashFlowChartPoint } from '$shared/types/transaction.type';
	import type { KepsekDashboardData } from '../types/kepsek-dashboard.type';
	import BudgetRealizationSummary from './BudgetRealizationSummary.svelte';
	import BudgetProposalsCard from './BudgetProposalsCard.svelte';
	import ApprovalLogsTable from './ApprovalLogsTable.svelte';

	let dashboard = $state<KepsekDashboardData | null>(null);
	let isLoading = $state(true);
	let loadError = $state<string | null>(null);

	const asNumber = (value: number | string) => Number(value) || 0;
	const currentPeriod = getCurrentPeriod();
	const monthNames = new Intl.DateTimeFormat('id-ID', {
		month: 'long',
		year: 'numeric',
		timeZone: 'UTC'
	});

	interface BackendSummary {
		cash_balance: number | string;
		monthly_income: number | string;
		monthly_expense: number | string;
		active_arrears: number;
		active_arrears_amount: number | string;
		pending_budgets_count: number;
	}

	interface BackendRealization {
		percentage: number | string;
		used_amount: number | string;
		ceiling_amount: number | string;
	}

	interface BackendCashflowPoint {
		month: string;
		income_millions: number | string;
		expense_millions: number | string;
	}

	interface BackendBudget {
		budget_id: number;
		unit_name: string;
		activity_name: string;
		period: string;
		proposed_amount: number | string;
		realized_amount: number | string;
		realization_pct: number | string;
		status: string;
		proposer_name: string;
	}

	interface BackendApprovalLog {
		approval_id: number;
		budget_id: number;
		activity_name: string;
		unit_name: string;
		period: string;
		proposer_name: string;
		approver_name: string;
		decision: string;
		notes: string | null;
		approved_at: string;
		proposed_amount: number | string;
		realized_amount: number | string;
		realization_pct: number | string;
	}

	async function loadDashboard() {
		isLoading = true;
		loadError = null;
		try {
			const [summary, realization, flow, budgets, approvals] = await Promise.all([
				apiGet<BackendSummary>(`/api/dashboard/summary?period=${currentPeriod}`),
				apiGet<BackendRealization>('/api/dashboard/budget-realization?period=all'),
				apiGet<BackendCashflowPoint[]>(
					`/api/dashboard/cashflow?months=6&end_period=${currentPeriod}`
				),
				apiGet<BackendBudget[]>('/api/budgets'),
				apiGet<BackendApprovalLog[]>('/api/budgets/approvals?limit=10')
			]);

			const flowStart = new Date(
				Date.UTC(Number(currentPeriod.slice(0, 4)), Number(currentPeriod.slice(5, 7)) - 6, 1)
			);
			const cashFlow: CashFlowChartPoint[] = flow.map((item, index) => {
				const monthDate = new Date(
					Date.UTC(flowStart.getUTCFullYear(), flowStart.getUTCMonth() + index, 1)
				);
				return {
					month: item.month,
					fullMonth: monthNames.format(monthDate),
					incomeMillions: asNumber(item.income_millions),
					expenseMillions: asNumber(item.expense_millions),
					isCurrent: index === flow.length - 1
				};
			});

			const sortedBudgets = [...budgets].sort((a, b) => {
				const aPending = a.status === 'pending' || a.status === 'submitted' ? 0 : 1;
				const bPending = b.status === 'pending' || b.status === 'submitted' ? 0 : 1;
				return aPending - bPending;
			});

			dashboard = {
				summary: {
					totalBalance: asNumber(summary.cash_balance),
					monthlyIncome: asNumber(summary.monthly_income),
					monthlyExpense: asNumber(summary.monthly_expense),
					studentArrears: asNumber(summary.active_arrears_amount),
					periodLabel: monthNames.format(new Date(`${currentPeriod}-01T00:00:00Z`))
				},
				budgetRealization: {
					percentage: Math.round(asNumber(realization.percentage)),
					realizedAmount: asNumber(realization.used_amount),
					allocatedAmount: asNumber(realization.ceiling_amount),
					pendingCount: summary.pending_budgets_count
				},
				cashFlowRangeLabel: `${cashFlow[0]?.fullMonth ?? ''} – ${cashFlow.at(-1)?.fullMonth ?? ''} (dalam jutaan Rupiah)`,
				cashFlow,
				adminProposals: sortedBudgets.slice(0, 4).map((item) => {
					const status: 'pending' | 'approved' | 'rejected' =
						item.status === 'approved'
							? 'approved'
							: item.status === 'rejected'
								? 'rejected'
								: 'pending';
					const pct = Math.round(asNumber(item.realization_pct));
					return {
						id: item.budget_id,
						title: item.activity_name,
						subtitle:
							status === 'approved'
								? `${item.unit_name} • Realisasi ${pct}%`
								: `${item.unit_name} • Periode ${item.period}`,
						amount: asNumber(item.proposed_amount),
						status,
						statusLabel:
							status === 'approved'
								? 'Disetujui'
								: status === 'rejected'
									? 'Ditolak'
									: 'Menunggu'
					};
				}),
				approvalLogs: approvals.map((log) => ({
					id: log.approval_id,
					dateLabel: formatFullDate(log.approved_at),
					activityName: `${log.activity_name} (${log.unit_name})`,
					proposerName: log.proposer_name,
					approvedBudget: asNumber(log.proposed_amount),
					realizedAmount: asNumber(log.realized_amount),
					realizedPercentage: Math.round(asNumber(log.realization_pct)),
					status: log.decision === 'approved' ? 'approved' : 'rejected',
					statusLabel: log.decision === 'approved' ? 'Disetujui' : 'Ditolak'
				}))
			};
		} catch (error) {
			loadError = error instanceof Error ? error.message : 'Gagal mengambil data dashboard.';
		} finally {
			isLoading = false;
		}
	}

	onMount(() => void loadDashboard());
</script>

{#if isLoading}
	<div class="rounded-2xl border border-slate-200 bg-white p-8 text-center text-sm text-slate-500">
		Memuat data dashboard Kepala Sekolah…
	</div>
{:else if loadError}
	<div
		role="alert"
		class="flex items-center justify-between gap-3 rounded-2xl border border-rose-200 bg-rose-50 p-5 text-sm text-rose-800"
	>
		<span>{loadError}</span>
		<button type="button" onclick={() => void loadDashboard()} class="shrink-0 font-bold underline">
			Coba lagi
		</button>
	</div>
{:else if dashboard}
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
{/if}
