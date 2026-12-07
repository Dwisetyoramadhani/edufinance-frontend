<script lang="ts">
	import { resolve } from '$app/paths';
	import { Clock, ExternalLink } from 'lucide-svelte';
	import StatusBadge from '$shared/components/ui/StatusBadge.svelte';
	import { formatCurrency } from '$shared/utils/format-currency';
	import { formatFullDate } from '$shared/utils/format-date';

	interface Props {
		open: boolean;
		billType: string;
		studentName: string;
		nis: string;
		amount: number;
		paymentMethodLabel: string;
		paymentDate?: string | null;
		note?: string | null;
		proofFileUrl?: string | null;
		onClose: () => void;
	}

	let {
		open,
		billType,
		studentName,
		nis,
		amount,
		paymentMethodLabel,
		paymentDate = null,
		note = null,
		proofFileUrl = null,
		onClose
	}: Props = $props();
</script>

{#if open}
	<div
		class="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/50 p-4 backdrop-blur-[1px]"
		role="dialog"
		aria-modal="true"
		aria-labelledby="confirm-payment-title"
	>
		<div class="w-full max-w-[460px] rounded-2xl border border-slate-200 bg-white p-6 shadow-xl">
			<div class="flex items-start justify-between gap-3">
				<div class="flex items-center gap-3">
					<div
						class="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-amber-50 text-amber-600"
					>
						<Clock class="h-5 w-5" />
					</div>
					<div>
						<h2 id="confirm-payment-title" class="text-lg font-bold tracking-tight text-slate-900">
							Pembayaran Berhasil Dikirim
						</h2>
						<p class="mt-0.5 text-xs text-slate-500">Bukti pembayaran sedang menunggu verifikasi</p>
					</div>
				</div>
				<StatusBadge variant="warning">Menunggu Verifikasi</StatusBadge>
			</div>

			<div class="mt-5 rounded-xl border border-slate-200/80 bg-slate-50/80 p-4 text-xs">
				<p class="text-sm font-bold text-slate-900">{billType}</p>
				<p class="mt-0.5 text-slate-500">{studentName} &bull; NISN {nis}</p>

				<p class="mt-3.5 text-2xl font-extrabold tracking-tight text-[#1456d6] tabular-nums">
					{formatCurrency(amount)}
				</p>

				<dl class="mt-3.5 space-y-2 border-t border-slate-200/80 pt-3">
					<div class="flex items-center justify-between gap-2">
						<dt class="text-slate-500">Metode Pembayaran</dt>
						<dd class="font-semibold text-slate-900">{paymentMethodLabel}</dd>
					</div>
					{#if paymentDate}
						<div class="flex items-center justify-between gap-2">
							<dt class="text-slate-500">Tanggal Kirim</dt>
							<dd class="font-medium text-slate-800">{formatFullDate(paymentDate)}</dd>
						</div>
					{/if}
					{#if note}
						<div class="flex items-start justify-between gap-2">
							<dt class="shrink-0 text-slate-500">Catatan</dt>
							<dd class="text-right font-medium text-slate-800">{note}</dd>
						</div>
					{/if}
				</dl>

				{#if proofFileUrl}
					<div class="mt-3 border-t border-slate-200/80 pt-3">
						<!-- eslint-disable-next-line svelte/no-navigation-without-resolve -->
						<a
							href={proofFileUrl}
							target="_blank"
							rel="external noopener noreferrer"
							class="inline-flex items-center gap-1.5 font-semibold text-[#1456d6] hover:underline"
						>
							<span>Lihat bukti pembayaran yang diunggah</span>
							<ExternalLink class="h-3.5 w-3.5" />
						</a>
					</div>
				{/if}
			</div>

			<div class="mt-4 rounded-xl border border-amber-200/80 bg-amber-50/70 p-3.5 text-xs text-amber-900">
				<p class="font-bold">Menunggu Persetujuan Admin</p>
				<p class="mt-1 leading-relaxed text-amber-800">
					Nominal pembayaran ini telah direservasi untuk mencegah pembayaran ganda. Setelah disetujui
					Bendahara/Admin, status tagihan akan diperbarui dan kuitansi resmi diterbitkan otomatis.
				</p>
			</div>

			<div class="mt-5 flex flex-col gap-2.5 sm:flex-row">
				<button
					type="button"
					onclick={onClose}
					class="inline-flex flex-1 items-center justify-center rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-[13px] font-semibold text-slate-700 transition-colors hover:bg-slate-50"
				>
					Tutup
				</button>
				<a
					href={resolve('/(app)/siswa/bills')}
					class="inline-flex flex-1 items-center justify-center rounded-xl bg-[#1456d6] px-4 py-2.5 text-[13px] font-semibold text-white shadow-xs transition-colors hover:bg-[#0f46b3]"
				>
					Kembali ke Tagihan Saya
				</a>
			</div>
		</div>
	</div>
{/if}
