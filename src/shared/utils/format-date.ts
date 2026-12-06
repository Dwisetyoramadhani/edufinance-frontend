const shortMonthFormatter = new Intl.DateTimeFormat('id-ID', {
	day: '2-digit',
	month: 'short'
});

const fullDateFormatter = new Intl.DateTimeFormat('id-ID', {
	day: '2-digit',
	month: 'long',
	year: 'numeric'
});

/**
 * Format tanggal pendek Indonesia, contoh: "12 Mei"
 */
export function formatShortDate(date: string | Date): string {
	const d = typeof date === 'string' ? new Date(date) : date;
	if (Number.isNaN(d.getTime())) return String(date);
	return shortMonthFormatter.format(d);
}

/**
 * Format tanggal lengkap Indonesia, contoh: "12 Mei 2026"
 */
export function formatFullDate(date: string | Date): string {
	const d = typeof date === 'string' ? new Date(date) : date;
	if (Number.isNaN(d.getTime())) return String(date);
	return fullDateFormatter.format(d);
}
