export class HttpError extends Error {
	constructor(
		public readonly status: number,
		message: string,
		public readonly errors?: Record<string, string[]>
	) {
		super(message);
		this.name = 'HttpError';
	}
}

export function handleHttpError(status: number, fallbackMessage?: string): string {
	switch (status) {
		case 400:
			return fallbackMessage ?? 'Permintaan tidak valid. Periksa kembali input Anda.';
		case 401:
			return 'Sesi Anda telah berakhir. Silakan login kembali.';
		case 403:
			return 'Anda tidak memiliki hak akses untuk tindakan ini.';
		case 404:
			return 'Data yang diminta tidak ditemukan.';
		case 409:
			return fallbackMessage ?? 'Terjadi konflik data atau transaksi duplikat.';
		case 422:
			return fallbackMessage ?? 'Validasi gagal. Periksa kembali data yang dikirim.';
		case 500:
		default:
			return 'Terjadi kesalahan pada server. Silakan coba beberapa saat lagi.';
	}
}
