<script lang="ts">
	import { resolve } from '$app/paths';
	import StatusBadge from '$shared/components/ui/StatusBadge.svelte';
	import { formatCurrency } from '$shared/utils/format-currency';
	import type { AdminBudgetProposalItem } from '../types/kepsek-dashboard.type';

	interface Props {
		items: AdminBudgetProposalItem[];
	}

	let { items }: Props = $props();
</script>

<div class="flex flex-col rounded-2xl border border-slate-200/90 bg-white p-6 shadow-xs">
	<div class="flex items-center justify-between gap-2">
		<h2 class="text-[15px] font-bold text-slate-900">Ajuan dari Admin</h2>
		<a
			href={resolve('/(app)/kepala-sekolah/budgets')}
			class="text-xs font-semibold text-[#1d63eb] transition-colors hover:text-[#0f46b3]"
		>
			Buka Persetujuan
		</a>
	</div>

	<div class="mt-4 space-y-3">
		{#if items.length === 0}
			<div
				class="rounded-xl border border-dashed border-slate-200 bg-slate-50/70 p-6 text-center text-xs text-slate-500"
			>
				Belum ada pengajuan anggaran dari Admin.
			</div>
		{:else}
			{#each items as item (item.id)}
				<a
					href={resolve('/(app)/kepala-sekolah/budgets/[id]', { id: String(item.id) })}
					class="flex items-start justify-between gap-3 rounded-xl border border-slate-200/80 bg-[#f8fafc] p-3.5 transition-colors hover:border-blue-200 hover:bg-blue-50/30"
				>
					<div class="min-w-0 flex-1">
						<h3 class="text-[13px] leading-snug font-bold text-slate-900">{item.title}</h3>
						<p class="mt-1 text-[11.5px] leading-relaxed text-slate-500">{item.subtitle}</p>
					</div>

					<div class="flex shrink-0 flex-col items-end gap-1.5">
						<span
							class="text-[13px] font-bold tabular-nums {item.status === 'approved'
								? 'text-[#1456d6]'
								: 'text-slate-900'}"
						>
							{formatCurrency(item.amount)}
						</span>

						<StatusBadge
							variant={item.status === 'approved'
								? 'success'
								: item.status === 'rejected'
									? 'danger'
									: 'warning'}
						>
							{item.statusLabel}
						</StatusBadge>
					</div>
				</a>
			{/each}
		{/if}
	</div>
</div>
