<script lang="ts">
	import { formatCurrency } from '$shared/utils/format-currency';

	interface Props {
		open: boolean;
		billType: string;
		studentName: string;
		nis: string;
		amount: number;
		paymentMethodLabel: string;
		onClose: () => void;
	}

	let { open, billType, studentName, nis, amount, paymentMethodLabel, onClose }: Props = $props();
</script>

{#if open}
	<div
		class="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/50 p-4 backdrop-blur-[1px]"
		role="dialog"
		aria-modal="true"
		aria-labelledby="confirm-payment-title"
	>
		<div class="w-full max-w-[440px] rounded-2xl border border-slate-200 bg-white p-6 shadow-xl">
			<h2 id="confirm-payment-title" class="text-xl font-bold tracking-tight text-slate-900">
				Konfirmasi pembayaran
			</h2>

			<p class="mt-3 text-[15px] font-bold text-slate-900">{billType}</p>
			<p class="mt-0.5 text-xs text-slate-500">{studentName} &bull; NIS {nis}</p>

			<p class="mt-4 text-3xl font-extrabold tracking-tight text-[#1456d6] tabular-nums">
				{formatCurrency(amount)}
			</p>

			<p class="mt-2.5 text-xs font-bold text-slate-800">
				Metode pembayaran: {paymentMethodLabel}
			</p>

			<p class="mt-2 text-xs leading-relaxed text-slate-500">
				Pembayaran akan dilanjutkan melalui penyedia payment gateway.
			</p>

			<div class="mt-4 rounded-xl bg-slate-50 p-4">
				<p class="text-xs font-bold text-[#1456d6]">Mode prototipe</p>
				<p class="mt-1 text-xs leading-relaxed text-slate-600">
					Belum terhubung ke penyedia pembayaran. Tidak ada transaksi atau dana yang diproses.
				</p>
			</div>

			<button
				type="button"
				onclick={onClose}
				class="mt-5 inline-flex w-full items-center justify-center rounded-xl bg-[#1456d6] px-4 py-3 text-[13px] font-semibold text-white shadow-xs transition-colors hover:bg-[#0f46b3]"
			>
				Kembali ke metode pembayaran
			</button>
		</div>
	</div>
{/if}
