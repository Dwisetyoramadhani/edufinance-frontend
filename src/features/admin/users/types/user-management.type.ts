export interface UsersSummary {
	totalStudents: number;
	activeStudents: number;
	totalStaff: number;
	activeStaff: number;
	totalActiveAccounts: number;
}

export interface StaffAccount {
	userId: number;
	username: string;
	fullName: string | null;
	role: 'admin' | 'kepala_sekolah';
	position: string | null;
	nip: string | null;
	isRootAdmin: boolean;
	isActive: boolean;
	createdAt: string;
}

export interface StudentAccount {
	studentId: number;
	userId: number;
	username: string;
	nisn: string;
	name: string;
	className: string;
	major: string;
	majorCode: string;
	majorName: string;
	isActive: boolean;
	totalBilled: number;
	totalPaid: number;
	totalArrears: number;
}

export const DEFAULT_STAFF_POSITIONS = [
	'Kepala Sekolah',
	'Bendahara Sekolah',
	'Operator Keuangan',
	'Wakil Kepala Sekolah',
	'Staff Tata Usaha'
] as const;

export const MAJOR_LABELS: Record<string, string> = {
	TKJ: 'Teknik Komputer & Jaringan',
	TJKT: 'Teknik Jaringan Komputer & Telekomunikasi',
	RPL: 'Rekayasa Perangkat Lunak',
	PPLG: 'Pengembangan Perangkat Lunak & Gim',
	AKL: 'Akuntansi & Keuangan Lembaga',
	TKR: 'Teknik Kendaraan Ringan',
	TKRO: 'Teknik Kendaraan Ringan Otomotif',
	DKV: 'Desain Komunikasi Visual',
	MM: 'Multimedia',
	OTKP: 'Otomatisasi & Tata Kelola Perkantoran',
	MPLB: 'Manajemen Perkantoran & Layanan Bisnis',
	BDP: 'Bisnis Daring & Pemasaran',
	TBSM: 'Teknik & Bisnis Sepeda Motor',
	TAV: 'Teknik Audio Video',
	TITL: 'Teknik Instalasi Tenaga Listrik',
	TP: 'Teknik Pemesinan',
	GEOMATIKA: 'Teknik Geomatika',
	APHP: 'Agribisnis Pengolahan Hasil Pertanian'
};

export const DEFAULT_MAJOR_OPTIONS = [
	{ code: 'TKJ', name: MAJOR_LABELS.TKJ },
	{ code: 'RPL', name: MAJOR_LABELS.RPL },
	{ code: 'AKL', name: MAJOR_LABELS.AKL },
	{ code: 'TKR', name: MAJOR_LABELS.TKR },
	{ code: 'DKV', name: MAJOR_LABELS.DKV }
] as const;

export function resolveMajorDisplay(
	rawMajor: string | null | undefined,
	className: string
): { majorCode: string; majorName: string } {
	const trimmed = (rawMajor ?? '').trim();
	if (trimmed) {
		const upper = trimmed.toUpperCase();
		if (MAJOR_LABELS[upper]) {
			return { majorCode: upper, majorName: MAJOR_LABELS[upper] };
		}
		const dashMatch = trimmed.match(/^([A-Za-z0-9]+)\s*[—–-]\s*(.+)$/);
		if (dashMatch) {
			return { majorCode: dashMatch[1].toUpperCase(), majorName: dashMatch[2].trim() };
		}
		const matchedEntry = Object.entries(MAJOR_LABELS).find(
			([, label]) => label.toLowerCase() === trimmed.toLowerCase()
		);
		if (matchedEntry) {
			return { majorCode: matchedEntry[0], majorName: matchedEntry[1] };
		}
		return { majorCode: trimmed, majorName: '' };
	}

	const tokens = className.trim().split(/\s+/).filter(Boolean);
	const first = (tokens[0] ?? '').toUpperCase();
	let fallbackCode = '';
	if (
		(first === 'X' ||
			first === 'XI' ||
			first === 'XII' ||
			first === '10' ||
			first === '11' ||
			first === '12') &&
		tokens.length >= 2
	) {
		fallbackCode = tokens[1].toUpperCase();
	}
	if (fallbackCode && MAJOR_LABELS[fallbackCode]) {
		return { majorCode: fallbackCode, majorName: MAJOR_LABELS[fallbackCode] };
	}
	if (fallbackCode) {
		return { majorCode: fallbackCode, majorName: `Program Keahlian ${fallbackCode}` };
	}
	return { majorCode: '-', majorName: 'Belum ditentukan' };
}

export function buildAvatarInitials(name: string): string {
	const parts = name
		.trim()
		.split(/[\s._-]+/)
		.filter(Boolean);
	if (parts.length === 0) return 'U';
	if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
	return (parts[0][0] + parts[1][0]).toUpperCase();
}
