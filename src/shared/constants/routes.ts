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
	'/admin/budgets': 'Manajemen Anggaran Kegiatan',
	'/admin/reports': 'Pusat Laporan & Cetak PDF',
	'/kepala-sekolah/dashboard': 'Dashboard Eksekutif Kepala Sekolah',
	'/kepala-sekolah/cash': 'Buku Kas Sekolah',
	'/kepala-sekolah/budgets': 'Manajemen Anggaran Kegiatan',
	'/kepala-sekolah/reports': 'Pusat Laporan & Cetak PDF',
	'/siswa/dashboard': 'Portal Keuangan Siswa',
	'/siswa/bills': 'Portal Keuangan Siswa',
	'/siswa/history': 'Riwayat Pembayaran & Kuitansi'
};
