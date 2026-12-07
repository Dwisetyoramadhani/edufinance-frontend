<script lang="ts">
	import { resolve } from '$app/paths';
	import { formatSignedCurrency } from '$shared/utils/format-currency';
	import type { RecentTransaction } from '../types/admin-dashboard.type';

	interface Props {
		transactions: RecentTransaction[];
	}

	let { transactions }: Props = $props();
</script>

<div class="flex flex-col rounded-2xl border border-slate-200/90 bg-white p-6 shadow-xs">
	<div class="flex items-center justify-between gap-2">
		<h2 class="text-[15px] font-bold text-slate-900">Transaksi Kas &amp; Pembayaran Terbaru</h2>
		<a
			href={resolve('/(app)/admin/cash')}
			class="text-xs font-semibold text-[#1d63eb] transition-colors hover:text-[#0f46b3]"
		>
			Lihat Buku Kas
		</a>
	</div>

	<div class="mt-4 overflow-x-auto rounded-xl border border-slate-200/90">
		<table class="min-w-full divide-y divide-slate-200/80 text-left">
			<thead class="bg-slate-50/90">
				<tr>
					<th class="px-4 py-3 text-[11.5px] font-semibold text-slate-600">Tanggal</th>
					<th class="px-4 py-3 text-[11.5px] font-semibold text-slate-600">Keterangan</th>
					<th class="px-4 py-3 text-[11.5px] font-semibold text-slate-600">Kategori</th>
					<th class="px-4 py-3 text-right text-[11.5px] font-semibold text-slate-600">Nominal</th>
				</tr>
			</thead>
			<tbody class="divide-y divide-slate-100 bg-white text-[13px]">
				{#if transactions.length === 0}
					<tr>
						<td colspan="4" class="px-4 py-8 text-center text-xs text-slate-500">
							Belum ada transaksi kas atau pembayaran terbaru.
						</td>
					</tr>
				{:else}
					{#each transactions as tx (tx.id)}
						<tr class="transition-colors hover:bg-slate-50/70">
							<td class="px-4 py-3.5 text-xs font-medium whitespace-nowrap text-slate-500">
								{tx.dateLabel}
							</td>
							<td class="px-4 py-3.5 font-medium text-slate-800">
								{tx.description}
							</td>
							<td class="px-4 py-3.5 whitespace-nowrap">
								<span
									class="text-xs font-semibold {tx.type === 'income'
										? 'text-emerald-700'
										: 'text-rose-600'}"
								>
									{tx.categoryLabel}
								</span>
							</td>
							<td
								class="px-4 py-3.5 text-right text-[13px] font-bold whitespace-nowrap tabular-nums {tx.type ===
								'income'
									? 'text-emerald-700'
									: 'text-rose-600'}"
							>
								{formatSignedCurrency(tx.amount, tx.type)}
							</td>
						</tr>
					{/each}
				{/if}
			</tbody>
		</table>
	</div>
</div>
