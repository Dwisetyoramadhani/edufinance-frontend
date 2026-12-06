import { redirect, type RequestEvent } from '@sveltejs/kit';
import { getDefaultDashboardRoute } from '$shared/constants/routes';
import type { AuthUser, UserRole } from '$shared/types/role.type';

const MOCK_USERS: Record<UserRole, AuthUser> = {
	admin: {
		id: 1,
		username: 'siti.rahmawati',
		fullName: 'Siti Rahmawati, S.E.',
		initials: 'SR',
		role: 'admin'
	},
	kepala_sekolah: {
		id: 2,
		username: 'supriyadi',
		fullName: 'Drs. H. Supriyadi, M.Pd.',
		initials: 'HS',
		role: 'kepala_sekolah'
	},
	siswa: {
		id: 3,
		username: '241104',
		fullName: 'Nadia Putri Lestari',
		initials: 'NP',
		role: 'siswa',
		nis: '241104',
		className: 'XI TKJ 2',
		major: 'Teknik Komputer & Jaringan'
	}
};

export async function handle({
	event,
	resolve
}: {
	event: RequestEvent;
	resolve: (event: RequestEvent) => Promise<Response>;
}): Promise<Response> {
	const pathname = event.url.pathname;

	// Dalam mode prototipe (sebelum auth backend Rust), sesuaikan mock user dari prefix route
	if (!event.locals.user) {
		if (pathname.startsWith('/siswa')) {
			event.locals.user = MOCK_USERS.siswa;
		} else if (pathname.startsWith('/kepala-sekolah')) {
			event.locals.user = MOCK_USERS.kepala_sekolah;
		} else {
			event.locals.user = MOCK_USERS.admin;
		}
	}

	const user = event.locals.user;
	if (pathname === '/siswa' || pathname === '/siswa/dashboard') {
		redirect(307, '/siswa/bills');
	}

	if (
		(pathname.startsWith('/admin') && user.role !== 'admin') ||
		(pathname.startsWith('/kepala-sekolah') && user.role !== 'kepala_sekolah') ||
		(pathname.startsWith('/siswa') && user.role !== 'siswa')
	) {
		redirect(303, getDefaultDashboardRoute(user.role));
	}

	return resolve(event);
}
