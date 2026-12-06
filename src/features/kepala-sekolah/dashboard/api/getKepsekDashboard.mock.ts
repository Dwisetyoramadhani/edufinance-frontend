import type { KepsekDashboardData } from '../types/kepsek-dashboard.type';

export const KEPSEK_DASHBOARD_MOCK: KepsekDashboardData = {
	summary: {
		totalBalance: 148_750_000,
		monthlyIncome: 64_250_000,
		monthlyExpense: 28_400_000,
		studentArrears: 18_600_000,
		periodLabel: 'Mei 2026'
	},
	budgetRealization: {
		percentage: 78,
		realizedAmount: 31_200_000,
		allocatedAmount: 40_000_000,
		pendingCount: 2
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
	adminProposals: [
		{
			id: 101,
			title: 'Uji Kompetensi Keahlian (UKK)',
			subtitle: 'Jurusan RPL & TKJ • 10 Mei 2026',
			amount: 12_500_000,
			status: 'pending',
			statusLabel: 'Menunggu'
		},
		{
			id: 102,
			title: 'Perawatan Lab Komputer 2',
			subtitle: 'Sarpras • 11 Mei 2026',
			amount: 4_200_000,
			status: 'pending',
			statusLabel: 'Menunggu'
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
	approvalLogs: [
		{
			id: 1,
			dateLabel: '02 Mei 2026',
			activityName: 'Class Meeting Semester Genap (OSIS)',
			proposerName: 'Siti Rahmawati, S.E.',
			approvedBudget: 5_000_000,
			realizedAmount: 4_500_000,
			realizedPercentage: 90,
			status: 'approved',
			statusLabel: 'Disetujui'
		},
		{
			id: 2,
			dateLabel: '18 Apr 2026',
			activityName: 'Pemeliharaan Jaringan Fiber Kampus',
			proposerName: 'Siti Rahmawati, S.E.',
			approvedBudget: 8_500_000,
			realizedAmount: 8_200_000,
			realizedPercentage: 96,
			status: 'approved',
			statusLabel: 'Disetujui'
		}
	]
};
