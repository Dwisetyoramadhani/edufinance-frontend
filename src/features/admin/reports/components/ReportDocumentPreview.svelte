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
		signatory: SignatoryOption;
	}

	let { reportMeta, dataset, period, signatory }: Props = $props();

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

<section class="rounded-2xl border border-slate-200/90 bg-white p-6 shadow-xs sm:p-8">
	<!-- Official School Header (Kop Surat) -->
	<div
		class="flex flex-wrap items-start justify-between gap-4 border-b-2 border-slate-900 pb-4"
	>
		<div>
			<p class="text-[11px] font-bold tracking-wider text-[#1456d6] uppercase">
				PEMERINTAH PROVINSI JAWA TIMUR &bull; DINAS PENDIDIKAN
			</p>
			<h2 class="mt-1 text-xl font-extrabold tracking-tight text-slate-900 sm:text-[22px]">
				SMK NEGERI 4 BOJONEGORO
			</h2>
			<p class="mt-0.5 text-xs text-slate-500">
				{reportMeta.officialSubtitle} &bull; Periode: {period}
			</p>
		</div>

		<div class="text-left text-xs text-slate-500 sm:text-right">
			<p>
				No. Dokumen: <strong class="font-semibold text-slate-700"
					>{reportMeta.docNumberPrefix}</strong
				>
			</p>
			<p class="mt-0.5">Dicetak: 12 Mei 2026</p>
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
			{#if signatory === 'both' || signatory === 'principal'}
				<p>Mengetahui,</p>
				<p class="mt-0.5 font-bold text-slate-900">Kepala SMKN 4 Bojonegoro</p>
				<div class="h-14"></div>
				<p class="font-bold text-slate-900 underline underline-offset-4">
					Drs. H. Supriyadi, M.Pd.
				</p>
			{/if}
		</div>

		<div class="sm:text-right">
			{#if signatory === 'both' || signatory === 'treasurer'}
				<p>Bojonegoro, 12 Mei 2026</p>
				<p class="mt-0.5 font-bold text-slate-900">Bendahara Sekolah</p>
				<div class="h-14"></div>
				<p class="font-bold text-slate-900 underline underline-offset-4">Siti Rahmawati, S.E.</p>
			{/if}
		</div>
	</div>
</section>
