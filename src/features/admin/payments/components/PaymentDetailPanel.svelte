<script lang="ts">
	import { CheckCircle2, Clock, Eye, FileText } from 'lucide-svelte';
	import StatusBadge from '$shared/components/ui/StatusBadge.svelte';
	import { formatCurrency } from '$shared/utils/format-currency';
	import { formatFullDate } from '$shared/utils/format-date';
	import { getCurrentDateInput } from '$shared/utils/period-options';
	import { formatPaymentMethod, getPaymentStatusConfig } from '$shared/utils/payment-helpers';
	import type { BillPaymentHistoryItem, BillStatus, StudentBill } from '$shared/types/bill.type';

	interface Props {
		bill: StudentBill | null;
		paymentHistory?: BillPaymentHistoryItem[];
		loadingDetail?: boolean;
		onSubmitPayment: (billId: number, amount: number, paymentDate: string) => Promise<void>;
		onOpenReceipt: (bill: StudentBill) => void;
		onPreviewProof?: (entry: BillPaymentHistoryItem) => void;
		onOpenVerificationQueue?: () => void;
	}

	let {
		bill,
		paymentHistory = [],
		loadingDetail = false,
		onSubmitPayment,
		onOpenReceipt,
		onPreviewProof,
		onOpenVerificationQueue
	}: Props = $props();

	let paymentInput = $state('');
	let paymentDate = $state(getCurrentDateInput());
	let validationError = $state('');
	let isSubmitting = $state(false);

	let remainingAmount = $derived(bill ? Math.max(0, bill.amount - bill.paidAmount) : 0);
	let pendingAmount = $derived(bill ? Math.max(0, bill.pendingAmount ?? 0) : 0);
	let unreservedRemaining = $derived(Math.max(0, remainingAmount - pendingAmount));
	let latestVerifiedPayment = $derived(
		paymentHistory.find((entry) => !entry.status || entry.status === 'verified') ?? null
	);
	let latestPaymentDate = $derived(
		latestVerifiedPayment?.paymentDate
			? formatFullDate(latestVerifiedPayment.paymentDate)
			: bill?.lastPaymentDate
	);

	$effect(() => {
		if (bill) {
			const rem = Math.max(0, bill.amount - bill.paidAmount - (bill.pendingAmount ?? 0));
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
		if (numeric > unreservedRemaining) {
			validationError = `Nominal melebihi sisa yang belum direservasi (${formatCurrency(unreservedRemaining)}).`;
			return;
		}
		validationError = '';
	}

	async function handleSubmit(e: SubmitEvent) {
		e.preventDefault();
		if (!bill || unreservedRemaining <= 0 || isSubmitting) return;

		const numeric = Number(paymentInput);
		if (Number.isNaN(numeric) || numeric <= 0) {
			validationError = 'Nominal pembayaran harus lebih besar dari Rp 0.';
			return;
		}
		if (numeric > unreservedRemaining) {
			validationError = `Nominal melebihi sisa yang belum direservasi (${formatCurrency(unreservedRemaining)}).`;
			return;
		}
		if (!paymentDate) {
			validationError = 'Tanggal bayar wajib dipilih.';
			return;
		}

		validationError = '';
		isSubmitting = true;
		try {
			await onSubmitPayment(bill.id, numeric, paymentDate);
		} catch (error) {
			validationError = error instanceof Error ? error.message : 'Gagal mencatat pembayaran.';
		} finally {
			isSubmitting = false;
		}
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
		<div class="flex items-center justify-between gap-2">
			<span class="text-xs font-bold text-[#1456d6]">Detail Tagihan Terpilih</span>
			<StatusBadge variant={cfg.variant}>{cfg.label}</StatusBadge>
		</div>

		<div class="mt-2">
			<h2 class="text-[17px] font-bold text-slate-900">{bill.studentName}</h2>
			<p class="mt-0.5 text-xs text-slate-500">
				NIS {bill.nis} &bull; {bill.studentClass}
			</p>
		</div>

		<div class="mt-5 rounded-xl border border-slate-200/70 bg-slate-50/90 p-4">
			<div class="flex items-center justify-between gap-2 text-xs">
				<span class="text-slate-600">
					Total Tagihan {bill.billType}{bill.period ? ` (${bill.period})` : ''}
				</span>
				<span class="font-semibold text-slate-900 tabular-nums">{formatCurrency(bill.amount)}</span>
			</div>

			<div class="mt-2 flex items-center justify-between gap-2 text-xs">
				<span class="text-slate-600">
					Sudah Dibayar{latestPaymentDate ? ` (${latestPaymentDate})` : ''}
				</span>
				<span class="font-semibold text-emerald-700 tabular-nums">
					{formatCurrency(bill.paidAmount)}
				</span>
			</div>

			{#if pendingAmount > 0}
				<div class="mt-2 flex items-center justify-between gap-2 text-xs">
					<span class="text-amber-700">Menunggu Verifikasi Siswa</span>
					<span class="font-semibold text-amber-700 tabular-nums">
						{formatCurrency(pendingAmount)}
					</span>
				</div>
			{/if}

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

		{#if remainingAmount > 0 && unreservedRemaining <= 0}
			<div class="mt-5 space-y-3">
				<div class="rounded-xl border border-amber-200 bg-amber-50/80 p-3.5 text-xs text-amber-900">
					<div class="flex items-center gap-1.5 font-bold">
						<Clock class="h-4 w-4 text-amber-700" />
						<span>Seluruh Sisa Menunggu Verifikasi</span>
					</div>
					<p class="mt-1 leading-relaxed text-amber-800">
						Siswa telah mengirimkan bukti pembayaran sebesar
						<strong class="tabular-nums">{formatCurrency(pendingAmount)}</strong>. Verifikasi
						pengajuan tersebut melalui Antrean Verifikasi sebelum mencatat pembayaran tunai.
					</p>
				</div>

				{#if onOpenVerificationQueue}
					<button
						type="button"
						onclick={onOpenVerificationQueue}
						class="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-amber-600 px-4 py-2.5 text-[13px] font-semibold text-white shadow-xs transition-colors hover:bg-amber-700"
					>
						<span>Buka Antrean Verifikasi</span>
					</button>
				{/if}
			</div>
		{:else if unreservedRemaining > 0}
			<form onsubmit={handleSubmit} class="mt-5 space-y-4">
				<div>
					<label for="payment-amount" class="block text-xs font-bold text-slate-800">
						Catat Pembayaran Tunai (Rp)
					</label>
					<input
						id="payment-amount"
						type="number"
						min="1"
						max={unreservedRemaining}
						step="1"
						value={paymentInput}
						oninput={(e) => handleAmountInput(e.currentTarget.value)}
						class="mt-1.5 block w-full rounded-xl border-slate-200 bg-white px-3.5 py-2.5 text-sm font-medium text-slate-900 tabular-nums shadow-2xs focus:border-[#1456d6] focus:ring-[#1456d6]"
					/>

					{#if validationError}
						<p class="mt-1.5 text-[11.5px] font-medium text-rose-600">{validationError}</p>
					{:else}
						<p class="mt-1.5 text-[11.5px] leading-relaxed text-slate-500">
							Maksimal {formatCurrency(unreservedRemaining)} (validasi otomatis menolak nilai negatif
							atau melebihi sisa tagihan).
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
					disabled={Boolean(validationError) || isSubmitting}
					class="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-[#1456d6] px-4 py-3 text-[13px] font-semibold text-white shadow-xs transition-colors hover:bg-[#0f46b3] disabled:cursor-not-allowed disabled:opacity-50"
				>
					<CheckCircle2 class="h-4 w-4 shrink-0" />
					<span>{isSubmitting ? 'Menyimpan…' : 'Simpan & Cetak Kuitansi'}</span>
				</button>
			</form>
		{:else}
			<div class="mt-5 space-y-3">
				<div
					class="rounded-xl border border-emerald-200 bg-emerald-50/70 p-3.5 text-xs text-emerald-800"
				>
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

		{#if loadingDetail}
			<p class="mt-4 text-xs text-slate-400">Memuat riwayat pembayaran…</p>
		{:else if paymentHistory.length > 0}
			<div class="mt-5 border-t border-slate-200/80 pt-4">
				<h3 class="text-xs font-bold text-slate-700">Riwayat Pembayaran Tagihan Ini</h3>
				<ul class="mt-2.5 space-y-2.5">
					{#each paymentHistory as entry (entry.paymentId)}
						{@const entryStatus = getPaymentStatusConfig(entry.status ?? 'verified')}
						<li class="rounded-xl border border-slate-200/80 bg-slate-50/80 p-3 text-xs">
							<div class="flex items-start justify-between gap-2">
								<div class="min-w-0 space-y-1">
									<div class="flex flex-wrap items-center gap-1.5">
										<StatusBadge variant={entryStatus.variant}>{entryStatus.label}</StatusBadge>
										<span
											class="rounded bg-white px-1.5 py-0.5 text-[10.5px] font-semibold text-slate-700 ring-1 ring-slate-200"
										>
											{formatPaymentMethod(entry.paymentMethod)}
										</span>
									</div>

									<p class="font-medium text-slate-800">{formatFullDate(entry.paymentDate)}</p>

									{#if entry.receiptCode}
										<p class="text-[11px] font-semibold text-[#1456d6] tabular-nums">
											{entry.receiptCode}
										</p>
									{/if}

									{#if entry.note}
										<p class="text-[11px] text-slate-500">{entry.note}</p>
									{/if}

									{#if entry.verifiedByName}
										<p class="text-[10.5px] text-slate-400">
											Verifikator: {entry.verifiedByName}
										</p>
									{/if}
								</div>

								<div class="flex shrink-0 flex-col items-end gap-1.5">
									<span
										class="font-bold tabular-nums {entry.status === 'rejected'
											? 'text-rose-600 line-through'
											: entry.status === 'pending'
												? 'text-amber-700'
												: 'text-emerald-700'}"
									>
										{formatCurrency(entry.amount)}
									</span>

									{#if (entry.hasProof || entry.proofUrl) && onPreviewProof}
										<button
											type="button"
											onclick={() => onPreviewProof(entry)}
											class="inline-flex items-center gap-1 rounded-lg border border-blue-200 bg-white px-2 py-1 text-[11px] font-semibold text-[#1456d6] transition-colors hover:bg-blue-50"
										>
											<Eye class="h-3 w-3" />
											<span>Lihat Bukti</span>
										</button>
									{/if}
								</div>
							</div>
						</li>
					{/each}
				</ul>
			</div>
		{/if}
	{/if}
</div>
