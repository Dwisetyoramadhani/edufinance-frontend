import type { UserRole } from '$shared/types/role.type';

export const ROLE_ROUTES: Record<UserRole, { dashboard: string }> = {
	admin: { dashboard: '/admin/dashboard' },
	kepala_sekolah: { dashboard: '/kepala-sekolah/dashboard' },
	siswa: { dashboard: '/siswa/dashboard' }
};

export function getDefaultDashboardRoute(role: UserRole): string {
	return ROLE_ROUTES[role].dashboard;
}

export const ROUTE_TITLES: Record<string, string> = {
	'/admin/dashboard': 'Dashboard Keuangan',
	'/admin/payments': 'Pembayaran & Tagihan Siswa',
	'/admin/cash': 'Buku Kas Sekolah',
	'/admin/budgets': 'Manajemen Anggaran',
	'/admin/reports': 'Laporan Keuangan',
	'/kepala-sekolah/dashboard': 'Dashboard Keuangan',
	'/kepala-sekolah/cash': 'Buku Kas Sekolah',
	'/kepala-sekolah/budgets': 'Manajemen Anggaran',
	'/kepala-sekolah/reports': 'Laporan Keuangan',
	'/siswa/dashboard': 'Dashboard Siswa',
	'/siswa/bills': 'Tagihan Saya'
};
