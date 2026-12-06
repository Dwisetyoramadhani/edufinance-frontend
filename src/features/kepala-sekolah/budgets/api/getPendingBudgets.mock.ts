import type { ApprovalProposal } from '../types/approval-decision.type';

export const AVAILABLE_CASH_BALANCE = 148_750_000;

export const KEPSEK_APPROVAL_UNITS = ['RPL & TKJ', 'Sarpras', 'OSIS'] as const;

export const KEPSEK_PROPOSALS_MOCK: ApprovalProposal[] = [
	{
		id: 101,
		activityName: 'Uji Kompetensi Keahlian (UKK)',
		unitShort: 'RPL & TKJ',
		unitName: 'Jurusan RPL & TKJ',
		proposerName: 'Siti Rahmawati, S.E.',
		proposedDateShort: '10 Mei',
		proposedAmount: 12_500_000,
		status: 'pending',
		items: [
			{
				id: 1,
				name: 'Asesor DUDI',
				description: '4 penguji industri selama 5 hari',
				allocatedAmount: 5_000_000
			},
			{
				id: 2,
				name: 'Bahan Praktik',
				description: 'Kabel UTP, konektor, server cloud',
				allocatedAmount: 4_500_000
			},
			{
				id: 3,
				name: 'Konsumsi & Sertifikat',
				description: 'Panitia, penguji, dan 140 peserta',
				allocatedAmount: 3_000_000
			}
		]
	},
	{
		id: 102,
		activityName: 'Perawatan Lab Komputer 2',
		unitShort: 'Sarpras',
		unitName: 'Sarpras',
		proposerName: 'Siti Rahmawati, S.E.',
		proposedDateShort: '11 Mei',
		proposedAmount: 4_200_000,
		status: 'pending',
		items: [
			{
				id: 11,
				name: 'Upgrade SSD & RAM',
				description: 'Penggantian komponen 6 unit PC Lab 2',
				allocatedAmount: 3_000_000
			},
			{
				id: 12,
				name: 'Kabel LAN & Konektor',
				description: 'Kabel Cat6 dan RJ45 standar industri',
				allocatedAmount: 1_200_000
			}
		]
	},
	{
		id: 103,
		activityName: 'Class Meeting Semester Genap',
		unitShort: 'OSIS',
		unitName: 'OSIS SMKN 4 Bojonegoro',
		proposerName: 'Siti Rahmawati, S.E.',
		proposedDateShort: '28 Apr',
		proposedAmount: 5_000_000,
		status: 'approved',
		decisionDate: '02 Mei 2026',
		realizationNote: 'Realisasi 90%',
		decisionNote: 'Disetujui sesuai pagu kegiatan OSIS semester genap.',
		items: [
			{
				id: 21,
				name: 'Sewa Sound System',
				description: 'Perlengkapan audio lapangan utama',
				allocatedAmount: 1_000_000
			},
			{
				id: 22,
				name: 'Konsumsi',
				description: 'Konsumsi panitia & wasit lomba',
				allocatedAmount: 2_000_000
			},
			{
				id: 23,
				name: 'Perlengkapan',
				description: 'Spanduk, bola, dan alat pertandingan',
				allocatedAmount: 1_000_000
			},
			{
				id: 24,
				name: 'Hadiah',
				description: 'Piala dan hadiah juara kelas',
				allocatedAmount: 1_000_000
			}
		]
	}
];
