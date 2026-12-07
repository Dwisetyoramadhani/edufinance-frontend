<script lang="ts">
	import { CheckCircle2, Eye, X, XCircle } from 'lucide-svelte';
	import { formatCurrency } from '$shared/utils/format-currency';
	import { formatFullDate } from '$shared/utils/format-date';
	import { formatPaymentMethod } from '$shared/utils/payment-helpers';
	import type { PaymentQueueItem } from '$shared/types/bill.type';

	interface Props {
		item: PaymentQueueItem | null;
		decision: 'verified' | 'rejected';
		onClose: () => void;
		onConfirm: (paymentId: number, decision: 'verified' | 'rejected', note: string) => Promise<void>;
		onPreviewProof: (item: PaymentQueueItem) => void;
	}

	let { item, decision, onClose, onConfirm, onPreviewProof }: Props = $props();

	let note = $state('');
	let errorMsg = $state<string | null>(null);
	let isSubmitting = $state(false);

	$effect(() => {
		if (item) {
			note = '';
			errorMsg = null;
			isSubmitting = false;
		}
	});

	async function handleSubmit(e: SubmitEvent) {
		e.preventDefault();
		if (!item || isSubmitting) return;

		const trimmed = note.trim();
		if (decision === 'rejected' && trimmed.length === 0) {
			errorMsg = 'Mohon tuliskan alasan penolakan agar siswa mengetahui penyebabnya.';
			return;
		}

		errorMsg = null;
		isSubmitting = true;
		try {
			await onConfirm(item.paymentId, decision, trimmed);
			onClose();
		} catch (error) {
			errorMsg = error instanceof Error ? error.message : 'Gagal memproses keputusan pembayaran.';
		} finally {
			isSubmitting = false;
		}
	}
</script>

{#if item}
	<div
		class="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/50 p-4 backdrop-blur-[1px]"
		role="dialog"
		aria-modal="true"
		aria-labelledby="decision-modal-title"
	>
		<div class="w-full max-w-md rounded-2xl border border-slate-200 bg-white p-6 shadow-xl">
			<div class="flex items-start justify-between gap-3">
				<div class="flex items-center gap-2.5">
					<div
						class="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl {decision ===
						'verified'
							? 'bg-emerald-50 text-emerald-700'
							: 'bg-rose-50 text-rose-700'}"
					>
						{#if decision === 'verified'}
							<CheckCircle2 class="h-5 w-5" />
						{:else}
							<XCircle class="h-5 w-5" />
						{/if}
					</div>
					<div>
						<h2 id="decision-modal-title" class="text-base font-bold text-slate-900">
							{decision === 'verified' ? 'Setujui Pembayaran Siswa' : 'Tolak Pembayaran Siswa'}
						</h2>
						<p class="text-xs text-slate-500">
							{item.studentName} &bull; {item.className}
						</p>
					</div>
				</div>

				<button
					type="button"
					onclick={onClose}
					aria-label="Tutup modal keputusan"
					class="rounded-lg p-1.5 text-slate-400 transition-colors hover:bg-slate-100 hover:text-slate-700"
				>
					<X class="h-4 w-4" />
				</button>
			</div>

			<div class="mt-4 rounded-xl border border-slate-200/80 bg-slate-50/80 p-4 text-xs">
				<dl class="space-y-2">
					<div class="flex items-center justify-between gap-2">
						<dt class="text-slate-500">Tagihan</dt>
						<dd class="font-bold text-slate-900">{item.billType} ({item.period})</dd>
					</div>
					<div class="flex items-center justify-between gap-2">
						<dt class="text-slate-500">NISN</dt>
						<dd class="font-medium text-slate-800 tabular-nums">{item.nisn}</dd>
					</div>
					<div class="flex items-center justify-between gap-2">
						<dt class="text-slate-500">Metode &amp; Tanggal</dt>
						<dd class="font-medium text-slate-800">
							{formatPaymentMethod(item.paymentMethod)} &bull; {formatFullDate(item.paymentDate)}
						</dd>
					</div>
					<div class="flex items-center justify-between gap-2 border-t border-slate-200/80 pt-2">
						<dt class="font-semibold text-slate-700">Nominal Pembayaran</dt>
						<dd class="text-base font-extrabold text-[#1456d6] tabular-nums">
							{formatCurrency(item.amount)}
						</dd>
					</div>
					{#if item.note}
						<div class="border-t border-slate-200/80 pt-2">
							<dt class="text-slate-500">Catatan Siswa</dt>
							<dd class="mt-0.5 font-medium text-slate-800">{item.note}</dd>
						</div>
					{/if}
				</dl>

				{#if item.hasProof || item.proofUrl}
					<div class="mt-3 border-t border-slate-200/80 pt-3">
						<button
							type="button"
							onclick={() => onPreviewProof(item)}
							class="inline-flex items-center gap-1.5 font-semibold text-[#1456d6] hover:underline"
						>
							<Eye class="h-3.5 w-3.5" />
							<span>Periksa Bukti Pembayaran</span>
						</button>
					</div>
				{/if}
			</div>

			<form onsubmit={handleSubmit} class="mt-4 space-y-4">
				<div>
					<label for="decision-note" class="block text-xs font-bold text-slate-800">
						{#if decision === 'verified'}
							Catatan Verifikasi (Opsional)
						{:else}
							Alasan Penolakan <span class="text-rose-600">*</span>
						{/if}
					</label>
					<textarea
						id="decision-note"
						rows="3"
						maxlength="255"
						bind:value={note}
						placeholder={decision === 'verified'
							? 'Contoh: Dana sudah masuk di mutasi rekening sekolah'
							: 'Contoh: Bukti pembayaran tidak terbaca atau nominal tidak sesuai'}
						class="mt-1.5 block w-full rounded-xl border-slate-200 text-xs text-slate-900 placeholder:text-slate-400 focus:border-[#1456d6] focus:ring-[#1456d6]"
					></textarea>
				</div>

				{#if decision === 'verified'}
					<p class="rounded-xl bg-emerald-50/70 px-3 py-2 text-[11.5px] text-emerald-800">
						Dengan menyetujui, status tagihan akan diperbarui, kuitansi diterbitkan otomatis, dan
						saldo buku kas sekolah bertambah sebesar
						<strong class="tabular-nums">{formatCurrency(item.amount)}</strong>.
					</p>
				{:else}
					<p class="rounded-xl bg-rose-50/70 px-3 py-2 text-[11.5px] text-rose-800">
						Dengan menolak, nominal yang direservasi dikembalikan ke sisa tagihan agar siswa dapat
						mengajukan pembayaran ulang.
					</p>
				{/if}

				{#if errorMsg}
					<p role="alert" class="rounded-xl bg-rose-50 px-3 py-2 text-xs font-medium text-rose-700">
						{errorMsg}
					</p>
				{/if}

				<div class="flex items-center justify-end gap-2.5 pt-1">
					<button
						type="button"
						onclick={onClose}
						class="rounded-xl border border-slate-200 px-4 py-2 text-xs font-semibold text-slate-700 transition-colors hover:bg-slate-50"
					>
						Batal
					</button>
					<button
						type="submit"
						disabled={isSubmitting}
						class="rounded-xl px-4 py-2 text-xs font-semibold text-white shadow-xs transition-colors disabled:opacity-50 {decision ===
						'verified'
							? 'bg-emerald-600 hover:bg-emerald-700'
							: 'bg-rose-600 hover:bg-rose-700'}"
					>
						{#if isSubmitting}
							Memproses…
						{:else if decision === 'verified'}
							Setujui &amp; Terbitkan Kuitansi
						{:else}
							Tolak Pembayaran
						{/if}
					</button>
				</div>
			</form>
		</div>
	</div>
{/if}
