export type BillStatus = 'paid' | 'installment' | 'overdue';
export type StudentPaymentMethod = 'qris' | 'bank_transfer';
export type PaymentMethod = StudentPaymentMethod | 'cash';
export type PaymentVerificationStatus = 'pending' | 'verified' | 'rejected';

export interface PaymentMethodChannel {
	channelId: number;
	method: StudentPaymentMethod;
	label: string;
	bankName: string | null;
	accountNumber: string | null;
	accountHolder: string | null;
	qrisImageUrl: string | null;
	instructions: string | null;
	isActive: boolean;
}

export interface StudentBill {
	id: number;
	nis: string;
	studentName: string;
	studentClass: string;
	billType: string;
	period: string;
	amount: number;
	paidAmount: number;
	pendingAmount?: number;
	hasPendingPayment?: boolean;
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
	paymentMethod?: string;
	paidAmount: number;
	remainingAmount: number;
	status: BillStatus;
	cashierName: string;
}

export interface BillPaymentHistoryItem {
	paymentId: number;
	receiptCode?: string | null;
	amount: number;
	paymentMethod?: string;
	paymentDate: string;
	status?: PaymentVerificationStatus;
	note?: string | null;
	proofUrl?: string | null;
	hasProof?: boolean;
	verifiedByName?: string | null;
	verifiedAt?: string | null;
}

export interface PaymentQueueItem {
	paymentId: number;
	receiptCode: string | null;
	billId: number;
	billType: string;
	period: string;
	studentId: number;
	nisn: string;
	studentName: string;
	className: string;
	amount: number;
	paymentMethod: string;
	paymentDate: string;
	status: PaymentVerificationStatus;
	note: string | null;
	proofUrl: string | null;
	hasProof: boolean;
	billAmount: number;
	remainingAmount: number;
	billStatus: BillStatus;
	createdByName: string;
	verifiedByName: string | null;
	verifiedAt: string | null;
}
