import { redirect } from '@sveltejs/kit';
import type { RequestHandler } from './$types';

export const POST: RequestHandler = ({ cookies }) => {
	cookies.delete('edufinance_access_token', { path: '/' });
	cookies.delete('edufinance_username', { path: '/' });
	redirect(303, '/login');
};
