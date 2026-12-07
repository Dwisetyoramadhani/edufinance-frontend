export interface PeriodOption {
	value: string;
	label: string;
}

const monthYearFormatter = new Intl.DateTimeFormat('id-ID', {
	month: 'long',
	year: 'numeric',
	timeZone: 'UTC'
});

/**
 * Menghasilkan daftar pilihan periode YYYY-MM mundur sebanyak `count` bulan dari bulan saat ini.
 */
export function getRecentPeriodOptions(count = 12, referenceDate = new Date()): PeriodOption[] {
	const year = referenceDate.getUTCFullYear();
	const month = referenceDate.getUTCMonth();
	const options: PeriodOption[] = [];

	for (let offset = 0; offset < count; offset += 1) {
		const d = new Date(Date.UTC(year, month - offset, 1));
		const value = `${d.getUTCFullYear()}-${String(d.getUTCMonth() + 1).padStart(2, '0')}`;
		const rawLabel = monthYearFormatter.format(d);
		const label = rawLabel.charAt(0).toUpperCase() + rawLabel.slice(1);
		options.push({ value, label });
	}

	return options;
}

export function getCurrentPeriod(referenceDate = new Date()): string {
	return `${referenceDate.getUTCFullYear()}-${String(referenceDate.getUTCMonth() + 1).padStart(2, '0')}`;
}

export function getCurrentDateInput(referenceDate = new Date()): string {
	return referenceDate.toISOString().slice(0, 10);
}

export function getCurrentMonthStartInput(referenceDate = new Date()): string {
	return `${getCurrentPeriod(referenceDate)}-01`;
}

export function getAcademicPeriodLabel(referenceDate = new Date()): string {
	const year = referenceDate.getUTCFullYear();
	const month = referenceDate.getUTCMonth() + 1;
	if (month >= 7) {
		return `TA ${year}/${year + 1} • Semester Ganjil`;
	}
	return `TA ${year - 1}/${year} • Semester Genap`;
}
