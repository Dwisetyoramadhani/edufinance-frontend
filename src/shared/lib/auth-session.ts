import type { UserRole } from '$shared/types/role.type';

export interface AuthSession {
	id: number;
	role: UserRole;
	expiresAt: number;
}

/** Reads JWT claims for frontend routing; the backend remains responsible for signature validation. */
export function readAuthSession(token: string): AuthSession | null {
	try {
		const payload = token.split('.')[1];
		if (!payload) return null;

		const claims = JSON.parse(Buffer.from(payload, 'base64url').toString('utf8')) as {
			sub?: number;
			role?: UserRole;
			exp?: number;
		};
		if (
			!Number.isInteger(claims.sub) ||
			!claims.exp ||
			claims.exp <= Math.floor(Date.now() / 1000) ||
			!claims.role ||
			!['admin', 'kepala_sekolah', 'siswa'].includes(claims.role)
		) {
			return null;
		}

		return { id: claims.sub!, role: claims.role, expiresAt: claims.exp };
	} catch {
		return null;
	}
}
