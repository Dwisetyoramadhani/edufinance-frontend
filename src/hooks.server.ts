import { redirect, type RequestEvent } from '@sveltejs/kit';
import { getDefaultDashboardRoute } from '$shared/constants/routes';
import type { AuthUser } from '$shared/types/role.type';

const ROLE_ROUTE_PREFIX: Record<AuthUser['role'], string> = {
	admin: '/admin',
	kepala_sekolah: '/kepala-sekolah',
	siswa: '/siswa'
};

export async function handle({
	event,
	resolve
}: {
	event: RequestEvent;
	resolve: (event: RequestEvent) => Promise<Response>;
}): Promise<Response> {
	// Default mock user selama autentikasi backend Rust belum terhubung
	const user: AuthUser = event.locals.user ?? {
		id: 1,
		username: 'siti.rahmawati',
		fullName: 'Siti Rahmawati, S.E.',
		initials: 'SR',
		role: 'admin'
	};

	event.locals.user = user;

	const pathname = event.url.pathname;
	const allowedPrefix = ROLE_ROUTE_PREFIX[user.role];

	if (
		(pathname.startsWith('/admin') ||
			pathname.startsWith('/kepala-sekolah') ||
			pathname.startsWith('/siswa')) &&
		!pathname.startsWith(allowedPrefix)
	) {
		redirect(303, getDefaultDashboardRoute(user.role));
	}

	return resolve(event);
}
