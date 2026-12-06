import { redirect } from '@sveltejs/kit';
import { getDefaultDashboardRoute } from '$shared/constants/routes';
import type { PageServerLoad } from './$types';

export const load: PageServerLoad = ({ locals }) => {
	const role = locals.user?.role ?? 'admin';
	redirect(307, getDefaultDashboardRoute(role));
};
