<script lang="ts">
	import StatusBadge from '$shared/components/ui/StatusBadge.svelte';
	import { formatCurrency } from '$shared/utils/format-currency';
	import type { ApprovalProposal, ApprovalStatus } from '../types/approval-decision.type';

	interface Props {
		proposals: ApprovalProposal[];
		selectedId: number | null;
		onSelect: (proposal: ApprovalProposal) => void;
	}

	let { proposals, selectedId, onSelect }: Props = $props();

	const statusBadge: Record<
		ApprovalStatus,
		{ label: string; variant: 'warning' | 'success' | 'danger' }
	> = {
		pending: { label: 'Menunggu', variant: 'warning' },
		approved: { label: 'Disetujui', variant: 'success' },
		rejected: { label: 'Ditolak', variant: 'danger' }
	};
</script>

<div class="space-y-3.5">
	{#if proposals.length === 0}
		<div
			class="rounded-2xl border border-slate-200/90 bg-white p-8 text-center text-sm text-slate-500 shadow-xs"
		>
			Tidak ada pengajuan anggaran yang cocok dengan filter.
		</div>
	{:else}
		{#each proposals as item (item.id)}
			{@const isSelected = item.id === selectedId}
			{@const badge = statusBadge[item.status]}

			<button
				type="button"
				onclick={() => onSelect(item)}
				class="w-full rounded-2xl bg-white p-5 text-left transition-all {isSelected
					? 'border-2 border-[#1d63eb] shadow-sm shadow-blue-900/5'
					: 'border border-slate-200/90 shadow-xs hover:border-blue-200'}"
			>
				{#if isSelected}
					<div class="mb-1 flex items-center justify-between gap-2">
						<span class="text-[11px] font-bold text-[#1d63eb]">Sedang Ditinjau</span>
						<StatusBadge variant={badge.variant}>{badge.label}</StatusBadge>
					</div>
				{/if}

				<div class="flex items-start justify-between gap-3">
					<div class="min-w-0 flex-1">
						<h3 class="text-[14.5px] leading-snug font-bold text-slate-900">
							{item.activityName}
						</h3>
						<p class="mt-1 text-xs text-slate-500">
							{#if item.status === 'approved' && item.decisionDate}
								Disetujui {item.decisionDate}
								{#if item.realizationNote}&bull; {item.realizationNote}{/if}
							{:else}
								Admin: {item.proposerName.replace(', S.E.', '')} &bull; {item.proposedDateShort}
							{/if}
						</p>
					</div>

					{#if !isSelected}
						<StatusBadge variant={badge.variant}>{badge.label}</StatusBadge>
					{/if}
				</div>

				<div class="my-3.5 border-t border-slate-100"></div>

				<div class="flex items-center justify-between gap-2 text-xs">
					<span class="text-slate-500">Unit: {item.unitShort}</span>
					<span
						class="text-[13px] font-bold tabular-nums {item.status === 'approved'
							? 'text-emerald-700'
							: isSelected
								? 'text-[#1456d6]'
								: 'text-slate-900'}"
					>
						{formatCurrency(item.proposedAmount)}
					</span>
				</div>
			</button>
		{/each}
	{/if}
</div>
