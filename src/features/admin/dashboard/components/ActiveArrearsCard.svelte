<script lang="ts">
	import { resolve } from '$app/paths';
	import StatusBadge from '$shared/components/ui/StatusBadge.svelte';
	import { formatCurrency } from '$shared/utils/format-currency';
	import type { ActiveArrearItem } from '../types/admin-dashboard.type';

	interface Props {
		items: ActiveArrearItem[];
	}

	let { items }: Props = $props();
</script>

<div class="flex flex-col rounded-2xl border border-slate-200/90 bg-white p-6 shadow-xs">
	<div class="flex items-center justify-between gap-2">
		<h2 class="text-[15px] font-bold text-slate-900">Tunggakan &amp; Cicilan Aktif</h2>
		<a
			href={resolve('/(app)/admin/payments')}
			class="text-xs font-semibold text-[#1d63eb] transition-colors hover:text-[#0f46b3]"
		>
			Buka Tagihan
		</a>
	</div>

	<div class="mt-3 divide-y divide-slate-100">
		{#if items.length === 0}
			<div class="py-8 text-center text-xs text-slate-500">
				Tidak ada tunggakan atau cicilan aktif saat ini.
			</div>
		{:else}
			{#each items as item (item.id)}
				<div class="flex items-start justify-between gap-3 py-3.5 first:pt-2 last:pb-1">
					<div class="min-w-0 flex-1">
						<p class="text-[13px] font-bold text-slate-900">
							{item.studentName}
							<span class="font-semibold text-slate-500">&bull; {item.studentClass}</span>
						</p>
						<p class="mt-1 text-[11.5px] leading-relaxed text-slate-500">{item.detail}</p>
					</div>

					<div class="flex shrink-0 flex-col items-end gap-1.5">
						<span
							class="text-[13px] font-bold whitespace-nowrap tabular-nums {item.status === 'overdue'
								? 'text-rose-600'
								: 'text-amber-700'}"
						>
							{formatCurrency(item.remainingAmount)}
						</span>

						<StatusBadge variant={item.status === 'overdue' ? 'danger' : 'warning'}>
							{item.statusLabel}
						</StatusBadge>
					</div>
				</div>
			{/each}
		{/if}
	</div>
</div>
