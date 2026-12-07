import { apiSend } from '$shared/lib/api-client';

export interface LoginRequest {
	identifier: string;
	password: string;
}

export interface LoginResponse {
	access_token: string;
	token_type: 'Bearer';
	expires_in: number;
}

export function login(payload: LoginRequest) {
	return apiSend<LoginResponse>('POST', '/auth/login', payload);
}
