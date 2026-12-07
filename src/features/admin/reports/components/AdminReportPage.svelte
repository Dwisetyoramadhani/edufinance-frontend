<script lang="ts">
	import { onMount } from 'svelte';
	import { getCurrentPeriod } from '$shared/utils/period-options';
	import ReportFilterBar from './ReportFilterBar.svelte';
	import ReportDocumentPreview from './ReportDocumentPreview.svelte';
	import { REPORT_TYPE_CARDS } from '../api/getAdminReports.mock';
	import type {
		ReportKind,
		ReportPreviewDataset,
		SignatoryOption
	} from '../types/report-filter.type';

	let selectedReport = $state<ReportKind>('cash');
	let selectedPeriod = $state<string>(getCurrentPeriod());
	let selectedSignatory = $state<SignatoryOption>('both');
	let dataset = $state<ReportPreviewDataset | null>(null);
	let loading = $state(true);
	let loadError = $state<string | null>(null);
	let branding = $state({
		logo: '/images/logo-edufinance.png',
		agency: 'PEMERINTAH PROVINSI JAWA TIMUR • DINAS PENDIDIKAN',
		school: 'SMK NEGERI 4 BOJONEGORO',
		address: 'Jl. Raya Sekolah, Bojonegoro'
	});

	let activeReportMeta = $derived(
		REPORT_TYPE_CARDS.find((c) => c.id === selectedReport) ?? REPORT_TYPE_CARDS[0]
	);
	let periodLabel = $derived(
		new Intl.DateTimeFormat('id-ID', { month: 'long', year: 'numeric', timeZone: 'UTC' }).format(
			new Date(`${selectedPeriod}-01T00:00:00Z`)
		)
	);
	let reportMeta = $derived({
		...activeReportMeta,
		docNumberPrefix: activeReportMeta.docNumberPrefix.replace(
			/\/\d{4}\/\d{2}$/,
			`/${selectedPeriod.replace('-', '/')}`
		)
	});

	let requestId = 0;
	async function loadDataset(kind: ReportKind, period: string) {
		const currentRequest = ++requestId;
		loading = true;
		loadError = null;
		dataset = null;
		try {
			const response = await fetch(
				`/api/reports/data?${new URLSearchParams({ type: kind, period })}`
			);
			const body = (await response.json()) as ReportPreviewDataset | { error?: string };
			if (!response.ok) throw new Error('error' in body ? body.error : 'Gagal memuat laporan.');
			if (currentRequest === requestId) dataset = body as ReportPreviewDataset;
		} catch (error) {
			if (currentRequest === requestId) {
				loadError = error instanceof Error ? error.message : 'Gagal memuat laporan.';
				dataset = null;
			}
		} finally {
			if (currentRequest === requestId) loading = false;
		}
	}

	onMount(() => {
		void loadDataset(selectedReport, selectedPeriod);
	});

	function handleLogoChange(event: Event) {
		const file = (event.currentTarget as HTMLInputElement).files?.[0];
		if (!file) return;
		if (!file.type.startsWith('image/')) {
			loadError = 'Pilih file gambar untuk logo.';
			return;
		}
		if (file.size > 1_500_000) {
			loadError = 'Ukuran logo maksimal 1,5 MB.';
			return;
		}
		const reader = new FileReader();
		reader.onload = () => {
			if (typeof reader.result === 'string') branding.logo = reader.result;
		};
		reader.readAsDataURL(file);
	}

	async function handlePrintPdf() {
		if (!dataset) return;
		await document.fonts.ready;
		window.print();
	}
</script>

<div class="space-y-5">
	<ReportFilterBar
		{selectedReport}
		{selectedPeriod}
		{selectedSignatory}
		isLoading={loading || !dataset}
		onSelectReport={(kind: ReportKind) => {
			selectedReport = kind;
			void loadDataset(kind, selectedPeriod);
		}}
		onChangePeriod={(period: string) => {
			selectedPeriod = period;
			void loadDataset(selectedReport, period);
		}}
		onChangeSignatory={(sig: SignatoryOption) => (selectedSignatory = sig)}
		onPrintPdf={handlePrintPdf}
	/>

	<section class="report-controls rounded-2xl border border-slate-200/90 bg-white p-4 shadow-xs sm:p-5">
		<div class="mb-4">
			<h2 class="text-sm font-bold text-slate-900">Kop dan logo laporan</h2>
			<p class="mt-1 text-xs text-slate-500">Perubahan langsung terlihat di pratinjau dan PDF.</p>
		</div>
		<div class="grid grid-cols-1 gap-4 sm:grid-cols-2 2xl:grid-cols-4">
			<label class="text-xs font-semibold text-slate-700">
				Instansi / dinas
				<input
					value={branding.agency}
					oninput={(event) => (branding.agency = event.currentTarget.value)}
					class="mt-1.5 block w-full rounded-xl border-slate-200 text-sm font-normal"
				/>
			</label>
			<label class="text-xs font-semibold text-slate-700">
				Nama sekolah
				<input
					value={branding.school}
					oninput={(event) => (branding.school = event.currentTarget.value)}
					class="mt-1.5 block w-full rounded-xl border-slate-200 text-sm font-normal"
				/>
			</label>
			<label class="text-xs font-semibold text-slate-700">
				Alamat sekolah
				<input
					value={branding.address}
					oninput={(event) => (branding.address = event.currentTarget.value)}
					class="mt-1.5 block w-full rounded-xl border-slate-200 text-sm font-normal"
				/>
			</label>
			<label class="text-xs font-semibold text-slate-700">
				Logo (gambar, maks. 1,5 MB)
				<input
					type="file"
					accept="image/*"
					onchange={handleLogoChange}
					class="mt-1.5 block w-full rounded-xl border-slate-200 text-xs font-normal"
				/>
			</label>
		</div>
	</section>

	{#if loadError}
		<div
			role="alert"
			class="report-status flex items-center justify-between gap-3 rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-800"
		>
			<span>{loadError}</span>
			<button
				type="button"
				onclick={() => void loadDataset(selectedReport, selectedPeriod)}
				class="shrink-0 font-bold underline"
			>
				Coba lagi
			</button>
		</div>
	{/if}
	{#if loading && !dataset}
		<div class="report-status rounded-2xl border border-slate-200 bg-white p-8 text-center text-sm text-slate-500">
			Memuat data laporan dari server…
		</div>
	{:else if dataset}
		<ReportDocumentPreview
			reportMeta={reportMeta}
			{dataset}
			period={periodLabel}
			{selectedSignatory}
			branding={branding}
		/>
	{/if}
</div>
