export type CashTransactionType = 'income' | 'expense';

export type CashCategoryName = string;

export interface CashTransaction {
	id: number;
	code: string;
	date: string;
	dateLabel: string;
	description: string;
	category: CashCategoryName;
	type: CashTransactionType;
	proofFileName: string;
	amount: number;
	balanceAfter: number;
}

export interface CashSummaryStats {
	endingBalance: number;
	monthlyIncome: number;
	monthlyExpense: number;
	totalMonthlyMutations: number;
}

export interface CashCategoryOption {
	id: number;
	name: string;
	kind?: string | null;
}

export interface CashProofDetail {
	transactionId: number;
	code: string;
	proofUrl: string | null;
	description: string;
	date: string;
}

export interface CashFlowChartPoint {
	month: string;
	fullMonth: string;
	incomeMillions: number;
	expenseMillions: number;
	isCurrent?: boolean;
}
