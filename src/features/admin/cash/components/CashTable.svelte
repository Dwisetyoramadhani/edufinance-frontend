<script lang="ts">
	import { Paperclip } from 'lucide-svelte';
	import StatusBadge from '$shared/components/ui/StatusBadge.svelte';
	import { formatCurrency, formatSignedCurrency } from '$shared/utils/format-currency';
	import type { CashCategoryName, CashTransaction } from '$shared/types/transaction.type';

	interface Props {
		transactions: CashTransaction[];
		totalMonthlyMutations?: number;
		periodLabel?: string;
		onViewProof: (transaction: CashTransaction) => void;
	}

	let { transactions, totalMonthlyMutations = 0, periodLabel = '', onViewProof }: Props = $props();

	const categoryVariant: Record<CashCategoryName, 'success' | 'info' | 'danger'> = {
		'SPP Siswa': 'success',
		'Dana BOS': 'success',
		Anggaran: 'info',
		Operasional: 'danger'
	};
	function getCategoryVariant(category: string) {
		return categoryVariant[category] ?? 'info';
	}
</script>

<div
	class="flex flex-col overflow-hidden rounded-2xl border border-slate-200/90 bg-white shadow-xs"
>
	<div class="overflow-x-auto">
		<table class="min-w-full divide-y divide-slate-200/80 text-left">
			<thead class="bg-slate-50/90">
				<tr>
					<th class="px-5 py-3.5 text-[11.5px] font-semibold text-slate-600">Kode</th>
					<th class="px-4 py-3.5 text-[11.5px] font-semibold text-slate-600">Tanggal</th>
					<th class="px-4 py-3.5 text-[11.5px] font-semibold text-slate-600">Uraian Transaksi</th>
					<th class="px-4 py-3.5 text-[11.5px] font-semibold text-slate-600">Kategori</th>
					<th class="px-4 py-3.5 text-[11.5px] font-semibold text-slate-600">Bukti</th>
					<th class="px-4 py-3.5 text-right text-[11.5px] font-semibold text-slate-600">Nominal</th>
					<th class="px-5 py-3.5 text-right text-[11.5px] font-semibold text-slate-600">Saldo</th>
				</tr>
			</thead>
			<tbody class="divide-y divide-slate-100 bg-white text-[13px]">
				{#if transactions.length === 0}
					<tr>
						<td colspan="7" class="px-5 py-10 text-center text-sm text-slate-500">
							Tidak ada transaksi kas yang cocok dengan filter pencarian.
						</td>
					</tr>
				{:else}
					{#each transactions as tx (tx.id)}
						<tr class="transition-colors hover:bg-slate-50/80">
							<td class="px-5 py-4 text-[12.5px] font-semibold text-[#1d63eb] tabular-nums">
								{tx.code}
							</td>

							<td class="px-4 py-4 text-xs font-medium whitespace-nowrap text-slate-500">
								{tx.dateLabel}
							</td>

							<td class="px-4 py-4 font-medium text-slate-800">
								{tx.description}
							</td>

							<td class="px-4 py-4 whitespace-nowrap">
								<StatusBadge variant={getCategoryVariant(tx.category)}>{tx.category}</StatusBadge>
							</td>

							<td class="px-4 py-4 whitespace-nowrap">
								<button
									type="button"
									onclick={() => onViewProof(tx)}
									class="inline-flex items-center gap-1 text-xs font-semibold text-[#1d63eb] transition-colors hover:text-[#0f46b3]"
								>
									<Paperclip class="h-3.5 w-3.5 shrink-0" />
									<span>Bukti</span>
								</button>
							</td>

							<td
								class="px-4 py-4 text-right text-[13px] font-bold whitespace-nowrap tabular-nums {tx.type ===
								'income'
									? 'text-emerald-700'
									: 'text-rose-600'}"
							>
								{formatSignedCurrency(tx.amount, tx.type)}
							</td>

							<td
								class="px-5 py-4 text-right text-[13px] font-bold whitespace-nowrap text-slate-900 tabular-nums"
							>
								{formatCurrency(tx.balanceAfter)}
							</td>
						</tr>
					{/each}
				{/if}
			</tbody>
		</table>
	</div>

	<div
		class="flex flex-wrap items-center justify-between gap-2 border-t border-slate-200/80 bg-slate-50/60 px-5 py-3.5 text-xs text-slate-500"
	>
		<p>Catatan: Transaksi yang telah disahkan tidak dapat dihapus tanpa jejak (audit trail).</p>
		<p class="font-medium text-slate-600 tabular-nums">
			{transactions.length} transaksi ditampilkan • {totalMonthlyMutations} mutasi {periodLabel}
		</p>
	</div>
</div>
