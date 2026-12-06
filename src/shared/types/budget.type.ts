export type BudgetStatus = 'approved' | 'pending' | 'rejected';

export interface BudgetDetailItem {
	id: number;
	description: string;
	allocatedAmount: number;
	realizedAmount: number;
}

export interface BudgetProposal {
	id: number;
	activityName: string;
	unitName: string;
	proposedDate: string;
	proposedAmount: number;
	status: BudgetStatus;
	approvedBy?: string;
	approvedAt?: string;
	details: BudgetDetailItem[];
}

export interface BudgetCalculation {
	totalAllocated: number;
	totalRealized: number;
	remainingAmount: number;
	realizationPercentage: number;
	remainingPercentage: number;
}
