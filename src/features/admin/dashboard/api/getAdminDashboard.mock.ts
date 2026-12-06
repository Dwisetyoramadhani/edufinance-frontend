import type { AdminDashboardData } from '../types/admin-dashboard.type';

export const ADMIN_DASHBOARD_MOCK: AdminDashboardData = {
	academicPeriod: 'TA 2025/2026 • Semester Genap',
	summary: {
		totalBalance: 148_750_000,
		monthlyIncome: 64_250_000,
		monthlyExpense: 28_400_000,
		activeArrears: 18_600_000,
		periodLabel: 'Mei 2026',
		auditTrailActive: true
	},
	budgetRealization: {
		percentage: 78,
		usedAmount: 31_200_000,
		allocatedAmount: 40_000_000
	},
	cashFlowRangeLabel: 'Desember 2025 – Mei 2026 (dalam jutaan Rupiah)',
	cashFlow: [
		{ month: 'Des', fullMonth: 'Desember 2025', incomeMillions: 52.4, expenseMillions: 31.8 },
		{ month: 'Jan', fullMonth: 'Januari 2026', incomeMillions: 66.2, expenseMillions: 35.5 },
		{ month: 'Feb', fullMonth: 'Februari 2026', incomeMillions: 55.8, expenseMillions: 29.0 },
		{ month: 'Mar', fullMonth: 'Maret 2026', incomeMillions: 59.5, expenseMillions: 41.2 },
		{ month: 'Apr', fullMonth: 'April 2026', incomeMillions: 57.0, expenseMillions: 27.6 },
		{
			month: 'Mei',
			fullMonth: 'Mei 2026',
			incomeMillions: 64.25,
			expenseMillions: 28.4,
			isCurrent: true
		}
	],
	pendingBudgets: [
		{
			id: 101,
			title: 'Uji Kompetensi Keahlian (UKK)',
			subtitle: 'Unit: Jurusan RPL & TKJ • Diajukan 10 Mei',
			amount: 12_500_000,
			status: 'pending',
			statusLabel: 'Menunggu Kepsek'
		},
		{
			id: 102,
			title: 'Perawatan Lab Komputer 2',
			subtitle: 'Unit: Sarpras • Diajukan 11 Mei',
			amount: 4_200_000,
			status: 'pending',
			statusLabel: 'Menunggu Kepsek'
		},
		{
			id: 103,
			title: 'Class Meeting Semester Genap',
			subtitle: 'OSIS • Realisasi 90% (Rp 4,5 Jt)',
			amount: 5_000_000,
			status: 'approved',
			statusLabel: 'Disetujui'
		}
	],
	recentTransactions: [
		{
			id: 1,
			dateLabel: '12 Mei',
			description: 'SPP Mei — Ahmad Fauzi (XII RPL 1)',
			type: 'income',
			categoryLabel: 'Pemasukan',
			amount: 250_000
		},
		{
			id: 2,
			dateLabel: '11 Mei',
			description: 'Konsumsi Class Meeting (Realisasi)',
			type: 'expense',
			categoryLabel: 'Pengeluaran',
			amount: 1_800_000
		},
		{
			id: 3,
			dateLabel: '10 Mei',
			description: 'Cicilan Daftar Ulang — Bagus Setiawan',
			type: 'income',
			categoryLabel: 'Pemasukan',
			amount: 300_000
		},
		{
			id: 4,
			dateLabel: '09 Mei',
			description: 'Pembelian ATK & Kertas Arsip TU',
			type: 'expense',
			categoryLabel: 'Pengeluaran',
			amount: 650_000
		}
	],
	activeArrears: [
		{
			id: 201,
			studentName: 'Dimas Pratama',
			studentClass: 'X TKR 1',
			detail: 'Praktikum Bengkel • Jatuh tempo 05 Mei',
			remainingAmount: 400_000,
			status: 'overdue',
			statusLabel: 'Menunggak'
		},
		{
			id: 202,
			studentName: 'Nadia Putri Lestari',
			studentClass: 'XI TKJ 2',
			detail: 'SPP Mei 2026 • Sisa dari Rp 250.000',
			remainingAmount: 100_000,
			status: 'installment',
			statusLabel: 'Cicilan'
		},
		{
			id: 203,
			studentName: 'Bagus Setiawan',
			studentClass: 'XI DKV 1',
			detail: 'Daftar Ulang Genap • Sisa dari Rp 500.000',
			remainingAmount: 200_000,
			status: 'installment',
			statusLabel: 'Cicilan'
		}
	]
};
