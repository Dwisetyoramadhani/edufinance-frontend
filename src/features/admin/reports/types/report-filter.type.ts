export type ReportKind = 'cash' | 'payments' | 'arrears' | 'cashflow' | 'budgets';

export type SignatoryOption = 'both' | 'treasurer' | 'principal';

export interface ReportTypeCard {
	id: ReportKind;
	title: string;
	subtitle: string;
	docNumberPrefix: string;
	officialSubtitle: string;
}

export interface ReportSummaryMetric {
	label: string;
	value: string;
	tone: 'neutral' | 'positive' | 'negative' | 'primary';
}

export interface ReportTableCell {
	value: string;
	align?: 'left' | 'right';
	tone?: 'neutral' | 'bold' | 'code' | 'positive' | 'negative';
}

export interface ReportPreviewDataset {
	summaryMetrics: ReportSummaryMetric[];
	columns: { label: string; align?: 'left' | 'right' }[];
	rows: ReportTableCell[][];
}
