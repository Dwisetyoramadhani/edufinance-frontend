<script lang="ts">
	import { CheckCircle2, FileText } from 'lucide-svelte';
	import Badge from '#lib/components/ui/Badge.svelte';
	import { formatCurrency } from '#lib/utils/format-currency.ts';
	import type { BillStatus, StudentBill } from './payment.types.ts';

	interface Props {
		bill: StudentBill | null;
		onSubmitPayment: (billId: number, amount: number, paymentDate: string) => void;
		onOpenReceipt: (bill: StudentBill) => void;
	}

	let { bill, onSubmitPayment, onOpenReceipt }: Props = $props();

	let paymentInput = $state('');
	let paymentDate = $state('2026-05-12');
	let validationError = $state('');

	let remainingAmount = $derived(bill ? Math.max(0, bill.amount - bill.paidAmount) : 0);

	$effect(() => {
		if (bill) {
			const rem = Math.max(0, bill.amount - bill.paidAmount);
			paymentInput = rem > 0 ? String(rem) : '';
			validationError = '';
		}
	});

	const statusConfig: Record<
		BillStatus,
		{ label: string; variant: 'success' | 'warning' | 'danger' }
	> = {
		paid: { label: 'Lunas', variant: 'success' },
		installment: { label: 'Cicilan', variant: 'warning' },
		overdue: { label: 'Menunggak', variant: 'danger' }
	};

	function handleAmountInput(value: string) {
		paymentInput = value;
		if (!bill) return;

		if (value.trim() === '') {
			validationError = 'Nominal pembayaran wajib diisi.';
			return;
		}

		const numeric = Number(value);
		if (Number.isNaN(numeric) || numeric <= 0) {
			validationError = 'Nominal pembayaran tidak boleh nol atau negatif.';
			return;
		}
		if (numeric > remainingAmount) {
			validationError = `Nominal melebihi sisa tagihan (${formatCurrency(remainingAmount)}).`;
			return;
		}
		validationError = '';
	}

	function handleSubmit(e: SubmitEvent) {
		e.preventDefault();
		if (!bill || remainingAmount <= 0) return;

		const numeric = Number(paymentInput);
		if (Number.isNaN(numeric) || numeric <= 0) {
			validationError = 'Nominal pembayaran harus lebih besar dari Rp 0.';
			return;
		}
		if (numeric > remainingAmount) {
			validationError = `Nominal melebihi sisa tagihan (${formatCurrency(remainingAmount)}).`;
			return;
		}
		if (!paymentDate) {
			validationError = 'Tanggal bayar wajib dipilih.';
			return;
		}

		validationError = '';
		onSubmitPayment(bill.id, numeric, paymentDate);
	}
</script>

<div class="flex flex-col rounded-2xl border border-slate-200/90 bg-white p-6 shadow-xs">
	{#if !bill}
		<div class="flex flex-1 flex-col items-center justify-center py-12 text-center">
			<p class="text-sm font-semibold text-slate-700">Belum Ada Tagihan Dipilih</p>
			<p class="mt-1 text-xs text-slate-500">
				Pilih salah satu baris tagihan siswa di tabel untuk mencatat pembayaran.
			</p>
		</div>
	{:else}
		{@const cfg = statusConfig[bill.status]}
		<!-- Card Header -->
		<div class="flex items-center justify-between gap-2">
			<span class="text-xs font-bold text-[#1456d6]">Detail Tagihan Terpilih</span>
			<Badge variant={cfg.variant}>{cfg.label}</Badge>
		</div>

		<!-- Student Identity -->
		<div class="mt-2">
			<h2 class="text-[17px] font-bold text-slate-900">{bill.studentName}</h2>
			<p class="mt-0.5 text-xs text-slate-500">
				NIS {bill.nis} &bull; {bill.studentClass}
			</p>
		</div>

		<!-- Bill Breakdown Box -->
		<div class="mt-5 rounded-xl border border-slate-200/70 bg-slate-50/90 p-4">
			<div class="flex items-center justify-between gap-2 text-xs">
				<span class="text-slate-600">Total Tagihan {bill.billType}</span>
				<span class="font-semibold text-slate-900 tabular-nums">{formatCurrency(bill.amount)}</span>
			</div>

			<div class="mt-2 flex items-center justify-between gap-2 text-xs">
				<span class="text-slate-600">
					Sudah Dibayar{bill.lastPaymentDate ? ` (${bill.lastPaymentDate})` : ''}
				</span>
				<span class="font-semibold text-emerald-700 tabular-nums">
					{formatCurrency(bill.paidAmount)}
				</span>
			</div>

			<div class="my-3 border-t border-slate-200/80"></div>

			<div class="flex items-center justify-between gap-2">
				<span class="text-xs font-bold text-slate-800">Sisa Tagihan</span>
				<span
					class="text-lg font-extrabold tabular-nums {remainingAmount > 0
						? 'text-[#1456d6]'
						: 'text-emerald-700'}"
				>
					{formatCurrency(remainingAmount)}
				</span>
			</div>
		</div>

		{#if remainingAmount > 0}
			<form onsubmit={handleSubmit} class="mt-5 space-y-4">
				<div>
					<label for="payment-amount" class="block text-xs font-bold text-slate-800">
						Nominal Pembayaran (Rp)
					</label>
					<input
						id="payment-amount"
						type="number"
						min="1"
						max={remainingAmount}
						step="1000"
						value={paymentInput}
						oninput={(e) => handleAmountInput((e.currentTarget as HTMLInputElement).value)}
						class="mt-1.5 block w-full rounded-xl border-slate-200 bg-white px-3.5 py-2.5 text-sm font-medium text-slate-900 tabular-nums shadow-2xs focus:border-[#1456d6] focus:ring-[#1456d6]"
					/>

					{#if validationError}
						<p class="mt-1.5 text-[11.5px] font-medium text-rose-600">{validationError}</p>
					{:else}
						<p class="mt-1.5 text-[11.5px] leading-relaxed text-slate-500">
							Validasi otomatis menolak nilai negatif atau melebihi sisa tagihan.
						</p>
					{/if}
				</div>

				<div>
					<label for="payment-date" class="block text-xs font-bold text-slate-800">
						Tanggal Bayar
					</label>
					<input
						id="payment-date"
						type="date"
						bind:value={paymentDate}
						class="mt-1.5 block w-full rounded-xl border-slate-200 bg-white px-3.5 py-2.5 text-sm font-medium text-slate-900 shadow-2xs focus:border-[#1456d6] focus:ring-[#1456d6]"
					/>
				</div>

				<button
					type="submit"
					disabled={Boolean(validationError)}
					class="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-[#1456d6] px-4 py-3 text-[13px] font-semibold text-white shadow-xs transition-colors hover:bg-[#0f46b3] disabled:cursor-not-allowed disabled:opacity-50"
				>
					<CheckCircle2 class="h-4 w-4 shrink-0" />
					<span>Simpan &amp; Cetak Kuitansi</span>
				</button>
			</form>
		{:else}
			<div class="mt-5 space-y-3">
				<div class="rounded-xl border border-emerald-200 bg-emerald-50/70 p-3.5 text-xs text-emerald-800">
					Tagihan ini sudah <strong>Lunas</strong> sepenuhnya. Kuitansi pembayaran siap diunduh atau
					dicetak.
				</div>

				<button
					type="button"
					onclick={() => onOpenReceipt(bill)}
					class="inline-flex w-full items-center justify-center gap-2 rounded-xl border border-blue-200 bg-blue-50/70 px-4 py-2.5 text-[13px] font-semibold text-[#1456d6] transition-colors hover:bg-blue-100/70"
				>
					<FileText class="h-4 w-4 shrink-0" />
					<span>Lihat &amp; Cetak Kuitansi PDF</span>
				</button>
			</div>
		{/if}
	{/if}
</div>
