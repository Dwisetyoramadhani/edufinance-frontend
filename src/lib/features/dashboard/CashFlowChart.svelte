<script lang="ts">
	import type { CashFlowPoint } from './dashboard.types';

	interface Props {
		rangeLabel: string;
		data: CashFlowPoint[];
	}

	let { rangeLabel, data }: Props = $props();

	let hoveredMonth = $state<string | null>(null);

	let maxVal = $derived.by(() => {
		const values = data.flatMap((d) => [d.incomeMillions, d.expenseMillions]);
		return Math.max(...values, 1) * 1.1;
	});

	function barHeightPercent(value: number): number {
		return Math.max(8, Math.round((value / maxVal) * 100));
	}

	function formatMillions(val: number): string {
		return `Rp ${val.toLocaleString('id-ID', { maximumFractionDigits: 2 })} Jt`;
	}
</script>

<div class="flex flex-col rounded-2xl border border-slate-200/90 bg-white p-6 shadow-xs">
	<!-- Header -->
	<div class="flex flex-wrap items-start justify-between gap-3">
		<div>
			<h2 class="text-[15px] font-bold text-slate-900">Arus Kas Masuk vs Keluar (6 Bulan)</h2>
			<p class="mt-0.5 text-xs text-slate-500">{rangeLabel}</p>
		</div>

		<!-- Legend -->
		<div class="flex items-center gap-4 text-xs font-medium text-slate-600">
			<span class="inline-flex items-center gap-1.5">
				<span class="h-2.5 w-2.5 rounded-[3px] bg-[#1d63eb]"></span>
				Pemasukan
			</span>
			<span class="inline-flex items-center gap-1.5">
				<span class="h-2.5 w-2.5 rounded-[3px] bg-[#38bdf8]"></span>
				Pengeluaran
			</span>
		</div>
	</div>

	<!-- Grouped Bar Chart -->
	<div class="mt-8 flex flex-1 flex-col justify-end">
		<div class="grid h-[196px] grid-cols-6 items-end gap-3 sm:gap-5">
			{#each data as item (item.month)}
				{@const isHovered = hoveredMonth === item.month}
				<div
					class="group relative flex h-full flex-col items-center justify-end"
					role="group"
					aria-label="{item.fullMonth}: Pemasukan {formatMillions(
						item.incomeMillions
					)}, Pengeluaran {formatMillions(item.expenseMillions)}"
					onmouseenter={() => (hoveredMonth = item.month)}
					onmouseleave={() => (hoveredMonth = null)}
				>
					<!-- Hover Tooltip -->
					{#if isHovered}
						<div
							class="pointer-events-none absolute -top-2 z-20 -translate-y-full rounded-lg bg-slate-900 px-2.5 py-1.5 text-[11px] whitespace-nowrap text-white shadow-lg"
						>
							<div class="font-semibold text-slate-200">{item.fullMonth}</div>
							<div class="mt-0.5 flex items-center gap-1.5 tabular-nums">
								<span class="h-1.5 w-1.5 rounded-full bg-[#3b82f6]"></span>
								<span>Masuk: {formatMillions(item.incomeMillions)}</span>
							</div>
							<div class="flex items-center gap-1.5 tabular-nums">
								<span class="h-1.5 w-1.5 rounded-full bg-[#38bdf8]"></span>
								<span>Keluar: {formatMillions(item.expenseMillions)}</span>
							</div>
						</div>
					{/if}

					<!-- Bar Pair -->
					<div class="flex h-[160px] w-full items-end justify-center gap-1.5 sm:gap-2">
						<!-- Pemasukan Bar -->
						<div
							class="w-3.5 rounded-t-full transition-all duration-300 sm:w-4 {item.isCurrent
								? 'bg-[#0b4fd1]'
								: 'bg-[#1d63eb] group-hover:bg-[#1456d6]'}"
							style="height: {barHeightPercent(item.incomeMillions)}%"
						></div>

						<!-- Pengeluaran Bar -->
						<div
							class="w-3.5 rounded-t-full transition-all duration-300 sm:w-4 {item.isCurrent
								? 'bg-[#086e8a]'
								: 'bg-[#38bdf8] group-hover:bg-[#0ea5e9]'}"
							style="height: {barHeightPercent(item.expenseMillions)}%"
						></div>
					</div>

					<!-- Month Label -->
					<span
						class="mt-3 text-xs transition-colors {item.isCurrent
							? 'font-bold text-[#1456d6]'
							: 'font-medium text-slate-500 group-hover:text-slate-800'}"
					>
						{item.month}
					</span>
				</div>
			{/each}
		</div>
	</div>
</div>
