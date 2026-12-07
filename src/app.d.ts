import type { AuthUser } from '$shared/types/role.type';

declare global {
	namespace App {
		interface Locals {
			user: AuthUser | null;
			accessToken?: string;
		}
	}
}

export {};
