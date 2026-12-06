import { ADMIN_DASHBOARD_MOCK } from '$features/admin/dashboard';
import type { AuthUser } from '$shared/types/role.type';
import type { LayoutServerLoad } from './$types';

export const load: LayoutServerLoad = ({ locals }) => {
	const user: AuthUser = locals.user ?? {
		id: 1,
		username: 'siti.rahmawati',
		fullName: 'Siti Rahmawati, S.E.',
		initials: 'SR',
		role: 'admin'
	};

	const pendingBudgetCount = ADMIN_DASHBOARD_MOCK.pendingBudgets.filter(
		(item) => item.status === 'pending'
	).length;

	return {
		user,
		pendingBudgetCount,
		academicPeriod: ADMIN_DASHBOARD_MOCK.academicPeriod
	};
};
