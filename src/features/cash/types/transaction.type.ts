export type CashTransactionType = 'income' | 'expense';

export type CashCategoryName = 'SPP Siswa' | 'Anggaran' | 'Operasional' | 'Dana BOS';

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
