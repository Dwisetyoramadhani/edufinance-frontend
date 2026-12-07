export type UserRole = 'kepala_sekolah' | 'admin' | 'siswa';

export interface AuthUser {
	id: number;
	username: string;
	fullName: string;
	initials: string;
	role: UserRole;
	isRootAdmin?: boolean;
	nis?: string;
	className?: string;
	major?: string;
}

export const ROLE_LABELS: Record<UserRole, string> = {
	kepala_sekolah: 'Kepala Sekolah',
	admin: 'Admin',
	siswa: 'Siswa'
};

export function getRoleLabel(role: UserRole): string {
	return ROLE_LABELS[role];
}
