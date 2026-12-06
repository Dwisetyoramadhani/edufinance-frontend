export type ApprovalStatus = 'pending' | 'approved' | 'rejected';

export interface ApprovalBudgetItem {
	id: number;
	name: string;
	description: string;
	allocatedAmount: number;
}

export interface ApprovalProposal {
	id: number;
	activityName: string;
	unitShort: string;
	unitName: string;
	proposerName: string;
	proposedDateShort: string;
	proposedAmount: number;
	status: ApprovalStatus;
	decisionDate?: string;
	realizationNote?: string;
	decisionNote?: string;
	items: ApprovalBudgetItem[];
}
