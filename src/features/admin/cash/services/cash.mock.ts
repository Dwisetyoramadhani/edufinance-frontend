import type { CashCategoryName, CashSummaryStats, CashTransaction } from '$shared/types/transaction.type';

export const CASH_SUMMARY_MOCK: CashSummaryStats = {
	endingBalance: 148_750_000,
	monthlyIncome: 64_250_000,
	monthlyExpense: 28_400_000,
	totalMonthlyMutations: 84
};

export const CASH_CATEGORIES: CashCategoryName[] = [
	'SPP Siswa',
	'Anggaran',
	'Operasional',
	'Dana BOS'
];

export const CASH_TRANSACTIONS_MOCK: CashTransaction[] = [
	{
		id: 1,
		code: 'TRX-0512-09',
		date: '2026-05-12',
		dateLabel: '12 Mei',
		description: 'Rekap Setoran SPP Siswa (14 Transaksi)',
		category: 'SPP Siswa',
		type: 'income',
		proofFileName: 'rekap-setoran-spp-12mei.pdf',
		amount: 3_500_000,
		balanceAfter: 148_750_000
	},
	{
		id: 2,
		code: 'TRX-0511-04',
		date: '2026-05-11',
		dateLabel: '11 Mei',
		description: 'Realisasi Konsumsi Class Meeting Semester Genap',
		category: 'Anggaran',
		type: 'expense',
		proofFileName: 'nota-konsumsi-classmeeting.jpg',
		amount: 1_800_000,
		balanceAfter: 145_250_000
	},
	{
		id: 3,
		code: 'TRX-0509-11',
		date: '2026-05-09',
		dateLabel: '09 Mei',
		description: 'Pembelian ATK & Kertas Arsip Tata Usaha',
		category: 'Operasional',
		type: 'expense',
		proofFileName: 'kwitansi-atk-tu-09mei.pdf',
		amount: 650_000,
		balanceAfter: 147_050_000
	},
	{
		id: 4,
		code: 'TRX-0506-02',
		date: '2026-05-06',
		dateLabel: '06 Mei',
		description: 'Pencairan Dana BOS Tahap II (Alokasi Mei)',
		category: 'Dana BOS',
		type: 'income',
		proofFileName: 'sp2d-bos-tahap2-mei2026.pdf',
		amount: 21_400_000,
		balanceAfter: 147_700_000
	},
	{
		id: 5,
		code: 'TRX-0504-07',
		date: '2026-05-04',
		dateLabel: '04 Mei',
		description: 'Pembayaran Tagihan Listrik & Internet Sekolah',
		category: 'Operasional',
		type: 'expense',
		proofFileName: 'struk-pln-telkom-mei.pdf',
		amount: 3_150_000,
		balanceAfter: 126_300_000
	}
];
