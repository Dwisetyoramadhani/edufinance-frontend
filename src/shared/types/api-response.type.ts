export interface PaginationMeta {
	page: number;
	pageSize: number;
	totalItems: number;
	totalPages: number;
}

export interface ApiResponse<T> {
	success: boolean;
	message?: string;
	data: T;
	meta?: PaginationMeta;
}

export interface ApiErrorResponse {
	success: false;
	status: number;
	message: string;
	errors?: Record<string, string[]>;
}
