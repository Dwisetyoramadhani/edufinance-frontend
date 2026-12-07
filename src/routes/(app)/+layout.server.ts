import { apiGet } from '$shared/lib/api-client';
import type { AuthUser } from '$shared/types/role.type';
import { getAcademicPeriodLabel } from '$shared/utils/period-options';
import type { LayoutServerLoad } from './$types';

export const load: LayoutServerLoad = async ({ locals }) => {
	const user: AuthUser = locals.user ?? {
		id: 1,
		username: 'siti.rahmawati',
		fullName: 'Siti Rahmawati, S.E.',
		initials: 'SR',
		role: 'admin'
	};

	let pendingBudgetCount = 0;
	if (locals.accessToken && (user.role === 'admin' || user.role === 'kepala_sekolah')) {
		try {
			const budgets = await apiGet<Array<{ budget_id: number; status: string }>>('/api/budgets', {
				token: locals.accessToken
			});
			pendingBudgetCount = budgets.filter(
				(item) => item.status === 'pending' || item.status === 'submitted'
			).length;
		} catch {
			pendingBudgetCount = 0;
		}
	}

	return {
		user,
		pendingBudgetCount,
		academicPeriod: getAcademicPeriodLabel()
	};
};
