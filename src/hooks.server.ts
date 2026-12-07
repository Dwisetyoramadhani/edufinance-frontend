import { redirect, type RequestEvent } from '@sveltejs/kit';
import { getDefaultDashboardRoute } from '$shared/constants/routes';
import { readAuthSession } from '$shared/lib/auth-session';

export async function handle({
	event,
	resolve
}: {
	event: RequestEvent;
	resolve: (event: RequestEvent) => Promise<Response>;
}): Promise<Response> {
	const pathname = event.url.pathname;
	event.locals.accessToken = event.cookies.get('edufinance_access_token');
	const session = event.locals.accessToken
		? readAuthSession(event.locals.accessToken)
		: null;
	if (event.locals.accessToken && !session) {
		event.cookies.delete('edufinance_access_token', { path: '/' });
		event.cookies.delete('edufinance_username', { path: '/' });
		event.locals.accessToken = undefined;
	}
	const username = session ? event.cookies.get('edufinance_username') || session.role : undefined;
	event.locals.user = session
		? {
				id: session.id,
				username: username!,
				fullName: username!,
				initials: username!
					.split(/[._\s-]+/)
					.filter(Boolean)
					.slice(0, 2)
					.map((part) => part[0].toUpperCase())
					.join(''),
				role: session.role
			}
		: null;

	const user = event.locals.user;
	const isLoginPage = pathname === '/login';
	const isProtectedPage =
		pathname === '/admin' ||
		pathname.startsWith('/admin/') ||
		pathname === '/kepala-sekolah' ||
		pathname.startsWith('/kepala-sekolah/') ||
		pathname === '/siswa' ||
		pathname.startsWith('/siswa/');

	if (isLoginPage && user) redirect(303, getDefaultDashboardRoute(user.role));
	if ((pathname === '/' || isProtectedPage) && !user) redirect(303, '/login');
	if (pathname === '/' && user) redirect(303, getDefaultDashboardRoute(user.role));

	if (pathname === '/siswa' || pathname === '/siswa/dashboard') {
		redirect(307, '/siswa/bills');
	}

	if (
		user &&
		((pathname.startsWith('/admin') && user.role !== 'admin') ||
			(pathname.startsWith('/kepala-sekolah') && user.role !== 'kepala_sekolah') ||
			(pathname.startsWith('/siswa') && user.role !== 'siswa'))
	) {
		redirect(303, getDefaultDashboardRoute(user.role));
	}

	return resolve(event);
}
