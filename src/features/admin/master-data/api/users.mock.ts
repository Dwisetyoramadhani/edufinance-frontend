import type {
	MajorCode,
	StaffAccount,
	StaffPosition,
	StudentAccount,
	StudentGrade
} from '../types/user.type';

export const STAFF_POSITIONS: StaffPosition[] = [
	'Bendahara Sekolah',
	'Kepala Sekolah',
	'Operator Keuangan',
	'Wakil Kepala Sekolah',
	'Staff Tata Usaha'
];

export const STUDENT_GRADES: StudentGrade[] = ['Kelas X', 'Kelas XI', 'Kelas XII'];

export const MAJOR_OPTIONS: { code: MajorCode; name: string }[] = [
	{ code: 'TKJ', name: 'Teknik Komputer & Jaringan' },
	{ code: 'RPL', name: 'Rekayasa Perangkat Lunak' },
	{ code: 'AKL', name: 'Akuntansi & Keuangan Lembaga' },
	{ code: 'TKR', name: 'Teknik Kendaraan Ringan' },
	{ code: 'DKV', name: 'Desain Komunikasi Visual' }
];

export function getMajorName(code: MajorCode): string {
	return MAJOR_OPTIONS.find((m) => m.code === code)?.name ?? code;
}

export function getInitials(name: string): string {
	const cleaned = name
		.replace(/^(Drs\.|Dr\.|H\.|Hj\.)\s*/gi, '')
		.split(',')[0]
		.trim();
	const parts = cleaned.split(/\s+/).filter(Boolean);
	if (parts.length === 0) return 'U';
	if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
	return `${parts[0][0]}${parts[1][0]}`.toUpperCase();
}

export const STAFF_ACCOUNTS_MOCK: StaffAccount[] = [
	{
		id: 1,
		fullName: 'Drs. H. Supriyadi, M.Pd.',
		initials: 'S',
		position: 'Kepala Sekolah',
		nip: '196808171994031008',
		status: 'active'
	},
	{
		id: 2,
		fullName: 'Siti Rahmawati, S.E.',
		initials: 'SR',
		position: 'Bendahara Sekolah',
		nip: '198405122010012014',
		status: 'active'
	},
	{
		id: 3,
		fullName: 'Ahmad Fauzan, S.Kom.',
		initials: 'AF',
		position: 'Operator Keuangan',
		nip: '199011032015041002',
		status: 'active'
	},
	{
		id: 4,
		fullName: 'Ratna Dewi Kusuma, S.Pd.',
		initials: 'RD',
		position: 'Wakil Kepala Sekolah',
		nip: '197903212005012009',
		status: 'active'
	},
	{
		id: 5,
		fullName: 'Budi Santoso',
		initials: 'BS',
		position: 'Staff Tata Usaha',
		nip: '198706152012121004',
		status: 'active'
	},
	{
		id: 6,
		fullName: 'Dewi Lestari, S.Ak.',
		initials: 'DL',
		position: 'Operator Keuangan',
		nip: '199204192018022003',
		status: 'active'
	},
	{
		id: 7,
		fullName: 'Hendra Wijaya, S.T.',
		initials: 'HW',
		position: 'Wakil Kepala Sekolah',
		nip: '198109242008011007',
		status: 'active'
	},
	{
		id: 8,
		fullName: 'Eko Prasetyo',
		initials: 'EP',
		position: 'Staff Tata Usaha',
		nip: '198512112011011005',
		status: 'inactive'
	}
];

export const STUDENT_ACCOUNTS_MOCK: StudentAccount[] = [
	{
		id: 101,
		fullName: 'Nadia Putri Lestari',
		initials: 'NP',
		nisn: '0074829104',
		grade: 'Kelas XI',
		majorCode: 'TKJ',
		majorName: 'Teknik Komputer & Jaringan',
		status: 'active'
	},
	{
		id: 102,
		fullName: 'Bagas Pratama Putra',
		initials: 'BP',
		nisn: '0069182345',
		grade: 'Kelas XII',
		majorCode: 'RPL',
		majorName: 'Rekayasa Perangkat Lunak',
		status: 'active'
	},
	{
		id: 103,
		fullName: 'Salsa Ayu Ningsih',
		initials: 'SA',
		nisn: '0071209834',
		grade: 'Kelas XI',
		majorCode: 'AKL',
		majorName: 'Akuntansi & Keuangan Lembaga',
		status: 'active'
	},
	{
		id: 104,
		fullName: 'Raka Aditya Mahendra',
		initials: 'RA',
		nisn: '0083412097',
		grade: 'Kelas X',
		majorCode: 'TKR',
		majorName: 'Teknik Kendaraan Ringan',
		status: 'active'
	},
	{
		id: 105,
		fullName: 'Aulia Rahmadhani',
		initials: 'AR',
		nisn: '0076591203',
		grade: 'Kelas XI',
		majorCode: 'DKV',
		majorName: 'Desain Komunikasi Visual',
		status: 'active'
	},
	{
		id: 106,
		fullName: 'Ahmad Fauzi',
		initials: 'AF',
		nisn: '0064518290',
		grade: 'Kelas XII',
		majorCode: 'RPL',
		majorName: 'Rekayasa Perangkat Lunak',
		status: 'active'
	},
	{
		id: 107,
		fullName: 'Dimas Pratama',
		initials: 'DP',
		nisn: '0087712304',
		grade: 'Kelas X',
		majorCode: 'TKR',
		majorName: 'Teknik Kendaraan Ringan',
		status: 'active'
	},
	{
		id: 108,
		fullName: 'Rina Wulandari',
		initials: 'RW',
		nisn: '0068231109',
		grade: 'Kelas XII',
		majorCode: 'AKL',
		majorName: 'Akuntansi & Keuangan Lembaga',
		status: 'active'
	},
	{
		id: 109,
		fullName: 'Bagus Setiawan',
		initials: 'BS',
		nisn: '0073390142',
		grade: 'Kelas XI',
		majorCode: 'DKV',
		majorName: 'Desain Komunikasi Visual',
		status: 'active'
	},
	{
		id: 110,
		fullName: 'Fajar Ramadhan',
		initials: 'FR',
		nisn: '0061198234',
		grade: 'Kelas XII',
		majorCode: 'TKJ',
		majorName: 'Teknik Komputer & Jaringan',
		status: 'inactive'
	}
];
