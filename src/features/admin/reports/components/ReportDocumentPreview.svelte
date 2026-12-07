<script lang="ts">
	import type {
		ReportPreviewDataset,
		ReportSummaryMetric,
		ReportTableCell,
		ReportTypeCard,
		SignatoryOption
	} from '../types/report-filter.type';

	interface Props {
		reportMeta: ReportTypeCard;
		dataset: ReportPreviewDataset;
		period: string;
		selectedSignatory: SignatoryOption;
		branding: { logo: string; agency: string; school: string; address: string };
	}

	let { reportMeta, dataset, period, selectedSignatory, branding }: Props = $props();
	const printedDate = new Intl.DateTimeFormat('id-ID', {
		day: 'numeric',
		month: 'long',
		year: 'numeric'
	}).format(new Date());

	const metricToneClass: Record<ReportSummaryMetric['tone'], string> = {
		neutral: 'text-slate-900',
		positive: 'text-emerald-700',
		negative: 'text-rose-600',
		primary: 'text-[#1456d6]'
	};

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
</script>

<section class="report-paper rounded-2xl border border-slate-200/90 bg-white p-5 shadow-xs sm:p-8">
	<!-- Official School Header (Kop Surat) -->
	<div class="flex flex-col gap-4 border-b-2 border-slate-900 pb-4 sm:flex-row sm:items-center">
		<img
			src={branding.logo}
			alt="Logo sekolah"
			class="h-14 w-14 shrink-0 object-contain sm:h-16 sm:w-16"
		/>
		<div class="min-w-0 flex-1 text-center">
			<p class="text-[10px] font-bold tracking-wider text-[#1456d6] uppercase sm:text-[11px]">
				{branding.agency}
			</p>
			<h2 class="mt-1 text-lg leading-tight font-extrabold tracking-tight text-slate-900 sm:text-[22px]">
				{branding.school}
			</h2>
			<p class="mt-1 text-[11px] text-slate-500">{branding.address}</p>
			<p class="mt-1 text-xs font-semibold text-slate-700">
				{reportMeta.officialSubtitle} &bull; Periode: {period}
			</p>
		</div>

		<div class="text-center text-xs text-slate-500 sm:min-w-44 sm:text-right">
			<p>
				No. Dokumen: <strong class="font-semibold text-slate-700"
					>{reportMeta.docNumberPrefix}</strong
				>
			</p>
			<p class="mt-0.5">Dicetak: {printedDate}</p>
		</div>
	</div>

	<!-- Summary Strip -->
	<div
		class="mt-5 grid grid-cols-1 gap-4 rounded-xl border border-slate-200/70 bg-slate-50/90 p-4 sm:grid-cols-2 lg:grid-cols-4"
	>
		{#each dataset.summaryMetrics as metric (metric.label)}
			<div>
				<p class="text-[11.5px] font-medium text-slate-500">{metric.label}</p>
				<p class="mt-1 text-base font-extrabold tracking-tight tabular-nums {metricToneClass[metric.tone]}">
					{metric.value}
				</p>
			</div>
		{/each}
	</div>

	<!-- Report Table -->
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
				{#each dataset.rows as row, rIdx (rIdx)}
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

	<!-- Signature Footer -->
	<div class="mt-8 grid grid-cols-1 gap-8 text-xs text-slate-600 sm:grid-cols-2">
		<div>
			{#if selectedSignatory === 'both' || selectedSignatory === 'principal'}
				<p>Mengetahui,</p>
				<p class="mt-0.5 font-bold text-slate-900">Kepala SMKN 4 Bojonegoro</p>
				<div class="h-14"></div>
				<p class="font-bold text-slate-900 underline underline-offset-4">
					Drs. H. Supriyadi, M.Pd.
				</p>
			{/if}
		</div>

		<div class="sm:text-right">
			{#if selectedSignatory === 'both' || selectedSignatory === 'treasurer'}
				<p>Bojonegoro, {printedDate}</p>
				<p class="mt-0.5 font-bold text-slate-900">Bendahara Sekolah</p>
				<div class="h-14"></div>
				<p class="font-bold text-slate-900 underline underline-offset-4">Siti Rahmawati, S.E.</p>
			{/if}
		</div>
	</div>
</section>
