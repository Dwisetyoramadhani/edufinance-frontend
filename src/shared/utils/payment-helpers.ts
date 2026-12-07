import type { PaymentVerificationStatus } from '$shared/types/bill.type';

export const MAX_PROOF_FILE_SIZE = 5 * 1024 * 1024; // 5 MB
export const ALLOWED_PROOF_MIME_TYPES = [
	'image/jpeg',
	'image/png',
	'image/webp',
	'application/pdf'
] as const;

export function formatPaymentMethod(method?: string | null): string {
	switch ((method ?? '').toLowerCase()) {
		case 'qris':
			return 'QRIS';
		case 'bank_transfer':
		case 'rekening_sekolah':
			return 'Rekening Sekolah';
		case 'cash':
			return 'Tunai';
		default:
			return method ? method : 'Tunai';
	}
}

export function normalizePaymentStatus(status?: string | null): PaymentVerificationStatus {
	const value = (status ?? '').toLowerCase();
	if (value === 'pending') return 'pending';
	if (value === 'rejected') return 'rejected';
	return 'verified';
}

export function getPaymentStatusConfig(status?: string | null): {
	label: string;
	variant: 'warning' | 'success' | 'danger' | 'neutral';
} {
	switch ((status ?? '').toLowerCase()) {
		case 'pending':
			return { label: 'Menunggu Verifikasi', variant: 'warning' };
		case 'verified':
		case 'approved':
			return { label: 'Terverifikasi', variant: 'success' };
		case 'rejected':
			return { label: 'Ditolak', variant: 'danger' };
		default:
			return { label: status || '-', variant: 'neutral' };
	}
}

export function buildPaymentProofFileUrl(paymentId: number, proofUrl?: string | null): string {
	if (proofUrl) {
		if (
			proofUrl.startsWith('http://') ||
			proofUrl.startsWith('https://') ||
			proofUrl.startsWith('/api/backend/')
		) {
			return proofUrl;
		}
		if (proofUrl.startsWith('/api/')) {
			return `/api/backend${proofUrl}`;
		}
		return proofUrl;
	}
	return `/api/backend/api/payments/${paymentId}/proof/file`;
}

export function resolveQrisImageUrl(url?: string | null): string | null {
	if (!url || !url.trim()) return null;
	const trimmed = url.trim();
	if (trimmed.startsWith('/api/') && !trimmed.startsWith('/api/backend/')) {
		return `/api/backend${trimmed}`;
	}
	return trimmed;
}

export function formatFileSize(bytes: number): string {
	if (bytes < 1024) return `${bytes} B`;
	if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
	return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
}

export function validateProofFile(file: File | null): string | null {
	if (!file) return 'File bukti pembayaran wajib diunggah.';
	const allowedTypes: readonly string[] = ALLOWED_PROOF_MIME_TYPES;
	const lowerName = file.name.toLowerCase();
	const extAllowed =
		lowerName.endsWith('.jpg') ||
		lowerName.endsWith('.jpeg') ||
		lowerName.endsWith('.png') ||
		lowerName.endsWith('.webp') ||
		lowerName.endsWith('.pdf');
	if (!allowedTypes.includes(file.type) && !extAllowed) {
		return 'Format file harus JPG, PNG, WEBP, atau PDF.';
	}
	if (file.size > MAX_PROOF_FILE_SIZE) {
		return `Ukuran file maksimal 5 MB (file Anda ${formatFileSize(file.size)}).`;
	}
	return null;
}
