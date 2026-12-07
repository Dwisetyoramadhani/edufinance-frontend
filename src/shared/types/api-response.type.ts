/** Bentuk respons paginasi yang dikirim endpoint Rust untuk daftar tagihan/transaksi. */
export interface PaginatedResponse<T> {
	items: T[];
	total: number;
	page: number;
	per_page: number;
}

/** Error API Rust menggunakan `{ error: string }`. */
export interface ApiErrorResponse {
	error: string;
}
