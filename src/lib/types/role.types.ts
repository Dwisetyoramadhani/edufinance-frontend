export type UserRole = 'kepala_sekolah' | 'admin' | 'siswa';

export interface AuthUser {
	id: number;
	username: string;
	fullName: string;
	initials: string;
	role: UserRole;
}

export const ROLE_LABELS: Record<UserRole, string> = {
	kepala_sekolah: 'Kepala Sekolah',
	admin: 'Admin (Bendahara)',
	siswa: 'Siswa'
};

export function getRoleLabel(role: UserRole): string {
	return ROLE_LABELS[role];
}
