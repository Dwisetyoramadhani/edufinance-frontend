<script lang="ts">
	import StatusBadge from '$shared/components/ui/StatusBadge.svelte';
	import { formatCurrency } from '$shared/utils/format-currency';
	import type { BudgetProposal, BudgetStatus } from '$shared/types/budget.type';
	import { calculateBudgetSummary } from '../services/budget.service';

	interface Props {
		budgets: BudgetProposal[];
		selectedBudgetId: number | null;
		onSelectBudget: (budget: BudgetProposal) => void;
	}

	let { budgets, selectedBudgetId, onSelectBudget }: Props = $props();

	const statusConfig: Record<
		BudgetStatus,
		{ label: string; variant: 'success' | 'warning' | 'danger' }
	> = {
		approved: { label: 'Disetujui', variant: 'success' },
		pending: { label: 'Menunggu', variant: 'warning' },
		rejected: { label: 'Ditolak', variant: 'danger' }
	};
</script>

<div class="space-y-3.5">
	{#if budgets.length === 0}
		<div
			class="rounded-2xl border border-slate-200/90 bg-white p-8 text-center text-sm text-slate-500 shadow-xs"
		>
			Tidak ada pengajuan anggaran yang cocok dengan filter.
		</div>
	{:else}
		{#each budgets as budget (budget.id)}
			{@const isSelected = budget.id === selectedBudgetId}
			{@const cfg = statusConfig[budget.status]}
			{@const calc = calculateBudgetSummary(budget)}

			<button
				type="button"
				onclick={() => onSelectBudget(budget)}
				class="w-full rounded-2xl bg-white p-5 text-left transition-all {isSelected
					? 'border-2 border-[#1d63eb] shadow-sm shadow-blue-900/5'
					: 'border border-slate-200/90 shadow-xs hover:border-blue-200'}"
			>
				{#if isSelected}
					<div class="mb-1.5 flex items-center justify-between gap-2">
						<span class="text-[11px] font-bold text-[#1d63eb]">
							Dipilih &bull; Simulasi Aktif
						</span>
						<StatusBadge variant={cfg.variant}>{cfg.label}</StatusBadge>
					</div>
				{/if}

				<div class="flex items-start justify-between gap-3">
					<div class="min-w-0 flex-1">
						<h3 class="text-[14.5px] leading-snug font-bold text-slate-900">
							{budget.activityName}
						</h3>
						<p class="mt-1 text-xs text-slate-500">
							Unit: {budget.unitName}
							{#if budget.status !== 'approved'}
								&bull; {budget.proposedDate}
							{/if}
						</p>
					</div>

					{#if !isSelected}
						<StatusBadge variant={cfg.variant}>{cfg.label}</StatusBadge>
					{/if}
				</div>

				{#if budget.status === 'approved'}
					<div class="mt-4 flex items-center justify-between gap-2 text-xs">
						<span class="text-slate-600 tabular-nums">
							Pagu: <strong class="font-semibold text-slate-800"
								>{formatCurrency(calc.totalAllocated)}</strong
							>
						</span>
						<span class="font-bold text-[#1456d6] tabular-nums">
							Realisasi: {calc.realizationPercentage}%
						</span>
					</div>

					<div class="mt-2 h-1.5 w-full overflow-hidden rounded-full bg-slate-100">
						<div
							class="h-full rounded-full bg-[#1d63eb] transition-all duration-500"
							style="width: {Math.min(100, calc.realizationPercentage)}%"
						></div>
					</div>
				{:else}
					<div class="mt-4 flex items-center justify-between gap-2 text-xs">
						<span class="text-slate-600 tabular-nums">
							Usulan: <strong class="font-bold text-slate-900"
								>{formatCurrency(budget.proposedAmount)}</strong
							>
						</span>
						<span class="text-[11.5px] font-medium text-slate-500">
							{budget.status === 'pending' ? 'Menunggu Kepala Sekolah' : 'Ditolak Kepala Sekolah'}
						</span>
					</div>
				{/if}
			</button>
		{/each}
	{/if}
</div>
