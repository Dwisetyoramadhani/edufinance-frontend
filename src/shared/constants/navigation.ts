import type { UserRole } from '$shared/types/role.type';

export type NavIconName =
	| 'dashboard'
	| 'payments'
	| 'users'
	| 'cash'
	| 'budgets'
	| 'reports'
	| 'my-bills';

export interface NavItem {
	label: string;
	href: string;
	icon: NavIconName;
	badgeKey?: 'pendingBudgets';
}

export const ROLE_NAV_ITEMS: Record<UserRole, NavItem[]> = {
	admin: [
		{ label: 'Dashboard', href: '/admin/dashboard', icon: 'dashboard' },
		{ label: 'Pembayaran Siswa', href: '/admin/payments', icon: 'payments' },
		{ label: 'Kelola Akun', href: '/admin/master/users', icon: 'users' },
		{ label: 'Kas Sekolah', href: '/admin/cash', icon: 'cash' },
		{
			label: 'Manajemen Anggaran',
			href: '/admin/budgets',
			icon: 'budgets',
			badgeKey: 'pendingBudgets'
		},
		{ label: 'Laporan', href: '/admin/reports', icon: 'reports' }
	],
	kepala_sekolah: [
		{ label: 'Dashboard', href: '/kepala-sekolah/dashboard', icon: 'dashboard' },
		{ label: 'Laporan Keuangan', href: '/kepala-sekolah/reports', icon: 'reports' },
		{
			label: 'Persetujuan Ajuan',
			href: '/kepala-sekolah/budgets',
			icon: 'budgets',
			badgeKey: 'pendingBudgets'
		}
	],
	siswa: [
		{ label: 'Tagihan Saya', href: '/siswa/bills', icon: 'my-bills' },
		{ label: 'Riwayat & Kuitansi', href: '/siswa/history', icon: 'reports' }
	]
};

export function getNavItemsForRole(role: UserRole): NavItem[] {
	return ROLE_NAV_ITEMS[role] ?? [];
}
