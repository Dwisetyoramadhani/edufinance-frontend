export type KepsekReportKind = 'cash' | 'payments' | 'arrears' | 'cashflow' | 'budgets';

export type KepsekApprovalFormat = 'both' | 'principal' | 'treasurer';

export interface KepsekReportTypeCard {
	id: KepsekReportKind;
	title: string;
	subtitle: string;
	docNumber: string;
	officialSubtitle: string;
}

export interface KepsekReportMetric {
	label: string;
	value: string;
	tone: 'neutral' | 'positive' | 'negative' | 'primary';
}

export interface KepsekReportCell {
	value: string;
	align?: 'left' | 'right';
	tone?: 'neutral' | 'bold' | 'code' | 'positive' | 'negative';
}

export interface KepsekReportDataset {
	summaryMetrics: KepsekReportMetric[];
	columns: { label: string; align?: 'left' | 'right' }[];
	rows: KepsekReportCell[][];
}

export const KEPSEK_REPORT_CARDS: KepsekReportTypeCard[] = [
	{
		id: 'cash',
		title: 'Laporan Kas',
		subtitle: 'Buku kas umum sekolah',
		docNumber: 'LPR/KAS/2026/05',
		officialSubtitle: 'Rekapitulasi Buku Kas Umum Sekolah'
	},
	{
		id: 'payments',
		title: 'Pembayaran Siswa',
		subtitle: 'Rekap lunas & cicilan',
		docNumber: 'LPR/PAY/2026/05',
		officialSubtitle: 'Rekapitulasi Pembayaran & Tagihan Siswa'
	},
	{
		id: 'arrears',
		title: 'Daftar Tunggakan',
		subtitle: 'Per kelas & jatuh tempo',
		docNumber: 'LPR/TGG/2026/05',
		officialSubtitle: 'Daftar Tunggakan & Cicilan Aktif Siswa'
	},
	{
		id: 'cashflow',
		title: 'Masuk / Keluar',
		subtitle: 'Per kategori transaksi',
		docNumber: 'LPR/MK/2026/05',
		officialSubtitle: 'Rekapitulasi Pemasukan & Pengeluaran Sekolah'
	},
	{
		id: 'budgets',
		title: 'Realisasi Anggaran',
		subtitle: 'LPJ kegiatan disetujui',
		docNumber: 'LPR/LPJ/2026/05',
		officialSubtitle: 'Laporan Realisasi Anggaran Kegiatan Disetujui'
	}
];

export const KEPSEK_REPORT_PERIODS = ['Mei 2026', 'April 2026', 'Maret 2026'] as const;

export const KEPSEK_REPORT_DATASETS_MOCK: Record<KepsekReportKind, KepsekReportDataset> = {
	cash: {
		summaryMetrics: [
			{ label: 'Saldo Awal (01 Mei)', value: 'Rp 112.900.000', tone: 'neutral' },
			{ label: 'Total Pemasukan', value: '+Rp 64.250.000', tone: 'positive' },
			{ label: 'Total Pengeluaran', value: '-Rp 28.400.000', tone: 'negative' },
			{ label: 'Saldo Akhir (12 Mei)', value: 'Rp 148.750.000', tone: 'primary' }
		],
		columns: [
			{ label: 'Tanggal' },
			{ label: 'Kode' },
			{ label: 'Uraian Transaksi' },
			{ label: 'Pemasukan', align: 'right' },
			{ label: 'Pengeluaran', align: 'right' }
		],
		rows: [
			[
				{ value: '12 Mei 2026' },
				{ value: 'TRX-0512-09', tone: 'code' },
				{ value: 'Rekap Setoran SPP Siswa (14 Transaksi)' },
				{ value: 'Rp 3.500.000', align: 'right', tone: 'positive' },
				{ value: '-', align: 'right' }
			],
			[
				{ value: '11 Mei 2026' },
				{ value: 'TRX-0511-04', tone: 'code' },
				{ value: 'Realisasi Konsumsi Class Meeting Semester Genap' },
				{ value: '-', align: 'right' },
				{ value: 'Rp 1.800.000', align: 'right', tone: 'negative' }
			],
			[
				{ value: '06 Mei 2026' },
				{ value: 'TRX-0506-02', tone: 'code' },
				{ value: 'Pencairan Dana BOS Tahap II (Alokasi Mei)' },
				{ value: 'Rp 21.400.000', align: 'right', tone: 'positive' },
				{ value: '-', align: 'right' }
			]
		]
	},
	payments: {
		summaryMetrics: [
			{ label: 'Total Tagihan Aktif', value: '1.250 Tagihan', tone: 'neutral' },
			{ label: 'Total Terbayar', value: 'Rp 42.850.000', tone: 'positive' },
			{ label: 'Siswa Lunas', value: '1.142 Siswa', tone: 'primary' },
			{ label: 'Status Cicilan', value: '66 Siswa', tone: 'negative' }
		],
		columns: [
			{ label: 'Tanggal' },
			{ label: 'NIS' },
			{ label: 'Nama Siswa & Kelas' },
			{ label: 'Jenis Tagihan' },
			{ label: 'Nominal Bayar', align: 'right' }
		],
		rows: [
			[
				{ value: '12 Mei 2026' },
				{ value: '241089', tone: 'code' },
				{ value: 'Ahmad Fauzi (XII RPL 1)' },
				{ value: 'SPP Mei 2026 — Lunas' },
				{ value: 'Rp 250.000', align: 'right', tone: 'positive' }
			],
			[
				{ value: '10 Mei 2026' },
				{ value: '241178', tone: 'code' },
				{ value: 'Bagus Setiawan (XI DKV 1)' },
				{ value: 'Daftar Ulang Genap — Cicilan' },
				{ value: 'Rp 300.000', align: 'right', tone: 'positive' }
			],
			[
				{ value: '08 Mei 2026' },
				{ value: '241055', tone: 'code' },
				{ value: 'Rina Wulandari (XII AKL 1)' },
				{ value: 'SPP Mei 2026 — Lunas' },
				{ value: 'Rp 250.000', align: 'right', tone: 'positive' }
			]
		]
	},
	arrears: {
		summaryMetrics: [
			{ label: 'Total Tunggakan', value: 'Rp 18.600.000', tone: 'negative' },
			{ label: 'Siswa Menunggak', value: '42 Siswa', tone: 'negative' },
			{ label: 'Cicilan Berjalan', value: '66 Siswa', tone: 'neutral' },
			{ label: 'Tingkat Kolektibilitas', value: '91,4%', tone: 'primary' }
		],
		columns: [
			{ label: 'Jatuh Tempo' },
			{ label: 'NIS' },
			{ label: 'Nama Siswa & Kelas' },
			{ label: 'Jenis Tagihan' },
			{ label: 'Sisa Tagihan', align: 'right' }
		],
		rows: [
			[
				{ value: '05 Mei 2026' },
				{ value: '241142', tone: 'code' },
				{ value: 'Dimas Pratama (X TKR 1)' },
				{ value: 'Praktikum Bengkel — Menunggak' },
				{ value: 'Rp 400.000', align: 'right', tone: 'negative' }
			],
			[
				{ value: '10 Mei 2026' },
				{ value: '241104', tone: 'code' },
				{ value: 'Nadia Putri Lestari (XI TKJ 2)' },
				{ value: 'SPP Mei 2026 — Cicilan' },
				{ value: 'Rp 100.000', align: 'right', tone: 'negative' }
			],
			[
				{ value: '15 Mei 2026' },
				{ value: '241178', tone: 'code' },
				{ value: 'Bagus Setiawan (XI DKV 1)' },
				{ value: 'Daftar Ulang Genap — Cicilan' },
				{ value: 'Rp 200.000', align: 'right', tone: 'negative' }
			]
		]
	},
	cashflow: {
		summaryMetrics: [
			{ label: 'Total Pemasukan', value: '+Rp 64.250.000', tone: 'positive' },
			{ label: 'Total Pengeluaran', value: '-Rp 28.400.000', tone: 'negative' },
			{ label: 'Surplus Bersih', value: '+Rp 35.850.000', tone: 'primary' },
			{ label: 'Jumlah Kategori', value: '4 Kategori', tone: 'neutral' }
		],
		columns: [
			{ label: 'Kategori' },
			{ label: 'Jenis' },
			{ label: 'Jumlah Mutasi' },
			{ label: 'Pemasukan', align: 'right' },
			{ label: 'Pengeluaran', align: 'right' }
		],
		rows: [
			[
				{ value: 'SPP Siswa', tone: 'bold' },
				{ value: 'Pemasukan' },
				{ value: '174 transaksi' },
				{ value: 'Rp 42.850.000', align: 'right', tone: 'positive' },
				{ value: '-', align: 'right' }
			],
			[
				{ value: 'Dana BOS', tone: 'bold' },
				{ value: 'Pemasukan' },
				{ value: '1 transaksi' },
				{ value: 'Rp 21.400.000', align: 'right', tone: 'positive' },
				{ value: '-', align: 'right' }
			],
			[
				{ value: 'Operasional & Anggaran', tone: 'bold' },
				{ value: 'Pengeluaran' },
				{ value: '28 transaksi' },
				{ value: '-', align: 'right' },
				{ value: 'Rp 28.400.000', align: 'right', tone: 'negative' }
			]
		]
	},
	budgets: {
		summaryMetrics: [
			{ label: 'Pagu Disetujui', value: 'Rp 40.000.000', tone: 'neutral' },
			{ label: 'Total Realisasi', value: 'Rp 31.200.000', tone: 'primary' },
			{ label: 'Sisa Anggaran', value: 'Rp 8.800.000', tone: 'positive' },
			{ label: 'Serapan Anggaran', value: '78%', tone: 'primary' }
		],
		columns: [
			{ label: 'Tanggal Sah' },
			{ label: 'Unit Pengusul' },
			{ label: 'Nama Kegiatan' },
			{ label: 'Pagu', align: 'right' },
			{ label: 'Realisasi', align: 'right' }
		],
		rows: [
			[
				{ value: '02 Mei 2026' },
				{ value: 'OSIS' },
				{ value: 'Class Meeting Semester Genap' },
				{ value: 'Rp 5.000.000', align: 'right' },
				{ value: 'Rp 4.500.000 (90%)', align: 'right', tone: 'positive' }
			],
			[
				{ value: '18 Apr 2026' },
				{ value: 'Sarpras' },
				{ value: 'Pemeliharaan Jaringan Fiber Kampus' },
				{ value: 'Rp 8.500.000', align: 'right' },
				{ value: 'Rp 8.200.000 (96%)', align: 'right', tone: 'positive' }
			]
		]
	}
};
