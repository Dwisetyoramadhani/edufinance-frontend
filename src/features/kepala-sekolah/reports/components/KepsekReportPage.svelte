<script lang="ts">
	import { onMount } from 'svelte';
	import { SvelteURLSearchParams } from 'svelte/reactivity';
	import {
		Landmark,
		GraduationCap,
		AlertTriangle,
		ArrowUpDown,
		PieChart,
		FileText
	} from 'lucide-svelte';
	import { formatFullDate } from '$shared/utils/format-date';
	import { getCurrentPeriod, getRecentPeriodOptions } from '$shared/utils/period-options';
	import type {
		ReportKind,
		ReportPreviewDataset,
		ReportSummaryMetric,
		ReportTableCell,
		SignatoryOption
	} from '$features/admin/reports/types/report-filter.type';
	import { KEPSEK_REPORT_CARDS } from '../api/getKepsekReports.mock';

	const periodOptions = getRecentPeriodOptions(12);

	let selectedReport = $state<ReportKind>('cash');
	let selectedPeriod = $state<string>(getCurrentPeriod());
	let approvalFormat = $state<SignatoryOption>('both');
	let dataset = $state<ReportPreviewDataset | null>(null);
	let loading = $state(true);
	let loadError = $state<string | null>(null);
	let toastMessage = $state<string | null>(null);

	let activeMeta = $derived(
		KEPSEK_REPORT_CARDS.find((c) => c.id === selectedReport) ?? KEPSEK_REPORT_CARDS[0]
	);
	let periodLabel = $derived(
		new Intl.DateTimeFormat('id-ID', { month: 'long', year: 'numeric', timeZone: 'UTC' }).format(
			new Date(`${selectedPeriod}-01T00:00:00Z`)
		)
	);
	let docNumber = $derived(
		activeMeta.docNumber.replace(/\/\d{4}\/\d{2}$/, `/${selectedPeriod.replace('-', '/')}`)
	);
	const printedDateLabel = formatFullDate(new Date());

	const iconMap: Record<ReportKind, typeof Landmark> = {
		cash: Landmark,
		payments: GraduationCap,
		arrears: AlertTriangle,
		cashflow: ArrowUpDown,
		budgets: PieChart
	};

	const inactiveIconColor: Record<ReportKind, string> = {
		cash: 'text-[#1456d6]',
		payments: 'text-[#1456d6]',
		arrears: 'text-rose-600',
		cashflow: 'text-teal-600',
		budgets: 'text-[#1456d6]'
	};

	const metricToneClass: Record<ReportSummaryMetric['tone'], string> = {
		neutral: 'text-slate-900',
		positive: 'text-emerald-700',
		negative: 'text-rose-600',
		primary: 'text-[#1456d6]'
	};

	let requestId = 0;
	async function loadDataset(kind: ReportKind, period: string) {
		const currentRequest = ++requestId;
		loading = true;
		loadError = null;
		dataset = null;
		try {
			const params = new SvelteURLSearchParams({ type: kind, period });
			const response = await fetch(`/api/reports/data?${params}`);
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

	function cellClass(cell: ReportTableCell): string {
		const align = cell.align === 'right' ? 'text-right tabular-nums whitespace-nowrap' : 'text-left';
		switch (cell.tone) {
			case 'code':
				return `${align} font-bold text-slate-900 tabular-nums whitespace-nowrap`;
			case 'bold':
				return `${align} font-bold text-slate-900`;
			case 'positive':
				return `${align} font-bold text-emerald-700`;
			case 'negative':
				return `${align} font-bold text-rose-600`;
			default:
				return `${align} font-medium text-slate-700`;
		}
	}

	async function handlePrintPdf() {
		if (!dataset) return;
		toastMessage = `Menyiapkan PDF "${activeMeta.title}" periode ${periodLabel}...`;
		setTimeout(() => {
			toastMessage = null;
		}, 3500);
		await document.fonts.ready;
		window.print();
	}
</script>

<div class="space-y-5">
	{#if toastMessage}
		<div
			class="report-status rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-xs font-semibold text-emerald-800 shadow-2xs"
		>
			{toastMessage}
		</div>
	{/if}

	<!-- Row 1: 5 Report Type Selector Cards (1 horizontal row) -->
	<section class="report-controls overflow-x-auto pb-1">
		<div
			class="grid min-w-[740px] grid-cols-5 gap-3.5 md:min-w-0"
			style="display: grid; grid-template-columns: repeat(5, minmax(0, 1fr)); gap: 0.875rem;"
		>
			{#each KEPSEK_REPORT_CARDS as card (card.id)}
				{@const isActive = selectedReport === card.id}
				{@const Icon = iconMap[card.id]}

				<button
					type="button"
					onclick={() => {
						selectedReport = card.id;
						void loadDataset(card.id, selectedPeriod);
					}}
					class="flex cursor-pointer flex-col justify-between rounded-2xl p-4 text-left transition-all {isActive
						? 'bg-gradient-to-br from-[#0f56d9] via-[#0b4cd1] to-[#083fb3] text-white shadow-sm shadow-blue-900/15'
						: 'border border-slate-200/90 bg-white text-slate-900 shadow-xs hover:border-blue-200 hover:bg-blue-50/20'}"
				>
					<div>
						<Icon class="h-5 w-5 {isActive ? 'text-white' : inactiveIconColor[card.id]}" />
					</div>

					<div class="mt-4">
						<h2 class="text-[13.5px] leading-snug font-bold">{card.title}</h2>
						<p class="mt-1 text-[11px] {isActive ? 'text-blue-100' : 'text-slate-500'}">
							{isActive ? 'Aktif dipilih' : card.subtitle}
						</p>
					</div>
				</button>
			{/each}
		</div>
	</section>

	<!-- Row 2: Filter & Export Bar -->
	<section class="report-controls rounded-2xl border border-slate-200/90 bg-white p-5 shadow-xs">
		<div class="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
			<div class="flex flex-wrap items-end gap-3.5">
				<div>
					<label for="kepsek-report-period" class="block text-xs font-bold text-slate-800">
						Periode Laporan
					</label>
					<select
						id="kepsek-report-period"
						value={selectedPeriod}
						onchange={(e) => {
							selectedPeriod = e.currentTarget.value;
							void loadDataset(selectedReport, selectedPeriod);
						}}
						class="mt-1.5 block cursor-pointer rounded-full border-slate-200 bg-white py-2 pr-9 pl-4 text-[13px] text-slate-800 focus:border-[#1456d6] focus:ring-[#1456d6]"
					>
						{#each periodOptions as periodOpt (periodOpt.value)}
							<option value={periodOpt.value}>{periodOpt.label}</option>
						{/each}
					</select>
				</div>

				<div>
					<label for="kepsek-approval-format" class="block text-xs font-bold text-slate-800">
						Format Pengesahan
					</label>
					<select
						id="kepsek-approval-format"
						bind:value={approvalFormat}
						class="mt-1.5 block cursor-pointer rounded-full border-slate-200 bg-white py-2 pr-9 pl-4 text-[13px] text-slate-800 focus:border-[#1456d6] focus:ring-[#1456d6]"
					>
						<option value="both">TTD Kepala Sekolah &amp; Bendahara</option>
						<option value="principal">TTD Kepala Sekolah</option>
						<option value="treasurer">TTD Bendahara Sekolah</option>
					</select>
				</div>
			</div>

			<button
				type="button"
				disabled={loading || !dataset}
				onclick={() => void handlePrintPdf()}
				class="inline-flex shrink-0 cursor-pointer items-center justify-center gap-2 rounded-xl bg-[#1456d6] px-5 py-2.5 text-[13px] font-semibold text-white shadow-xs transition-colors hover:bg-[#0f46b3] disabled:cursor-not-allowed disabled:opacity-50"
			>
				<FileText class="h-4 w-4 shrink-0" />
				<span>{loading ? 'Memuat data…' : 'Cetak Laporan PDF'}</span>
			</button>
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
		<div
			class="report-status rounded-2xl border border-slate-200 bg-white p-8 text-center text-sm text-slate-500"
		>
			Memuat data laporan dari server…
		</div>
	{:else if dataset}
		<!-- Row 3: Official Document Preview -->
		<section class="report-sheet rounded-2xl border border-slate-200/90 bg-white p-6 shadow-xs sm:p-8">
			<div class="flex flex-wrap items-start justify-between gap-4 border-b-2 border-slate-900 pb-4">
				<div>
					<p class="text-[11px] font-bold tracking-wider text-[#1456d6] uppercase">
						PEMERINTAH PROVINSI JAWA TIMUR &bull; DINAS PENDIDIKAN
					</p>
					<h2 class="mt-1 text-xl font-extrabold tracking-tight text-slate-900 sm:text-[22px]">
						SMK NEGERI 4 BOJONEGORO
					</h2>
					<p class="mt-0.5 text-xs text-slate-500">
						{activeMeta.officialSubtitle} &bull; Periode: {periodLabel}
					</p>
				</div>

				<div class="text-left text-xs text-slate-500 sm:text-right">
					<p>
						No. Dokumen: <strong class="font-semibold text-slate-700">{docNumber}</strong>
					</p>
					<p class="mt-0.5">Status: Siap Cetak Kepala Sekolah</p>
				</div>
			</div>

			<div
				class="mt-5 grid grid-cols-1 gap-4 rounded-xl border border-slate-200/70 bg-slate-50/90 p-4 sm:grid-cols-2 lg:grid-cols-4"
			>
				{#each dataset.summaryMetrics as metric (metric.label)}
					<div>
						<p class="text-[11.5px] font-medium text-slate-500">{metric.label}</p>
						<p
							class="mt-1 text-base font-extrabold tracking-tight tabular-nums {metricToneClass[
								metric.tone
							]}"
						>
							{metric.value}
						</p>
					</div>
				{/each}
			</div>

			<div class="mt-5 overflow-x-auto rounded-xl border border-slate-200/90">
				<table class="min-w-full divide-y divide-slate-200/80">
					<thead class="bg-slate-50/90">
						<tr>
							{#each dataset.columns as col (col.label)}
								<th
									class="px-4 py-3 text-[11.5px] font-semibold text-slate-600 {col.align === 'right'
										? 'text-right'
										: 'text-left'}"
								>
									{col.label}
								</th>
							{/each}
						</tr>
					</thead>
					<tbody class="divide-y divide-slate-100 bg-white text-[13px]">
						{#if dataset.rows.length === 0}
							<tr>
								<td
									colspan={dataset.columns.length}
									class="px-4 py-8 text-center text-xs text-slate-500"
								>
									Tidak ada data laporan pada periode {periodLabel}.
								</td>
							</tr>
						{:else}
							{#each dataset.rows as row, rIdx (rIdx)}
								<tr class="hover:bg-slate-50/60">
									{#each row as cell, cIdx (cIdx)}
										<td class="px-4 py-3.5 {cellClass(cell)}">
											{cell.value}
										</td>
									{/each}
								</tr>
							{/each}
						{/if}
					</tbody>
				</table>
			</div>

			<div class="mt-8 grid grid-cols-1 gap-8 text-xs text-slate-600 sm:grid-cols-2">
				<div>
					{#if approvalFormat === 'both' || approvalFormat === 'principal'}
						<p>Mengetahui &amp; Mengesahkan,</p>
						<p class="mt-0.5 font-bold text-slate-900">Kepala SMKN 4 Bojonegoro</p>
						<div class="h-14"></div>
						<p class="font-bold text-slate-900 underline underline-offset-4">
							Drs. H. Supriyadi, M.Pd.
						</p>
					{/if}
				</div>

				<div class="sm:text-right">
					{#if approvalFormat === 'both' || approvalFormat === 'treasurer'}
						<p>Bojonegoro, {printedDateLabel}</p>
						<p class="mt-0.5 font-bold text-slate-900">Bendahara Sekolah</p>
						<div class="h-14"></div>
						<p class="font-bold text-slate-900 underline underline-offset-4">
							Siti Rahmawati, S.E.
						</p>
					{/if}
				</div>
			</div>
		</section>
	{/if}
</div>
