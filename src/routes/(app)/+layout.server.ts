import { apiGet } from '$shared/lib/api-client';
import type { AuthUser, UserRole } from '$shared/types/role.type';
import { getAcademicPeriodLabel } from '$shared/utils/period-options';
import type { LayoutServerLoad } from './$types';

interface MeResponse {
	user_id: number;
	username: string;
	role: UserRole;
	student?: {
		student_id: number;
		nisn: string;
		name: string;
		class_name: string;
	} | null;
}

function buildInitials(name: string): string {
	return name
		.split(/[._\s-]+/)
		.filter(Boolean)
		.slice(0, 2)
		.map((part) => part[0].toUpperCase())
		.join('');
}

export const load: LayoutServerLoad = async ({ locals }) => {
	let user: AuthUser = locals.user ?? {
		id: 1,
		username: 'siti.rahmawati',
		fullName: 'Siti Rahmawati, S.E.',
		initials: 'SR',
		role: 'admin'
	};

	if (locals.accessToken) {
		try {
			const me = await apiGet<MeResponse>('/api/auth/me', { token: locals.accessToken });
			const displayName = me.student?.name ?? me.username;
			user = {
				...user,
				id: me.user_id,
				username: me.username,
				fullName: displayName,
				initials: buildInitials(displayName) || user.initials,
				role: me.role,
				...(me.student
					? {
							nis: me.student.nisn,
							className: me.student.class_name
						}
					: {})
			};
		} catch {
			// Fall back to cookie-derived user details if /api/auth/me is temporarily unavailable.
		}
	}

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
