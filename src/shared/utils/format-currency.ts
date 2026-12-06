const idrFormatter = new Intl.NumberFormat('id-ID', {
	maximumFractionDigits: 0
});

/**
 * Format angka menjadi format mata uang Rupiah: "Rp 148.750.000"
 */
export function formatCurrency(amount: number): string {
	const absFormatted = idrFormatter.format(Math.abs(amount));
	return amount < 0 ? `-Rp ${absFormatted}` : `Rp ${absFormatted}`;
}

/**
 * Format angka transaksi dengan tanda +/-: "+Rp 250.000" atau "-Rp 1.800.000"
 */
export function formatSignedCurrency(amount: number, type: 'income' | 'expense'): string {
	const absFormatted = idrFormatter.format(Math.abs(amount));
	return type === 'income' ? `+Rp ${absFormatted}` : `-Rp ${absFormatted}`;
}
