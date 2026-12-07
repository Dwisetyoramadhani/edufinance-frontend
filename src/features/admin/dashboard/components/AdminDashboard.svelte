<script lang="ts">
	import { onMount } from 'svelte';
	import { apiGet } from '$shared/lib/api-client';
	import CashFlowChart from '$shared/components/ui/CashFlowChart.svelte';
	import type { UserRole } from '$shared/types/role.type';
	import type { CashFlowChartPoint } from '$shared/types/transaction.type';
	import type { AdminDashboardData } from '../types/admin-dashboard.type';
	import SummaryCards from './SummaryCards.svelte';
	import PendingApprovalsCard from './PendingApprovalsCard.svelte';
	import RecentTransactionsCard from './RecentTransactionsCard.svelte';
	import ActiveArrearsCard from './ActiveArrearsCard.svelte';

	interface Props {
		role: UserRole;
	}

	let { role }: Props = $props();

	let dashboard = $state<AdminDashboardData | null>(null);
	let isLoading = $state(true);
	let loadError = $state<string | null>(null);

	const asNumber = (value: number | string) => Number(value) || 0;
	const currentPeriod = new Date().toISOString().slice(0, 7);
	const monthNames = new Intl.DateTimeFormat('id-ID', { month: 'long', year: 'numeric', timeZone: 'UTC' });

	async function loadDashboard() {
		isLoading = true;
		loadError = null;
		try {
			const [summary, realization, flow, queue, transactions, arrears] = await Promise.all([
				apiGet<{
					cash_balance: number | string;
					monthly_income: number | string;
					monthly_expense: number | string;
					active_arrears: number;
				}>(`/api/dashboard/summary?period=${currentPeriod}`),
				apiGet<{
					percentage: number | string;
					used_amount: number | string;
					ceiling_amount: number | string;
				}>(`/api/dashboard/budget-realization?period=${currentPeriod}`),
				apiGet<Array<{ month: string; income_millions: number | string; expense_millions: number | string }>>(
					`/api/dashboard/cashflow?months=6&end_period=${currentPeriod}`
				),
				apiGet<Array<{ budget_id: number; activity_name: string; unit_name: string; period: string; proposed_amount: number | string; status: string }>>(
					'/api/budgets'
				),
				apiGet<Array<{ id: number; date: string; description: string; category_name: string; direction: string; amount: number | string }>>(
					'/api/transactions/recent?limit=5'
				),
				apiGet<Array<{ bill_id: number; student_name: string; class_name: string; subtitle: string; amount: number | string; status: string }>>(
					'/api/bills/active-arrears?limit=100'
				)
			]);
			const flowStart = new Date(Date.UTC(Number(currentPeriod.slice(0, 4)), Number(currentPeriod.slice(5, 7)) - 6, 1));
			const cashFlow: CashFlowChartPoint[] = flow.map((item, index) => {
				const monthDate = new Date(Date.UTC(flowStart.getUTCFullYear(), flowStart.getUTCMonth() + index, 1));
				return {
					month: item.month,
					fullMonth: monthNames.format(monthDate),
					incomeMillions: asNumber(item.income_millions),
					expenseMillions: asNumber(item.expense_millions),
					isCurrent: index === flow.length - 1
				};
			});
			const allActiveArrears = arrears.map((item) => ({
				id: item.bill_id,
				studentName: item.student_name,
				studentClass: item.class_name,
				detail: item.subtitle,
				remainingAmount: asNumber(item.amount),
				status: item.status === 'overdue' ? 'overdue' as const : 'installment' as const,
				statusLabel: item.status === 'overdue' ? 'Menunggak' : 'Cicilan'
			}));
			const pendingQueue = queue
				.filter((item) => item.status === 'pending' || item.status === 'submitted')
				.slice(0, 4);
			dashboard = {
				academicPeriod: '',
				summary: {
					totalBalance: asNumber(summary.cash_balance),
					monthlyIncome: asNumber(summary.monthly_income),
					monthlyExpense: asNumber(summary.monthly_expense),
					activeArrears: allActiveArrears.reduce((total, item) => total + item.remainingAmount, 0),
					periodLabel: monthNames.format(new Date(`${currentPeriod}-01T00:00:00Z`)),
					auditTrailActive: true
				},
				budgetRealization: {
					percentage: asNumber(realization.percentage),
					usedAmount: asNumber(realization.used_amount),
					allocatedAmount: asNumber(realization.ceiling_amount)
				},
				cashFlowRangeLabel: `${cashFlow[0]?.fullMonth ?? ''} – ${cashFlow.at(-1)?.fullMonth ?? ''} (dalam jutaan Rupiah)`,
				cashFlow,
				pendingBudgets: pendingQueue.map((item) => ({
					id: item.budget_id,
					title: item.activity_name,
					subtitle: `${item.unit_name} • Periode ${item.period}`,
					amount: asNumber(item.proposed_amount),
					status: 'pending' as const,
					statusLabel: 'Menunggu Kepsek'
				})),
				recentTransactions: transactions.map((item) => ({
					id: item.id,
					dateLabel: new Intl.DateTimeFormat('id-ID', { day: '2-digit', month: 'short' }).format(new Date(item.date)),
					description: item.description,
					type: item.direction === 'in' ? 'income' as const : 'expense' as const,
					categoryLabel: item.category_name,
					amount: asNumber(item.amount)
				})),
				activeArrears: allActiveArrears.slice(0, 5)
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
		Memuat data dashboard…
	</div>
{:else if loadError}
	<div role="alert" class="rounded-2xl border border-rose-200 bg-rose-50 p-5 text-sm text-rose-800">
		{loadError}
		<button type="button" onclick={loadDashboard} class="ml-2 font-bold underline">Coba lagi</button>
	</div>
{:else if dashboard}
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
{/if}
