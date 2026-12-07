<script lang="ts">
	import {
		Landmark,
		GraduationCap,
		AlertTriangle,
		ArrowUpDown,
		PieChart,
		FileText
	} from 'lucide-svelte';
	import {
		KEPSEK_REPORT_CARDS,
		KEPSEK_REPORT_DATASETS_MOCK,
		KEPSEK_REPORT_PERIODS,
		type KepsekApprovalFormat,
		type KepsekReportCell,
		type KepsekReportKind,
		type KepsekReportMetric
	} from '../api/getKepsekReports.mock';

	let selectedReport = $state<KepsekReportKind>('cash');
	let selectedPeriod = $state<string>('Mei 2026');
	let approvalFormat = $state<KepsekApprovalFormat>('both');
	let toastMessage = $state<string | null>(null);

	let activeMeta = $derived(
		KEPSEK_REPORT_CARDS.find((c) => c.id === selectedReport) ?? KEPSEK_REPORT_CARDS[0]
	);
	let activeDataset = $derived(KEPSEK_REPORT_DATASETS_MOCK[selectedReport]);

	const iconMap: Record<KepsekReportKind, typeof Landmark> = {
		cash: Landmark,
		payments: GraduationCap,
		arrears: AlertTriangle,
		cashflow: ArrowUpDown,
		budgets: PieChart
	};

	const inactiveIconColor: Record<KepsekReportKind, string> = {
		cash: 'text-[#1456d6]',
		payments: 'text-[#1456d6]',
		arrears: 'text-rose-600',
		cashflow: 'text-teal-600',
		budgets: 'text-[#1456d6]'
	};

	const metricToneClass: Record<KepsekReportMetric['tone'], string> = {
		neutral: 'text-slate-900',
		positive: 'text-emerald-700',
		negative: 'text-rose-600',
		primary: 'text-[#1456d6]'
	};

	function cellClass(cell: KepsekReportCell): string {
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

	function handlePrintPdf() {
		toastMessage = `Menyiapkan PDF "${activeMeta.title}" periode ${selectedPeriod}...`;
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

	<!-- Row 1: 5 Report Type Selector Cards (1 horizontal row) -->
	<section class="overflow-x-auto pb-1">
		<div
			class="grid min-w-[740px] grid-cols-5 gap-3.5 md:min-w-0"
			style="display: grid; grid-template-columns: repeat(5, minmax(0, 1fr)); gap: 0.875rem;"
		>
			{#each KEPSEK_REPORT_CARDS as card (card.id)}
				{@const isActive = selectedReport === card.id}
				{@const Icon = iconMap[card.id]}

				<button
					type="button"
					onclick={() => (selectedReport = card.id)}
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
	<section class="rounded-2xl border border-slate-200/90 bg-white p-5 shadow-xs">
		<div class="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
			<div class="flex flex-wrap items-end gap-3.5">
				<div>
					<label for="kepsek-report-period" class="block text-xs font-bold text-slate-800">
						Periode Laporan
					</label>
					<select
						id="kepsek-report-period"
						bind:value={selectedPeriod}
						class="mt-1.5 block cursor-pointer rounded-full border-slate-200 bg-white py-2 pr-9 pl-4 text-[13px] text-slate-800 focus:border-[#1456d6] focus:ring-[#1456d6]"
					>
						{#each KEPSEK_REPORT_PERIODS as period (period)}
							<option value={period}>{period}</option>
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
				onclick={handlePrintPdf}
				class="inline-flex shrink-0 cursor-pointer items-center justify-center gap-2 rounded-xl bg-[#1456d6] px-5 py-2.5 text-[13px] font-semibold text-white shadow-xs transition-colors hover:bg-[#0f46b3]"
			>
				<FileText class="h-4 w-4 shrink-0" />
				<span>Cetak Laporan PDF</span>
			</button>
		</div>
	</section>

	<!-- Row 3: Official Document Preview -->
	<section class="rounded-2xl border border-slate-200/90 bg-white p-6 shadow-xs sm:p-8">
		<div class="flex flex-wrap items-start justify-between gap-4 border-b-2 border-slate-900 pb-4">
			<div>
				<p class="text-[11px] font-bold tracking-wider text-[#1456d6] uppercase">
					PEMERINTAH PROVINSI JAWA TIMUR &bull; DINAS PENDIDIKAN
				</p>
				<h2 class="mt-1 text-xl font-extrabold tracking-tight text-slate-900 sm:text-[22px]">
					SMK NEGERI 4 BOJONEGORO
				</h2>
				<p class="mt-0.5 text-xs text-slate-500">
					{activeMeta.officialSubtitle} &bull; Periode: {selectedPeriod}
				</p>
			</div>

			<div class="text-left text-xs text-slate-500 sm:text-right">
				<p>
					No. Dokumen: <strong class="font-semibold text-slate-700">{activeMeta.docNumber}</strong>
				</p>
				<p class="mt-0.5">Status: Siap Cetak Kepala Sekolah</p>
			</div>
		</div>

		<div
			class="mt-5 grid grid-cols-1 gap-4 rounded-xl border border-slate-200/70 bg-slate-50/90 p-4 sm:grid-cols-2 lg:grid-cols-4"
		>
			{#each activeDataset.summaryMetrics as metric (metric.label)}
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
						{#each activeDataset.columns as col (col.label)}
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
					{#each activeDataset.rows as row, rIdx (rIdx)}
						<tr class="hover:bg-slate-50/60">
							{#each row as cell, cIdx (cIdx)}
								<td class="px-4 py-3.5 {cellClass(cell)}">
									{cell.value}
								</td>
							{/each}
						</tr>
					{/each}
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
					<p>Bojonegoro, 12 Mei 2026</p>
					<p class="mt-0.5 font-bold text-slate-900">Bendahara Sekolah</p>
					<div class="h-14"></div>
					<p class="font-bold text-slate-900 underline underline-offset-4">Siti Rahmawati, S.E.</p>
				{/if}
			</div>
		</div>
	</section>
</div>
