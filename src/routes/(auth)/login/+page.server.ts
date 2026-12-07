import { fail, redirect } from '@sveltejs/kit';
import { login } from '$features/auth/api/login.api';
import { getDefaultDashboardRoute } from '$shared/constants/routes';
import { readAuthSession } from '$shared/lib/auth-session';
import { HttpError } from '$shared/utils/error-handler';
import type { Actions } from './$types';

export const actions: Actions = {
	default: async ({ request, cookies }) => {
		const data = await request.formData();
		const identifier = String(data.get('identifier') ?? '').trim();
		const password = String(data.get('password') ?? '');

		if (!identifier || !password) {
			return fail(400, { message: 'Username/NISN dan kata sandi wajib diisi.' });
		}

		let result;
		try {
			result = await login({ identifier, password });
		} catch (error) {
			const message =
				error instanceof HttpError && error.status === 401
					? 'Username/NISN atau kata sandi tidak sesuai.'
					: error instanceof Error
						? error.message
						: 'Tidak dapat menghubungi server login.';
			return fail(error instanceof HttpError ? error.status : 502, { message });
		}

		const session = readAuthSession(result.access_token);
		if (!session) return fail(502, { message: 'Server mengirim token login yang tidak valid.' });

		cookies.set('edufinance_access_token', result.access_token, {
			path: '/',
			httpOnly: true,
			sameSite: 'lax',
			secure: process.env.NODE_ENV === 'production',
			maxAge: Math.min(result.expires_in, session.expiresAt - Math.floor(Date.now() / 1000))
		});
		cookies.set('edufinance_username', identifier, {
			path: '/',
			httpOnly: true,
			sameSite: 'lax',
			secure: process.env.NODE_ENV === 'production',
			maxAge: Math.min(result.expires_in, session.expiresAt - Math.floor(Date.now() / 1000))
		});

		redirect(303, getDefaultDashboardRoute(session.role));
	}
};
