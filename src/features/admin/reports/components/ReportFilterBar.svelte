<script lang="ts">
	import {
		Landmark,
		GraduationCap,
		AlertTriangle,
		ArrowUpDown,
		PieChart,
		FileText
	} from 'lucide-svelte';
	import { REPORT_PERIOD_OPTIONS, REPORT_TYPE_CARDS } from '../api/getAdminReports.mock';
	import type { ReportKind, SignatoryOption } from '../types/report-filter.type';

	interface Props {
		selectedReport: ReportKind;
		selectedPeriod: string;
		selectedSignatory: SignatoryOption;
		onSelectReport: (kind: ReportKind) => void;
		onChangePeriod: (period: string) => void;
		onChangeSignatory: (signatory: SignatoryOption) => void;
		onPrintPdf: () => void;
	}

	let {
		selectedReport,
		selectedPeriod,
		selectedSignatory,
		onSelectReport,
		onChangePeriod,
		onChangeSignatory,
		onPrintPdf
	}: Props = $props();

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
</script>

<div class="space-y-4">
	<!-- 5 Report Type Selector Cards (1 horizontal row) -->
	<section class="overflow-x-auto pb-1">
		<div
			class="grid min-w-[740px] grid-cols-5 gap-3.5 md:min-w-0"
			style="display: grid; grid-template-columns: repeat(5, minmax(0, 1fr)); gap: 0.875rem;"
		>
			{#each REPORT_TYPE_CARDS as card (card.id)}
				{@const isActive = selectedReport === card.id}
				{@const Icon = iconMap[card.id]}

				<button
					type="button"
					onclick={() => onSelectReport(card.id)}
					class="flex flex-col justify-between rounded-2xl p-4 text-left transition-all {isActive
						? 'bg-gradient-to-br from-[#0f56d9] via-[#0b4cd1] to-[#083fb3] text-white shadow-sm shadow-blue-900/15'
						: 'border border-slate-200/90 bg-white text-slate-900 shadow-xs hover:border-blue-200 hover:bg-blue-50/20'}"
				>
					<div>
						<Icon class="h-5 w-5 {isActive ? 'text-white' : inactiveIconColor[card.id]}" />
					</div>

					<div class="mt-4">
						<h2 class="text-[13.5px] leading-snug font-bold">
							{card.title}
						</h2>
						<p class="mt-1 text-[11px] {isActive ? 'text-blue-100' : 'text-slate-500'}">
							{isActive ? 'Aktif dipilih' : card.subtitle}
						</p>
					</div>
				</button>
			{/each}
		</div>
	</section>

	<!-- Filter & Export Bar -->
	<section class="rounded-2xl border border-slate-200/90 bg-white p-5 shadow-xs">
		<div class="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
			<div class="flex flex-wrap items-end gap-3.5">
				<div>
					<label for="report-period" class="block text-xs font-bold text-slate-800">
						Periode Laporan
					</label>
					<select
						id="report-period"
						value={selectedPeriod}
						onchange={(e) => onChangePeriod((e.currentTarget as HTMLSelectElement).value)}
						class="mt-1.5 block rounded-full border-slate-200 bg-white py-2 pr-9 pl-4 text-[13px] text-slate-800 focus:border-[#1456d6] focus:ring-[#1456d6]"
					>
						{#each REPORT_PERIOD_OPTIONS as opt (opt.value)}
							<option value={opt.value}>{opt.label}</option>
						{/each}
					</select>
				</div>

				<div>
					<label for="report-signatory" class="block text-xs font-bold text-slate-800">
						Penandatangan
					</label>
					<select
						id="report-signatory"
						value={selectedSignatory}
						onchange={(e) =>
							onChangeSignatory((e.currentTarget as HTMLSelectElement).value as SignatoryOption)}
						class="mt-1.5 block rounded-full border-slate-200 bg-white py-2 pr-9 pl-4 text-[13px] text-slate-800 focus:border-[#1456d6] focus:ring-[#1456d6]"
					>
						<option value="both">Kepala Sekolah &amp; Bendahara</option>
						<option value="treasurer">Bendahara Sekolah</option>
						<option value="principal">Kepala Sekolah</option>
					</select>
				</div>
			</div>

			<button
				type="button"
				onclick={onPrintPdf}
				class="inline-flex shrink-0 items-center justify-center gap-2 rounded-xl bg-[#1456d6] px-5 py-2.5 text-[13px] font-semibold text-white shadow-xs transition-colors hover:bg-[#0f46b3]"
			>
				<FileText class="h-4 w-4 shrink-0" />
				<span>Cetak Laporan PDF</span>
			</button>
		</div>
	</section>
</div>
