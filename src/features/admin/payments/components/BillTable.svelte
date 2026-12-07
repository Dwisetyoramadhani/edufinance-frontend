<script lang="ts">
	import { FileText, ChevronLeft, ChevronRight } from 'lucide-svelte';
	import StatusBadge from '$shared/components/ui/StatusBadge.svelte';
	import { formatCurrency } from '$shared/utils/format-currency';
	import type { BillStatus, StudentBill } from '$shared/types/bill.type';

	interface Props {
		bills: StudentBill[];
		selectedBillId: number | null;
		totalBillsCount?: number;
		currentPage?: number;
		pageSize?: number;
		onSelectBill: (bill: StudentBill) => void;
		onOpenReceipt: (bill: StudentBill) => void;
		onPageChange?: (page: number) => void;
	}

	let {
		bills,
		selectedBillId,
		totalBillsCount = 1250,
		currentPage = 1,
		pageSize = 5,
		onSelectBill,
		onOpenReceipt,
		onPageChange = () => {}
	}: Props = $props();

	let totalPages = $derived(Math.max(1, Math.ceil(totalBillsCount / pageSize)));

	const statusConfig: Record<
		BillStatus,
		{ label: string; variant: 'success' | 'warning' | 'danger' }
	> = {
		paid: { label: 'Lunas', variant: 'success' },
		installment: { label: 'Cicilan', variant: 'warning' },
		overdue: { label: 'Menunggak', variant: 'danger' }
	};
</script>

<div
	class="flex flex-col overflow-hidden rounded-2xl border border-slate-200/90 bg-white shadow-xs"
>
	<div class="overflow-x-auto">
		<table class="min-w-full divide-y divide-slate-200/80 text-left">
			<thead class="bg-slate-50/90">
				<tr>
					<th class="px-5 py-3.5 text-[11.5px] font-semibold text-slate-600">NIS</th>
					<th class="px-4 py-3.5 text-[11.5px] font-semibold text-[#1d63eb]">Nama &amp; Kelas</th>
					<th class="px-4 py-3.5 text-[11.5px] font-semibold text-slate-600">Jenis Tagihan</th>
					<th class="px-4 py-3.5 text-right text-[11.5px] font-semibold text-slate-600">Nominal</th>
					<th class="px-4 py-3.5 text-[11.5px] font-semibold text-slate-600">Status</th>
					<th class="px-5 py-3.5 text-right text-[11.5px] font-semibold text-slate-600">Aksi</th>
				</tr>
			</thead>
			<tbody class="divide-y divide-slate-100 bg-white text-[13px]">
				{#if bills.length === 0}
					<tr>
						<td colspan="6" class="px-5 py-10 text-center text-sm text-slate-500">
							Tidak ada tagihan siswa yang cocok dengan filter pencarian.
						</td>
					</tr>
				{:else}
					{#each bills as bill (bill.id)}
						{@const isSelected = bill.id === selectedBillId}
						{@const cfg = statusConfig[bill.status]}
						<tr
							onclick={() => onSelectBill(bill)}
							class="cursor-pointer transition-colors {isSelected
								? 'bg-blue-50/55'
								: 'hover:bg-slate-50/80'}"
						>
							<td class="px-5 py-4 text-[13px] font-medium whitespace-nowrap text-slate-500 tabular-nums">
								{bill.nis}
							</td>

							<td class="px-4 py-4">
								<div class="font-bold text-slate-900">{bill.studentName}</div>
								<div class="mt-0.5 text-[11.5px] text-slate-500">{bill.studentClass}</div>
							</td>

							<td class="px-4 py-4 text-[13px] font-medium text-slate-700">
								<div>{bill.billType}</div>
								{#if bill.period}
									<div class="mt-0.5 text-[11px] text-slate-400">Periode {bill.period}</div>
								{/if}
							</td>

							<td
								class="px-4 py-4 text-right text-[13px] font-semibold whitespace-nowrap text-slate-800 tabular-nums"
							>
								<div>{formatCurrency(bill.amount)}</div>
								{#if (bill.pendingAmount ?? 0) > 0}
									<div class="mt-0.5 text-[11px] font-medium text-amber-700">
										Pending: {formatCurrency(bill.pendingAmount ?? 0)}
									</div>
								{/if}
							</td>

							<td class="px-4 py-4 whitespace-nowrap">
								<div class="flex flex-wrap items-center gap-1.5">
									<StatusBadge variant={cfg.variant}>{cfg.label}</StatusBadge>
									{#if bill.hasPendingPayment || (bill.pendingAmount ?? 0) > 0}
										<StatusBadge variant="warning">Pending Verifikasi</StatusBadge>
									{/if}
								</div>
							</td>

							<td
								class="px-5 py-4 text-right whitespace-nowrap"
								onclick={(e) => e.stopPropagation()}
							>
								{#if bill.status === 'paid'}
									<button
										type="button"
										onclick={() => onOpenReceipt(bill)}
										title="Lihat Kuitansi"
										aria-label="Lihat kuitansi {bill.studentName}"
										class="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-blue-100 bg-blue-50/70 text-[#1d63eb] transition-colors hover:border-blue-200 hover:bg-blue-100/80"
									>
										<FileText class="h-4 w-4" />
									</button>
								{:else if bill.status === 'installment'}
									<button
										type="button"
										onclick={() => onSelectBill(bill)}
										class="inline-flex items-center justify-center rounded-lg bg-[#1456d6] px-3.5 py-1.5 text-xs font-semibold text-white shadow-xs transition-colors hover:bg-[#0f46b3]"
									>
										Lunasi
									</button>
								{:else}
									<button
										type="button"
										onclick={() => onSelectBill(bill)}
										class="inline-flex items-center justify-center rounded-lg bg-[#1456d6] px-3.5 py-1.5 text-xs font-semibold text-white shadow-xs transition-colors hover:bg-[#0f46b3]"
									>
										Bayar
									</button>
								{/if}
							</td>
						</tr>
					{/each}
				{/if}
			</tbody>
		</table>
	</div>

	<div
		class="mt-auto flex flex-wrap items-center justify-between gap-3 border-t border-slate-200/80 bg-slate-50/60 px-5 py-3.5"
	>
		<p class="text-xs text-slate-500">
			Menampilkan <strong class="font-semibold text-slate-700">{bills.length}</strong> dari
			<strong class="font-semibold text-slate-700">{totalBillsCount.toLocaleString('id-ID')}</strong>
			tagihan siswa
		</p>

		<div class="flex items-center gap-1.5">
			<button
				type="button"
				disabled={currentPage <= 1}
				onclick={() => onPageChange(currentPage - 1)}
				aria-label="Halaman sebelumnya"
				class="inline-flex h-7 w-7 items-center justify-center rounded-lg border border-slate-200 bg-white text-slate-600 transition-colors hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-45"
			>
				<ChevronLeft class="h-3.5 w-3.5" />
			</button>

			{#each Array.from({ length: totalPages }, (_, i) => i + 1).filter((p) => p === 1 || p === totalPages || Math.abs(p - currentPage) <= 1) as pageNum (pageNum)}
				<button
					type="button"
					onclick={() => onPageChange(pageNum)}
					class="inline-flex h-7 min-w-7 items-center justify-center rounded-lg px-2 text-xs font-semibold transition-colors {currentPage ===
					pageNum
						? 'bg-[#1456d6] text-white shadow-xs'
						: 'border border-slate-200 bg-white text-slate-600 hover:bg-slate-50'}"
				>
					{pageNum}
				</button>
			{/each}

			<button
				type="button"
				disabled={currentPage >= totalPages}
				onclick={() => onPageChange(currentPage + 1)}
				aria-label="Halaman berikutnya"
				class="inline-flex h-7 w-7 items-center justify-center rounded-lg border border-slate-200 bg-white text-slate-600 transition-colors hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-45"
			>
				<ChevronRight class="h-3.5 w-3.5" />
			</button>
		</div>
	</div>
</div>
