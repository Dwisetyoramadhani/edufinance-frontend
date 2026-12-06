import type { CashFlowChartPoint } from '$shared/components/ui/CashFlowChart.svelte';

export interface KepsekDashboardSummary {
	totalBalance: number;
	monthlyIncome: number;
	monthlyExpense: number;
	studentArrears: number;
	periodLabel: string;
}

export interface ApprovedBudgetRealization {
	percentage: number;
	realizedAmount: number;
	allocatedAmount: number;
	pendingCount: number;
}

export interface AdminBudgetProposalItem {
	id: number;
	title: string;
	subtitle: string;
	amount: number;
	status: 'pending' | 'approved' | 'rejected';
	statusLabel: string;
}

export interface ApprovalLogItem {
	id: number;
	dateLabel: string;
	activityName: string;
	proposerName: string;
	approvedBudget: number;
	realizedAmount: number;
	realizedPercentage: number;
	status: 'approved' | 'rejected';
	statusLabel: string;
}

export interface KepsekDashboardData {
	summary: KepsekDashboardSummary;
	budgetRealization: ApprovedBudgetRealization;
	cashFlowRangeLabel: string;
	cashFlow: CashFlowChartPoint[];
	adminProposals: AdminBudgetProposalItem[];
	approvalLogs: ApprovalLogItem[];
}
