export const ENV = {
	API_URL: import.meta.env.PUBLIC_API_URL ?? 'http://localhost:8080/api'
} as const;
