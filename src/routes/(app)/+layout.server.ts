import type { AuthUser } from '#lib/types/role.types.ts';
import { ADMIN_DASHBOARD_MOCK } from '#lib/features/dashboard/dashboard.mock.ts';
import type { LayoutServerLoad } from './$types';

export const load: LayoutServerLoad = ({ locals }) => {
	// Default mock user selama autentikasi backend Rust belum terhubung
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
