import { json } from '@sveltejs/kit';
import {
	getAdminReport,
	ReportDataError
} from '$features/admin/reports/api/getAdminReport.api';
import type { ReportKind } from '$features/admin/reports/types/report-filter.type';
import type { RequestHandler } from './$types';

const reportKinds: ReportKind[] = ['cash', 'payments', 'arrears', 'cashflow', 'budgets'];

export const GET: RequestHandler = async ({ url, locals }) => {
	if (!locals.accessToken) return json({ error: 'Sesi login tidak ditemukan.' }, { status: 401 });

	const type = url.searchParams.get('type');
	const period = url.searchParams.get('period') ?? '';
	if (!type || !reportKinds.includes(type as ReportKind)) {
		return json({ error: 'Jenis laporan tidak valid.' }, { status: 400 });
	}

	try {
		const dataset = await getAdminReport(type as ReportKind, period, locals.accessToken);
		return json(dataset);
	} catch (error) {
		const status = error instanceof ReportDataError ? error.status : 502;
		const message =
			error instanceof ReportDataError
				? `Endpoint ${error.endpoint} gagal (${error.status}): ${error.message}`
				: error instanceof Error
					? error.message
					: 'Gagal mengambil data laporan.';
		return json({ error: message }, { status });
	}
};
