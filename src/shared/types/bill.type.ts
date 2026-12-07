export type BillStatus = 'paid' | 'installment' | 'overdue';

export interface StudentBill {
	id: number;
	nis: string;
	studentName: string;
	studentClass: string;
	billType: string;
	period: string;
	amount: number;
	paidAmount: number;
	lastPaymentDate?: string;
	dueDate: string;
	status: BillStatus;
}

export interface PaymentSummaryStats {
	totalCollected: number;
	collectedTransactionsCount: number;
	paidStudentsCount: number;
	paidStudentsPercentage: number;
	installmentStudentsCount: number;
	totalArrears: number;
	overdueStudentsCount: number;
	totalBillsCount: number;
}

export interface ReceiptData {
	receiptNumber: string;
	studentName: string;
	nis: string;
	studentClass: string;
	billType: string;
	paymentDate: string;
	paidAmount: number;
	remainingAmount: number;
	status: BillStatus;
	cashierName: string;
}

export interface BillPaymentHistoryItem {
	paymentId: number;
	amount: number;
	paymentDate: string;
	note?: string | null;
}
