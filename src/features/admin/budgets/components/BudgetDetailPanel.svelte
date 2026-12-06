<script lang="ts">
	import { FileText, Plus } from 'lucide-svelte';
	import StatusBadge from '$shared/components/ui/StatusBadge.svelte';
	import { formatCurrency } from '$shared/utils/format-currency';
	import { canRecordExpenseRealization } from '$shared/utils/permissions';
	import type { UserRole } from '$shared/types/role.type';
	import type { BudgetProposal, BudgetStatus } from '$shared/types/budget.type';
	import { calculateBudgetSummary } from '../services/budget.service';

	interface Props {
		budget: BudgetProposal | null;
		role: UserRole;
		onOpenRealization: () => void;
		onPrintLpj: (budget: BudgetProposal) => void;
	}

	let { budget, role, onOpenRealization, onPrintLpj }: Props = $props();

	let calc = $derived(budget ? calculateBudgetSummary(budget) : null);

	const statusBadge: Record<
		BudgetStatus,
		{ label: string; variant: 'success' | 'warning' | 'danger' }
	> = {
		approved: { label: 'Disetujui Kepala Sekolah', variant: 'success' },
		pending: { label: 'Menunggu Kepala Sekolah', variant: 'warning' },
		rejected: { label: 'Ditolak Kepala Sekolah', variant: 'danger' }
	};
</script>

<div class="flex flex-col rounded-2xl border border-slate-200/90 bg-white p-6 shadow-xs">
	{#if !budget || !calc}
		<div class="flex flex-1 flex-col items-center justify-center py-16 text-center">
			<p class="text-sm font-semibold text-slate-700">Belum Ada Anggaran Dipilih</p>
			<p class="mt-1 text-xs text-slate-500">
				Pilih salah satu pengajuan anggaran di sebelah kiri untuk melihat rincian pos dan realisasi.
			</p>
		</div>
	{:else}
		{@const badge = statusBadge[budget.status]}

		<div>
			<div class="flex flex-wrap items-center gap-2.5">
				<h2 class="text-lg font-bold tracking-tight text-slate-900">{budget.activityName}</h2>
				<StatusBadge variant={badge.variant}>{badge.label}</StatusBadge>
			</div>

			<p class="mt-1 text-xs text-slate-500">
				{#if budget.status === 'approved' && budget.approvedBy}
					Disahkan oleh {budget.approvedBy} pada {budget.approvedAt}
				{:else}
					Unit: {budget.unitName} &bull; Diajukan pada {budget.proposedDate}
				{/if}
			</p>

			{#if budget.status === 'approved'}
				<div class="mt-3.5">
					<button
						type="button"
						onclick={() => onPrintLpj(budget)}
						class="inline-flex items-center gap-1.5 rounded-lg border border-blue-100 bg-blue-50/70 px-3 py-1.5 text-xs font-semibold text-[#1456d6] transition-colors hover:border-blue-200 hover:bg-blue-100/70"
					>
						<FileText class="h-3.5 w-3.5 shrink-0" />
						<span>Cetak LPJ PDF</span>
					</button>
				</div>
			{/if}
		</div>

		<div class="my-5 border-t border-slate-200/80"></div>

		<div class="grid grid-cols-1 gap-3 sm:grid-cols-3">
			<div class="rounded-xl border border-slate-200/70 bg-slate-50/70 p-4">
				<p class="text-[11.5px] font-medium text-slate-500">
					{budget.status === 'approved' ? 'Total Anggaran Disetujui' : 'Total Usulan Anggaran'}
				</p>
				<p class="mt-1.5 text-xl font-extrabold tracking-tight text-slate-900 tabular-nums">
					{formatCurrency(calc.totalAllocated)}
				</p>
			</div>

			<div class="rounded-xl border border-slate-200/70 bg-slate-50/70 p-4">
				<p class="text-[11.5px] font-medium text-slate-500">Total Realisasi Pengeluaran</p>
				<p class="mt-1.5 text-xl font-extrabold tracking-tight text-[#1456d6] tabular-nums">
					{formatCurrency(calc.totalRealized)}
				</p>
			</div>

			<div class="rounded-xl border border-slate-200/70 bg-slate-50/70 p-4">
				<p class="text-[11.5px] font-medium text-slate-500">
					Sisa Anggaran ({calc.remainingPercentage}%)
				</p>
				<p class="mt-1.5 text-xl font-extrabold tracking-tight text-emerald-700 tabular-nums">
					{formatCurrency(calc.remainingAmount)}
				</p>
			</div>
		</div>

		<div class="mt-5 overflow-hidden rounded-xl border border-slate-200/80">
			<div class="overflow-x-auto">
				<table class="min-w-full divide-y divide-slate-200/80 text-left">
					<thead class="bg-slate-50/90">
						<tr>
							<th class="px-4 py-3 text-[11.5px] font-semibold text-slate-600">Pos Anggaran</th>
							<th class="px-4 py-3 text-right text-[11.5px] font-semibold text-slate-600">
								Alokasi
							</th>
							<th class="px-4 py-3 text-right text-[11.5px] font-semibold text-slate-600">
								Realisasi
							</th>
							<th class="px-4 py-3 text-right text-[11.5px] font-semibold text-slate-600">Sisa</th>
						</tr>
					</thead>
					<tbody class="divide-y divide-slate-100 bg-white text-[13px]">
						{#each budget.details as item (item.id)}
							{@const itemRemaining = Math.max(0, item.allocatedAmount - item.realizedAmount)}
							<tr class="hover:bg-slate-50/60">
								<td class="px-4 py-3.5 font-medium text-slate-800">{item.description}</td>
								<td class="px-4 py-3.5 text-right whitespace-nowrap text-slate-700 tabular-nums">
									{formatCurrency(item.allocatedAmount)}
								</td>
								<td
									class="px-4 py-3.5 text-right font-semibold whitespace-nowrap text-[#1456d6] tabular-nums"
								>
									{formatCurrency(item.realizedAmount)}
								</td>
								<td
									class="px-4 py-3.5 text-right font-semibold whitespace-nowrap text-emerald-700 tabular-nums"
								>
									{formatCurrency(itemRemaining)}
								</td>
							</tr>
						{/each}
					</tbody>
					<tfoot class="border-t border-slate-200/90 bg-slate-50/70 text-[13px] font-bold">
						<tr>
							<td class="px-4 py-3.5 text-slate-900">Total Kegiatan</td>
							<td class="px-4 py-3.5 text-right whitespace-nowrap text-slate-900 tabular-nums">
								{formatCurrency(calc.totalAllocated)}
							</td>
							<td class="px-4 py-3.5 text-right whitespace-nowrap text-[#1456d6] tabular-nums">
								{formatCurrency(calc.totalRealized)}
							</td>
							<td class="px-4 py-3.5 text-right whitespace-nowrap text-emerald-700 tabular-nums">
								{formatCurrency(calc.remainingAmount)}
							</td>
						</tr>
					</tfoot>
				</table>
			</div>
		</div>

		{#if canRecordExpenseRealization(role)}
			<div class="mt-5">
				<p class="text-xs text-slate-500">
					Realisasi hanya dapat dicatat pada anggaran berstatus disetujui.
				</p>

				<button
					type="button"
					disabled={budget.status !== 'approved'}
					onclick={onOpenRealization}
					class="mt-2.5 inline-flex items-center gap-2 rounded-xl bg-[#1456d6] px-5 py-2.5 text-[13px] font-semibold text-white shadow-xs transition-colors hover:bg-[#0f46b3] disabled:cursor-not-allowed disabled:bg-slate-200 disabled:text-slate-500"
				>
					<Plus class="h-4 w-4 shrink-0" />
					<span>Catat Realisasi Pengeluaran</span>
				</button>
			</div>
		{/if}
	{/if}
</div>
