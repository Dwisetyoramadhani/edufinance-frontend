<script lang="ts">
	import { X, Printer, CheckCircle2 } from 'lucide-svelte';
	import StatusBadge from '$shared/components/ui/StatusBadge.svelte';
	import { formatCurrency } from '$shared/utils/format-currency';
	import { formatPaymentMethod } from '$shared/utils/payment-helpers';
	import type { ReceiptData } from '$shared/types/bill.type';

	interface Props {
		receipt: ReceiptData | null;
		onClose: () => void;
	}

	let { receipt, onClose }: Props = $props();

	function handlePrint() {
		window.print();
	}
</script>

{#if receipt}
	<div
		class="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/50 p-4 backdrop-blur-[1px]"
		role="dialog"
		aria-modal="true"
		aria-labelledby="receipt-title"
	>
		<div class="w-full max-w-md rounded-2xl border border-slate-200 bg-white p-6 shadow-xl">
			<div class="flex items-start justify-between gap-3">
				<div class="flex items-center gap-2.5">
					<div
						class="flex h-9 w-9 items-center justify-center rounded-xl bg-emerald-50 text-emerald-700"
					>
						<CheckCircle2 class="h-5 w-5" />
					</div>
					<div>
						<h2 id="receipt-title" class="text-base font-bold text-slate-900">
							Kuitansi Pembayaran Siswa
						</h2>
						<p class="text-xs text-slate-500">No. {receipt.receiptNumber}</p>
					</div>
				</div>

				<button
					type="button"
					onclick={onClose}
					aria-label="Tutup kuitansi"
					class="rounded-lg p-1.5 text-slate-400 transition-colors hover:bg-slate-100 hover:text-slate-700"
				>
					<X class="h-4 w-4" />
				</button>
			</div>

			<div class="mt-5 rounded-xl border border-slate-200/80 bg-slate-50/80 p-4 text-xs">
				<div class="flex items-center justify-between border-b border-slate-200/80 pb-3">
					<div>
						<p class="font-bold text-slate-900">SMKN 4 Bojonegoro</p>
						<p class="text-[11px] text-slate-500">Sistem Keuangan Terintegrasi EduFinance</p>
					</div>
					<StatusBadge variant={receipt.status === 'paid' ? 'success' : 'warning'}>
						{receipt.status === 'paid' ? 'Lunas' : 'Cicilan'}
					</StatusBadge>
				</div>

				<dl class="mt-3 space-y-2">
					<div class="flex justify-between gap-2">
						<dt class="text-slate-500">Nama Siswa</dt>
						<dd class="font-semibold text-slate-900">{receipt.studentName}</dd>
					</div>
					<div class="flex justify-between gap-2">
						<dt class="text-slate-500">NIS / Kelas</dt>
						<dd class="font-medium text-slate-800">
							{receipt.nis} &bull; {receipt.studentClass}
						</dd>
					</div>
					<div class="flex justify-between gap-2">
						<dt class="text-slate-500">Jenis Tagihan</dt>
						<dd class="font-medium text-slate-800">{receipt.billType}</dd>
					</div>
					<div class="flex justify-between gap-2">
						<dt class="text-slate-500">Tanggal Bayar</dt>
						<dd class="font-medium text-slate-800">{receipt.paymentDate}</dd>
					</div>
					{#if receipt.paymentMethod}
						<div class="flex justify-between gap-2">
							<dt class="text-slate-500">Metode Bayar</dt>
							<dd class="font-medium text-slate-800">
								{formatPaymentMethod(receipt.paymentMethod)}
							</dd>
						</div>
					{/if}
					<div class="flex justify-between gap-2">
						<dt class="text-slate-500">Petugas</dt>
						<dd class="font-medium text-slate-800">{receipt.cashierName}</dd>
					</div>
				</dl>

				<div class="mt-3 border-t border-slate-200/80 pt-3">
					<div class="flex items-center justify-between">
						<span class="font-semibold text-slate-700">Nominal Dibayar</span>
						<span class="text-base font-extrabold text-[#1456d6] tabular-nums">
							{formatCurrency(receipt.paidAmount)}
						</span>
					</div>
					{#if receipt.remainingAmount > 0}
						<div class="mt-1 flex items-center justify-between text-[11.5px]">
							<span class="text-slate-500">Sisa Tagihan</span>
							<span class="font-semibold text-amber-700 tabular-nums">
								{formatCurrency(receipt.remainingAmount)}
							</span>
						</div>
					{/if}
				</div>
			</div>

			<div class="mt-5 flex items-center justify-end gap-2.5">
				<button
					type="button"
					onclick={onClose}
					class="rounded-xl border border-slate-200 px-4 py-2 text-xs font-semibold text-slate-700 transition-colors hover:bg-slate-50"
				>
					Tutup
				</button>
				<button
					type="button"
					onclick={handlePrint}
					class="inline-flex items-center gap-1.5 rounded-xl bg-[#1456d6] px-4 py-2 text-xs font-semibold text-white shadow-xs transition-colors hover:bg-[#0f46b3]"
				>
					<Printer class="h-3.5 w-3.5" />
					<span>Cetak PDF</span>
				</button>
			</div>
		</div>
	</div>
{/if}
