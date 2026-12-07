import type { PaymentSummaryStats, StudentBill } from '$shared/types/bill.type';

export const PAYMENT_SUMMARY_MOCK: PaymentSummaryStats = {
	totalCollected: 42_850_000,
	collectedTransactionsCount: 174,
	paidStudentsCount: 1_142,
	paidStudentsPercentage: 91.4,
	installmentStudentsCount: 66,
	totalArrears: 18_600_000,
	overdueStudentsCount: 42,
	totalBillsCount: 1_250
};

export const PAYMENT_PERIOD_OPTIONS = [
	{ value: '2026-05', label: 'Mei 2026' },
	{ value: '2026-04', label: 'April 2026' },
	{ value: '2026-03', label: 'Maret 2026' },
	{ value: 'all', label: 'Semua Periode' }
] as const;

export const STUDENT_BILLS_MOCK: StudentBill[] = [
	{
		id: 1,
		nis: '241089',
		studentName: 'Ahmad Fauzi',
		studentClass: 'XII RPL 1',
		billType: 'SPP Mei 2026',
		period: 'Mei 2026',
		amount: 250_000,
		paidAmount: 250_000,
		lastPaymentDate: '12 Mei 2026',
		dueDate: '10 Mei 2026',
		status: 'paid'
	},
	{
		id: 2,
		nis: '241104',
		studentName: 'Nadia Putri Lestari',
		studentClass: 'XI TKJ 2',
		billType: 'SPP Mei 2026',
		period: 'Mei 2026',
		amount: 250_000,
		paidAmount: 150_000,
		lastPaymentDate: '02 Mei',
		dueDate: '10 Mei 2026',
		status: 'installment'
	},
	{
		id: 3,
		nis: '241142',
		studentName: 'Dimas Pratama',
		studentClass: 'X TKR 1',
		billType: 'Praktikum Bengkel',
		period: 'Mei 2026',
		amount: 400_000,
		paidAmount: 0,
		dueDate: '05 Mei 2026',
		status: 'overdue'
	},
	{
		id: 4,
		nis: '241055',
		studentName: 'Rina Wulandari',
		studentClass: 'XII AKL 1',
		billType: 'SPP Mei 2026',
		period: 'Mei 2026',
		amount: 250_000,
		paidAmount: 250_000,
		lastPaymentDate: '08 Mei 2026',
		dueDate: '10 Mei 2026',
		status: 'paid'
	},
	{
		id: 5,
		nis: '241178',
		studentName: 'Bagus Setiawan',
		studentClass: 'XI DKV 1',
		billType: 'Daftar Ulang Genap',
		period: 'Mei 2026',
		amount: 500_000,
		paidAmount: 300_000,
		lastPaymentDate: '10 Mei',
		dueDate: '15 Mei 2026',
		status: 'installment'
	},
	{
		id: 6,
		nis: '241203',
		studentName: 'Siti Nurhaliza',
		studentClass: 'X RPL 2',
		billType: 'SPP Mei 2026',
		period: 'Mei 2026',
		amount: 250_000,
		paidAmount: 250_000,
		lastPaymentDate: '06 Mei 2026',
		dueDate: '10 Mei 2026',
		status: 'paid'
	},
	{
		id: 7,
		nis: '241091',
		studentName: 'Fajar Ramadhan',
		studentClass: 'XII TKR 2',
		billType: 'Praktikum Bengkel',
		period: 'April 2026',
		amount: 400_000,
		paidAmount: 0,
		dueDate: '20 April 2026',
		status: 'overdue'
	}
];
