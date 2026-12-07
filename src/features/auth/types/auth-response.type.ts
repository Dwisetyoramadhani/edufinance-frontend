import type { AuthUser } from '$shared/types/role.type';

export interface LoginPayload {
	identifier: string;
	password: string;
	rememberMe: boolean;
}

export interface AuthResponse {
	accessToken: string;
	user: AuthUser;
}
