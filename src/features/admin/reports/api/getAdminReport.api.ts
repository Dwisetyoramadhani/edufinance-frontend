import { apiGet } from '$shared/lib/api-client';
import type { PaginatedResponse } from '$shared/types/api-response.type';
import { HttpError } from '$shared/utils/error-handler';
import type {
	ReportKind,
	ReportPreviewDataset,
	ReportSummaryMetric,
	ReportTableCell
} from '../types/report-filter.type';

interface CashSummary {
	ending_balance: number | string;
	total_income: number | string;
	total_expense: number | string;
}

interface CashTransaction {
	transaction_id: number;
	code: string;
	date: string;
	description: string;
	category_name: string;
	direction: 'in' | 'out';
	amount: number | string;
}

interface Bill {
	bill_id: number;
	nisn: string;
	student_name: string;
	class_name: string;
	bill_type: string;
	amount: number | string;
	paid_amount: number | string;
	remaining_amount: number | string;
	status: string;
}

interface PaymentSummary {
	collected_amount: number | string;
	collected_tx_count: number;
	paid_students_count: number;
	installment_students_count: number;
	total_arrears_amount: number | string;
	overdue_students_count: number;
}

interface Budget {
	budget_id: number;
	unit_name: string;
	activity_name: string;
	period: string;
	proposed_amount: number | string;
	realized_amount: number | string;
	remaining_amount: number | string;
	realization_pct: number | string;
}

const money = (value: number | string) =>
	new Intl.NumberFormat('id-ID', {
		style: 'currency',
		currency: 'IDR',
		maximumFractionDigits: 0
	}).format(Number(value));

const number = (value: number | string) => Number(value) || 0;
const cell = (value: string, tone: ReportTableCell['tone'] = 'neutral'): ReportTableCell => ({ value, tone });
const metric = (
	label: string,
	value: string,
	tone: ReportSummaryMetric['tone'] = 'neutral'
): ReportSummaryMetric => ({ label, value, tone });

export class ReportDataError extends Error {
	constructor(
		public readonly endpoint: string,
		public readonly status: number,
		message: string
	) {
		super(message);
		this.name = 'ReportDataError';
	}
}

async function reportGet<T>(endpoint: string, token: string): Promise<T> {
	try {
		return await apiGet<T>(endpoint, { token });
	} catch (error) {
		throw new ReportDataError(
			endpoint.split('?')[0],
			error instanceof HttpError ? error.status : 502,
			error instanceof Error ? error.message : 'Request backend gagal.'
		);
	}
}

function dateRange(period: string) {
	const match = /^(\d{4})-(0[1-9]|1[0-2])$/.exec(period);
	if (!match) throw new Error('Periode harus menggunakan format YYYY-MM.');
	const [, year, month] = match;
	const lastDay = new Date(Number(year), Number(month), 0).getDate();
	return {
		start_date: `${year}-${month}-01`,
		end_date: `${year}-${month}-${String(lastDay).padStart(2, '0')}`
	};
}

function dateLabel(value: string) {
	const [year, month, day] = value.slice(0, 10).split('-').map(Number);
	return new Intl.DateTimeFormat('id-ID', {
		day: '2-digit',
		month: 'short',
		year: 'numeric',
		timeZone: 'UTC'
	}).format(new Date(Date.UTC(year, month - 1, day)));
}

async function getAllPages<T>(endpoint: string, token: string, params = new URLSearchParams()) {
	params.set('page', '1');
	params.set('per_page', '100');
	const first = await reportGet<PaginatedResponse<T>>(`${endpoint}?${params}`, token);
	const items = [...first.items];
	for (let page = 2; items.length < first.total; page += 1) {
		params.set('page', String(page));
		const next = await reportGet<PaginatedResponse<T>>(`${endpoint}?${params}`, token);
		if (next.items.length === 0) break;
		items.push(...next.items);
	}
	return { ...first, items };
}

async function getBills(period: string, token: string, status?: string) {
	const params = new URLSearchParams({ period });
	if (status) params.set('status', status);
	return getAllPages<Bill>('/api/bills', token, params);
}

export async function getAdminReport(
	type: ReportKind,
	period: string,
	token: string
): Promise<ReportPreviewDataset> {
	const dates = dateRange(period);
	if (type === 'cash') {
		const params = new URLSearchParams(dates);
		const [summary, transactions] = await Promise.all([
			reportGet<CashSummary>(`/api/cash/summary?${params}`, token),
			getAllPages<CashTransaction>('/api/cash/transactions', token, new URLSearchParams(dates))
		]);
		const income = number(summary.total_income);
		const expense = number(summary.total_expense);
		return {
			summaryMetrics: [
				metric('Saldo Awal', money(number(summary.ending_balance) - income + expense)),
				metric('Total Pemasukan', `+${money(income)}`, 'positive'),
				metric('Total Pengeluaran', `-${money(expense)}`, 'negative'),
				metric('Saldo Akhir', money(summary.ending_balance), 'primary')
			],
			columns: [
				{ label: 'Tanggal' },
				{ label: 'Kode' },
				{ label: 'Uraian Transaksi' },
				{ label: 'Pemasukan', align: 'right' },
				{ label: 'Pengeluaran', align: 'right' }
			],
			rows: transactions.items.map((tx) => [
				cell(dateLabel(tx.date)),
				cell(tx.code, 'code'),
				cell(tx.description),
				cell(tx.direction === 'in' ? money(tx.amount) : '-', 'positive'),
				cell(tx.direction === 'out' ? money(tx.amount) : '-', 'negative')
			])
		};
	}

	if (type === 'payments') {
		const [bills, summary] = await Promise.all([
			getBills(period, token),
			reportGet<PaymentSummary>(
				`/api/payments/summary?period=${encodeURIComponent(period)}`,
				token
			)
		]);
		return {
			summaryMetrics: [
				metric('Total Tagihan', `${bills.total} tagihan`),
				metric('Total Terbayar', money(summary.collected_amount), 'positive'),
				metric('Transaksi Terverifikasi', `${summary.collected_tx_count} transaksi`, 'primary'),
				metric('Siswa Mencicil', `${summary.installment_students_count} siswa`)
			],
			columns: [
				{ label: 'NISN' },
				{ label: 'Nama Siswa & Kelas' },
				{ label: 'Jenis Tagihan' },
				{ label: 'Status' },
				{ label: 'Terbayar', align: 'right' }
			],
			rows: bills.items.map((bill) => [
				cell(bill.nisn, 'code'),
				cell(`${bill.student_name} (${bill.class_name})`),
				cell(bill.bill_type),
				cell(bill.status),
				cell(money(bill.paid_amount), 'positive')
			])
		};
	}

	if (type === 'arrears') {
		const bills = await getBills(period, token, 'overdue');
		const remaining = bills.items.reduce((sum, bill) => sum + number(bill.remaining_amount), 0);
		return {
			summaryMetrics: [
				metric('Total Tunggakan', money(remaining), 'negative'),
				metric('Tagihan Menunggak', `${bills.total} tagihan`, 'negative'),
				metric('Periode Laporan', period, 'primary'),
				metric('Status', 'Belum lunas')
			],
			columns: [
				{ label: 'NISN' },
				{ label: 'Nama Siswa & Kelas' },
				{ label: 'Jenis Tagihan' },
				{ label: 'Sisa Tagihan', align: 'right' }
			],
			rows: bills.items.map((bill) => [
				cell(bill.nisn, 'code'),
				cell(`${bill.student_name} (${bill.class_name})`),
				cell(bill.bill_type),
				cell(money(bill.remaining_amount), 'negative')
			])
		};
	}

	if (type === 'cashflow') {
		const transactions = await getAllPages<CashTransaction>(
			'/api/cash/transactions',
			token,
			new URLSearchParams(dates)
		);
		const grouped = new Map<string, { count: number; income: number; expense: number }>();
		for (const tx of transactions.items) {
			const entry = grouped.get(tx.category_name) ?? { count: 0, income: 0, expense: 0 };
			entry.count += 1;
			entry[tx.direction === 'in' ? 'income' : 'expense'] += number(tx.amount);
			grouped.set(tx.category_name, entry);
		}
		const groups = [...grouped.entries()];
		const income = groups.reduce((sum, [, item]) => sum + item.income, 0);
		const expense = groups.reduce((sum, [, item]) => sum + item.expense, 0);
		return {
			summaryMetrics: [
				metric('Total Pemasukan', `+${money(income)}`, 'positive'),
				metric('Total Pengeluaran', `-${money(expense)}`, 'negative'),
				metric('Surplus Bersih', money(income - expense), 'primary'),
				metric('Jumlah Kategori', `${groups.length} kategori`)
			],
			columns: [
				{ label: 'Kategori' },
				{ label: 'Jumlah Mutasi' },
				{ label: 'Pemasukan', align: 'right' },
				{ label: 'Pengeluaran', align: 'right' }
			],
			rows: groups.map(([category, item]) => [
				cell(category, 'bold'),
				cell(`${item.count} transaksi`),
				cell(item.income ? money(item.income) : '-', 'positive'),
				cell(item.expense ? money(item.expense) : '-', 'negative')
			])
		};
	}

	const budgets = await reportGet<Budget[]>(
		`/api/budgets?${new URLSearchParams({ period, status: 'approved' })}`,
		token
	);
	const allocated = budgets.reduce((sum, item) => sum + number(item.proposed_amount), 0);
	const spent = budgets.reduce((sum, item) => sum + number(item.realized_amount), 0);
	return {
		summaryMetrics: [
			metric('Pagu Disetujui', money(allocated)),
			metric('Total Realisasi', money(spent), 'primary'),
			metric('Sisa Anggaran', money(allocated - spent), 'positive'),
			metric('Serapan Anggaran', `${allocated ? ((spent / allocated) * 100).toFixed(1) : '0'}%`)
		],
		columns: [
			{ label: 'Unit Pengusul' },
			{ label: 'Nama Kegiatan' },
			{ label: 'Pagu', align: 'right' },
			{ label: 'Realisasi', align: 'right' },
			{ label: 'Sisa', align: 'right' }
		],
		rows: budgets.map((budget) => [
			cell(budget.unit_name),
			cell(budget.activity_name, 'bold'),
			cell(money(budget.proposed_amount)),
			cell(money(budget.realized_amount), 'positive'),
			cell(money(budget.remaining_amount))
		])
	};
}
