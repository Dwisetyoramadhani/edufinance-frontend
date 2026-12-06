import type { BudgetProposal } from '$shared/types/budget.type';

export const BUDGET_UNITS = [
	'OSIS SMKN 4 Bojonegoro',
	'Jurusan RPL & TKJ',
	'Sarpras'
] as const;

export const BUDGET_PROPOSALS_MOCK: BudgetProposal[] = [
	{
		id: 103,
		activityName: 'Class Meeting Semester Genap',
		unitName: 'OSIS SMKN 4 Bojonegoro',
		proposedDate: '28 April 2026',
		proposedAmount: 5_000_000,
		status: 'approved',
		approvedBy: 'Drs. H. Supriyadi, M.Pd.',
		approvedAt: '02 Mei 2026',
		details: [
			{
				id: 1,
				description: 'Sewa Sound System',
				allocatedAmount: 1_000_000,
				realizedAmount: 900_000
			},
			{
				id: 2,
				description: 'Konsumsi',
				allocatedAmount: 2_000_000,
				realizedAmount: 1_800_000
			},
			{
				id: 3,
				description: 'Perlengkapan',
				allocatedAmount: 1_000_000,
				realizedAmount: 950_000
			},
			{
				id: 4,
				description: 'Hadiah',
				allocatedAmount: 1_000_000,
				realizedAmount: 850_000
			}
		]
	},
	{
		id: 101,
		activityName: 'Uji Kompetensi Keahlian (UKK)',
		unitName: 'Jurusan RPL & TKJ',
		proposedDate: '10 Mei 2026',
		proposedAmount: 12_500_000,
		status: 'pending',
		details: [
			{
				id: 11,
				description: 'Honorarium Penguji Eksternal (DUDI)',
				allocatedAmount: 5_500_000,
				realizedAmount: 0
			},
			{
				id: 12,
				description: 'Bahan Praktik & Komponen Jaringan',
				allocatedAmount: 4_500_000,
				realizedAmount: 0
			},
			{
				id: 13,
				description: 'Konsumsi Panitia & Asesor',
				allocatedAmount: 2_500_000,
				realizedAmount: 0
			}
		]
	},
	{
		id: 102,
		activityName: 'Perawatan Lab Komputer 2',
		unitName: 'Sarpras',
		proposedDate: '11 Mei 2026',
		proposedAmount: 4_200_000,
		status: 'pending',
		details: [
			{
				id: 21,
				description: 'Penggantian SSD & RAM 6 Unit PC',
				allocatedAmount: 3_000_000,
				realizedAmount: 0
			},
			{
				id: 22,
				description: 'Kabel LAN Cat6 & Konektor RJ45',
				allocatedAmount: 1_200_000,
				realizedAmount: 0
			}
		]
	}
];
