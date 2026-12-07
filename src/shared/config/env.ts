const configuredApiUrl = import.meta.env.PUBLIC_API_URL?.trim();

export const ENV = {
	API_URL: (configuredApiUrl || 'http://localhost:3000').replace(/\/+$/, '')
} as const;
