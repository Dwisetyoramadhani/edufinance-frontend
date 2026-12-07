<script lang="ts">
	import StatusBadge from '$shared/components/ui/StatusBadge.svelte';
	import { formatCurrency } from '$shared/utils/format-currency';
	import type { ApprovalLogItem } from '../types/kepsek-dashboard.type';

	interface Props {
		logs: ApprovalLogItem[];
	}

	let { logs }: Props = $props();
</script>

<section class="rounded-2xl border border-slate-200/90 bg-white p-6 shadow-xs">
	<div>
		<h2 class="text-[15px] font-bold text-slate-900">
			Log Pengesahan &amp; Realisasi Anggaran Terbaru
		</h2>
		<p class="mt-0.5 text-xs text-slate-500">
			Seluruh perubahan status pengesahan tercatat otomatis dalam audit log sistem
		</p>
	</div>

	<div class="mt-4 overflow-x-auto rounded-xl border border-slate-200/90">
		<table class="min-w-full divide-y divide-slate-200/80 text-left">
			<thead class="bg-slate-50/90">
				<tr>
					<th class="px-5 py-3 text-[11.5px] font-semibold text-slate-600">Tanggal</th>
					<th class="px-4 py-3 text-[11.5px] font-semibold text-slate-600">Kegiatan / Anggaran</th>
					<th class="px-4 py-3 text-[11.5px] font-semibold text-slate-600">Pengusul (Admin)</th>
					<th class="px-4 py-3 text-right text-[11.5px] font-semibold text-slate-600">
						Pagu Disetujui
					</th>
					<th class="px-4 py-3 text-right text-[11.5px] font-semibold text-slate-600">Realisasi</th>
					<th class="px-5 py-3 text-right text-[11.5px] font-semibold text-slate-600">Status</th>
				</tr>
			</thead>
			<tbody class="divide-y divide-slate-100 bg-white text-[13px]">
				{#if logs.length === 0}
					<tr>
						<td colspan="6" class="px-5 py-8 text-center text-xs text-slate-500">
							Belum ada riwayat pengesahan anggaran.
						</td>
					</tr>
				{:else}
					{#each logs as log (log.id)}
						<tr class="transition-colors hover:bg-slate-50/70">
							<td class="px-5 py-4 text-xs font-medium whitespace-nowrap text-slate-500">
								{log.dateLabel}
							</td>
							<td class="px-4 py-4 font-bold text-slate-900">
								{log.activityName}
							</td>
							<td class="px-4 py-4 text-xs font-medium text-slate-600">
								{log.proposerName}
							</td>
							<td
								class="px-4 py-4 text-right font-semibold whitespace-nowrap text-slate-800 tabular-nums"
							>
								{formatCurrency(log.approvedBudget)}
							</td>
							<td
								class="px-4 py-4 text-right font-bold whitespace-nowrap text-[#1456d6] tabular-nums"
							>
								{formatCurrency(log.realizedAmount)} ({log.realizedPercentage}%)
							</td>
							<td class="px-5 py-4 text-right whitespace-nowrap">
								<StatusBadge variant={log.status === 'approved' ? 'success' : 'danger'}>
									{log.statusLabel}
								</StatusBadge>
							</td>
						</tr>
					{/each}
				{/if}
			</tbody>
		</table>
	</div>
</section>
