import type { UserRole } from '#lib/types/role.types.ts';

export type NavIconName =
	| 'dashboard'
	| 'payments'
	| 'cash'
	| 'budgets'
	| 'reports'
	| 'my-bills';

export interface NavItem {
	label: string;
	href: string;
	icon: NavIconName;
	roles: UserRole[];
	badgeKey?: 'pendingBudgets';
}

/**
 * Daftar menu navigasi sidebar sesuai desain & matriks RBAC
 */
export const SIDEBAR_NAV_ITEMS: NavItem[] = [
	{
		label: 'Dashboard',
		href: '/dashboard',
		icon: 'dashboard',
		roles: ['admin', 'kepala_sekolah', 'siswa']
	},
	{
		label: 'Tagihan Saya',
		href: '/my-bills',
		icon: 'my-bills',
		roles: ['siswa']
	},
	{
		label: 'Pembayaran Siswa',
		href: '/payments',
		icon: 'payments',
		roles: ['admin']
	},
	{
		label: 'Kas Sekolah',
		href: '/cash',
		icon: 'cash',
		roles: ['admin', 'kepala_sekolah']
	},
	{
		label: 'Manajemen Anggaran',
		href: '/budgets',
		icon: 'budgets',
		roles: ['admin', 'kepala_sekolah'],
		badgeKey: 'pendingBudgets'
	},
	{
		label: 'Laporan',
		href: '/reports',
		icon: 'reports',
		roles: ['admin', 'kepala_sekolah']
	}
];

export function getNavItemsForRole(role: UserRole): NavItem[] {
	return SIDEBAR_NAV_ITEMS.filter((item) => item.roles.includes(role));
}

export function canRecordPayment(role: UserRole): boolean {
	return role === 'admin';
}

export function canExportReports(role: UserRole): boolean {
	return role === 'admin' || role === 'kepala_sekolah';
}

export function canApproveBudget(role: UserRole): boolean {
	return role === 'kepala_sekolah';
}

export function canRecordCashTransaction(role: UserRole): boolean {
	return role === 'admin';
}
