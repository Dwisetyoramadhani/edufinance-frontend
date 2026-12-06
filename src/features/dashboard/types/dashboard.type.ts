export interface DashboardSummary {
	totalBalance: number;
	monthlyIncome: number;
	monthlyExpense: number;
	activeArrears: number;
	periodLabel: string;
	auditTrailActive: boolean;
}

export interface BudgetRealizationSummary {
	percentage: number;
	usedAmount: number;
	allocatedAmount: number;
}

export interface CashFlowPoint {
	month: string;
	fullMonth: string;
	incomeMillions: number;
	expenseMillions: number;
	isCurrent?: boolean;
}

export type BudgetItemStatus = 'pending' | 'approved' | 'rejected';

export interface PendingBudgetItem {
	id: number;
	title: string;
	subtitle: string;
	amount: number;
	status: BudgetItemStatus;
	statusLabel: string;
}

export interface RecentTransaction {
	id: number;
	dateLabel: string;
	description: string;
	type: 'income' | 'expense';
	categoryLabel: string;
	amount: number;
}

export type ArrearStatus = 'overdue' | 'installment';

export interface ActiveArrearItem {
	id: number;
	studentName: string;
	studentClass: string;
	detail: string;
	remainingAmount: number;
	status: ArrearStatus;
	statusLabel: string;
}

export interface AdminDashboardData {
	academicPeriod: string;
	summary: DashboardSummary;
	budgetRealization: BudgetRealizationSummary;
	cashFlowRangeLabel: string;
	cashFlow: CashFlowPoint[];
	pendingBudgets: PendingBudgetItem[];
	recentTransactions: RecentTransaction[];
	activeArrears: ActiveArrearItem[];
}
