import { ENV } from '$shared/config/env';
import { HttpError, handleHttpError } from '$shared/utils/error-handler';

interface RequestOptions extends RequestInit {
	token?: string;
}

export async function apiClient<T>(endpoint: string, options: RequestOptions = {}): Promise<T> {
	const { token, headers, ...rest } = options;

	const response = await fetch(`${ENV.API_URL}${endpoint}`, {
		...rest,
		headers: {
			'Content-Type': 'application/json',
			...(token ? { Authorization: `Bearer ${token}` } : {}),
			...headers
		}
	});

	if (!response.ok) {
		let serverMessage: string | undefined;
		let fieldErrors: Record<string, string[]> | undefined;
		try {
			const body = await response.json();
			serverMessage = body?.message;
			fieldErrors = body?.errors;
		} catch {
			// Ignore JSON parse errors on error responses
		}
		throw new HttpError(response.status, handleHttpError(response.status, serverMessage), fieldErrors);
	}

	return response.json() as Promise<T>;
}
