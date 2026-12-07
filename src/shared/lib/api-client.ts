import { ENV } from '$shared/config/env';
import { HttpError, handleHttpError } from '$shared/utils/error-handler';

interface RequestOptions extends RequestInit {
	token?: string;
}

function buildUrl(endpoint: string): string {
	const path = endpoint.replace(/^\/+/, '');
	if (typeof window !== 'undefined') return `/api/backend/${path}`;
	return `${ENV.API_URL}/${path}`;
}

export async function apiClient<T>(endpoint: string, options: RequestOptions = {}): Promise<T> {
	const { token, headers, ...rest } = options;
	const requestHeaders = new Headers(headers);
	if (!requestHeaders.has('Accept')) requestHeaders.set('Accept', 'application/json');
	if (rest.body && !(rest.body instanceof FormData) && !requestHeaders.has('Content-Type')) {
		requestHeaders.set('Content-Type', 'application/json');
	}
	if (token) requestHeaders.set('Authorization', `Bearer ${token}`);

	const response = await fetch(buildUrl(endpoint), {
		...rest,
		headers: requestHeaders
	});

	if (!response.ok) {
		let serverMessage: string | undefined;
		let fieldErrors: Record<string, string[]> | undefined;
		try {
			const body = (await response.json()) as {
				message?: string;
				error?: string;
				errors?: Record<string, string[]>;
			};
			serverMessage = body?.message ?? body?.error;
			fieldErrors = body?.errors;
		} catch {
			// Ignore JSON parse errors on error responses
		}
		throw new HttpError(response.status, handleHttpError(response.status, serverMessage), fieldErrors);
	}

	if (response.status === 204) return undefined as T;
	return (await response.json()) as T;
}

export function apiGet<T>(endpoint: string, options: Omit<RequestOptions, 'method' | 'body'> = {}) {
	return apiClient<T>(endpoint, { ...options, method: 'GET' });
}

export function apiSend<T>(
	method: 'POST' | 'PUT' | 'PATCH' | 'DELETE',
	endpoint: string,
	data?: unknown,
	options: Omit<RequestOptions, 'method' | 'body'> = {}
) {
	return apiClient<T>(endpoint, {
		...options,
		method,
		...(data === undefined ? {} : { body: JSON.stringify(data) })
	});
}

export function apiUpload<T>(
	endpoint: string,
	formData: FormData,
	options: Omit<RequestOptions, 'method' | 'body'> = {}
) {
	return apiClient<T>(endpoint, {
		...options,
		method: 'POST',
		body: formData
	});
}
