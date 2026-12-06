import type { StudentBill } from '$shared/types/bill.type';

export interface VerifiedPaymentHistory {
	id: number;
	shortCode: string;
	receiptCode: string;
	title: string;
	paidDate: string;
	shortDate: string;
	month: string;
	cashierName: string;
	cashierFullName: string;
	amount: number;
	billType: string;
	remainingAmount: number;
	status: 'paid' | 'installment';
}

export const STUDENT_PROFILE_MOCK = {
	nis: '241104',
	fullName: 'Nadia Putri Lestari',
	initials: 'NP',
	className: 'XI TKJ 2',
	major: 'Teknik Komputer & Jaringan',
	lastPaymentLabel: '02 Mei 2026 (Rp 150.000)'
};

export const STUDENT_MY_BILLS_MOCK: StudentBill[] = [
	{
		id: 2,
		nis: '241104',
		studentName: 'Nadia Putri Lestari',
		studentClass: 'XI TKJ 2',
		billType: 'SPP Bulan Mei 2026',
		period: 'Mei 2026',
		amount: 250_000,
		paidAmount: 150_000,
		lastPaymentDate: '02 Mei 2026',
		dueDate: '10 Mei 2026',
		status: 'installment'
	},
	{
		id: 10,
		nis: '241104',
		studentName: 'Nadia Putri Lestari',
		studentClass: 'XI TKJ 2',
		billType: 'SPP Bulan April 2026',
		period: 'April 2026',
		amount: 250_000,
		paidAmount: 250_000,
		lastPaymentDate: '08 Apr 2026',
		dueDate: '10 Apr 2026',
		status: 'paid'
	},
	{
		id: 11,
		nis: '241104',
		studentName: 'Nadia Putri Lestari',
		studentClass: 'XI TKJ 2',
		billType: 'Praktikum Jaringan TKJ Genap',
		period: 'Maret 2026',
		amount: 350_000,
		paidAmount: 350_000,
		lastPaymentDate: '18 Mar 2026',
		dueDate: '20 Mar 2026',
		status: 'paid'
	},
	{
		id: 12,
		nis: '241104',
		studentName: 'Nadia Putri Lestari',
		studentClass: 'XI TKJ 2',
		billType: 'SPP Bulan Maret 2026',
		period: 'Maret 2026',
		amount: 250_000,
		paidAmount: 250_000,
		lastPaymentDate: '10 Mar 2026',
		dueDate: '10 Mar 2026',
		status: 'paid'
	}
];

export const STUDENT_PAYMENT_HISTORY_MOCK: VerifiedPaymentHistory[] = [
	{
		id: 1,
		shortCode: 'PAY-0502-14',
		receiptCode: 'PAY-20260502-14',
		title: 'Cicilan 1 — SPP Mei 2026',
		paidDate: '02 Mei 2026',
		shortDate: '02 Mei',
		month: 'Mei 2026',
		cashierName: 'Siti Rahmawati',
		cashierFullName: 'Siti Rahmawati, S.E.',
		amount: 150_000,
		billType: 'SPP Bulan Mei 2026',
		remainingAmount: 100_000,
		status: 'installment'
	},
	{
		id: 2,
		shortCode: 'PAY-0408-03',
		receiptCode: 'PAY-20260408-03',
		title: 'SPP Bulan April 2026',
		paidDate: '08 Apr 2026',
		shortDate: '08 Apr',
		month: 'April 2026',
		cashierName: 'Siti Rahmawati',
		cashierFullName: 'Siti Rahmawati, S.E.',
		amount: 250_000,
		billType: 'SPP Bulan April 2026',
		remainingAmount: 0,
		status: 'paid'
	},
	{
		id: 3,
		shortCode: 'PAY-0318-21',
		receiptCode: 'PAY-20260318-21',
		title: 'Praktikum Jaringan TKJ',
		paidDate: '18 Mar 2026',
		shortDate: '18 Mar',
		month: 'Maret 2026',
		cashierName: 'Siti Rahmawati',
		cashierFullName: 'Siti Rahmawati, S.E.',
		amount: 350_000,
		billType: 'Praktikum Jaringan TKJ Genap',
		remainingAmount: 0,
		status: 'paid'
	},
	{
		id: 4,
		shortCode: 'PAY-0309-11',
		receiptCode: 'PAY-20260309-11',
		title: 'SPP Bulan Maret 2026',
		paidDate: '09 Mar 2026',
		shortDate: '09 Mar',
		month: 'Maret 2026',
		cashierName: 'Siti Rahmawati',
		cashierFullName: 'Siti Rahmawati, S.E.',
		amount: 250_000,
		billType: 'SPP Bulan Maret 2026',
		remainingAmount: 0,
		status: 'paid'
	}
];
