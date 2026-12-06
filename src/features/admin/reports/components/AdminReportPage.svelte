<script lang="ts">
	import ReportFilterBar from './ReportFilterBar.svelte';
	import ReportDocumentPreview from './ReportDocumentPreview.svelte';
	import { REPORT_DATASETS_MOCK, REPORT_TYPE_CARDS } from '../api/getAdminReports.mock';
	import type { ReportKind, SignatoryOption } from '../types/report-filter.type';

	let selectedReport = $state<ReportKind>('cash');
	let selectedPeriod = $state<string>('Mei 2026');
	let selectedSignatory = $state<SignatoryOption>('both');
	let toastMessage = $state<string | null>(null);

	let activeReportMeta = $derived(
		REPORT_TYPE_CARDS.find((c) => c.id === selectedReport) ?? REPORT_TYPE_CARDS[0]
	);
	let activeDataset = $derived(REPORT_DATASETS_MOCK[selectedReport]);

	function handlePrintPdf() {
		toastMessage = `Menyiapkan PDF "${activeReportMeta.title}" periode ${selectedPeriod}...`;
		setTimeout(() => {
			toastMessage = null;
		}, 3500);
		window.print();
	}
</script>

<div class="space-y-5">
	{#if toastMessage}
		<div
			class="rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-xs font-semibold text-emerald-800 shadow-2xs"
		>
			{toastMessage}
		</div>
	{/if}

	<ReportFilterBar
		{selectedReport}
		{selectedPeriod}
		{selectedSignatory}
		onSelectReport={(kind) => (selectedReport = kind)}
		onChangePeriod={(period) => (selectedPeriod = period)}
		onChangeSignatory={(sig) => (selectedSignatory = sig)}
		onPrintPdf={handlePrintPdf}
	/>

	<ReportDocumentPreview
		reportMeta={activeReportMeta}
		dataset={activeDataset}
		period={selectedPeriod}
		signatory={selectedSignatory}
	/>
</div>
