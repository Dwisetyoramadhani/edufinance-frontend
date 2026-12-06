<script lang="ts">
	import { ArrowLeft, ArrowRight } from 'lucide-svelte';
	import { formatCurrency } from '$shared/utils/format-currency';
	import type { AuthUser } from '$shared/types/role.type';
	import PaymentConfirmationModal from './PaymentConfirmationModal.svelte';
	import { STUDENT_MY_BILLS_MOCK, STUDENT_PROFILE_MOCK } from '../api/getMyBills.mock';

	interface Props {
		billId: number;
		user: AuthUser;
	}

	let { billId, user }: Props = $props();

	let selectedMethod = $state<'qris' | 'va'>('qris');
	let confirmModalOpen = $state(false);

	let bill = $derived(
		STUDENT_MY_BILLS_MOCK.find((b) => b.id === billId) ?? STUDENT_MY_BILLS_MOCK[0]
	);
	let remainingAmount = $derived(Math.max(0, bill.amount - bill.paidAmount));
	let studentNis = $derived(user.nis ?? STUDENT_PROFILE_MOCK.nis);
	let methodLabel = $derived(selectedMethod === 'qris' ? 'QRIS' : 'Virtual account');
</script>

<div class="space-y-4">
	<div>
		<a
			href="/siswa/bills"
			class="inline-flex items-center gap-1.5 text-xs font-semibold text-[#1456d6] transition-colors hover:text-[#0f46b3]"
		>
			<ArrowLeft class="h-3.5 w-3.5" />
			<span>Kembali ke tagihan</span>
		</a>
	</div>

	<div>
		<h2 class="text-2xl font-extrabold tracking-tight text-slate-900">Pembayaran tagihan</h2>
		<p class="mt-1 text-xs text-slate-500">
			Tagihan Saya / {bill.period} / Pembayaran
		</p>

		<div class="mt-3 flex flex-wrap items-center gap-2 text-xs font-bold text-[#1456d6]">
			<span>01 Pilih tagihan</span>
			<span class="text-slate-400">&rarr;</span>
			<span>02 Metode pembayaran</span>
			<span class="text-slate-400">&rarr;</span>
			<span>03 Konfirmasi</span>
		</div>
	</div>

	<section class="rounded-2xl border border-slate-200/90 bg-white p-6 shadow-xs">
		<div class="flex flex-wrap items-start justify-between gap-3">
			<div>
				<h3 class="text-base font-bold text-slate-900">Bayar tagihan online</h3>
				<p class="mt-0.5 text-xs text-slate-500">
					Pilih cara pembayaran untuk melunasi sisa {bill.billType}.
				</p>
			</div>

			<span
				class="inline-flex items-center rounded-lg bg-blue-50 px-3 py-1.5 text-[10.5px] font-bold tracking-wider text-[#1456d6] uppercase"
			>
				PAYMENT GATEWAY
			</span>
		</div>

		<div class="mt-6 grid grid-cols-1 gap-6 lg:grid-cols-12">
			<div class="lg:col-span-7">
				<h4 class="text-xs font-bold text-slate-900">1. Pilih metode pembayaran</h4>

				<div class="mt-3 space-y-3">
					<button
						type="button"
						onclick={() => (selectedMethod = 'qris')}
						class="flex w-full items-center justify-between gap-4 rounded-2xl bg-white p-4 text-left transition-all {selectedMethod ===
						'qris'
							? 'border-2 border-[#1d63eb] shadow-xs'
							: 'border border-slate-200 hover:border-blue-200'}"
					>
						<div>
							<p class="text-sm font-bold text-slate-900">QRIS</p>
							<p class="mt-0.5 text-xs text-slate-500">
								Scan dengan aplikasi bank atau e-wallet.
							</p>
						</div>

						<span
							class="text-xs font-bold {selectedMethod === 'qris'
								? 'text-[#1456d6]'
								: 'text-[#1d63eb]'}"
						>
							{selectedMethod === 'qris' ? 'Dipilih' : 'Pilih'}
						</span>
					</button>

					<button
						type="button"
						onclick={() => (selectedMethod = 'va')}
						class="flex w-full items-center justify-between gap-4 rounded-2xl bg-white p-4 text-left transition-all {selectedMethod ===
						'va'
							? 'border-2 border-[#1d63eb] shadow-xs'
							: 'border border-slate-200 hover:border-blue-200'}"
					>
						<div>
							<p class="text-sm font-bold text-slate-900">Virtual account</p>
							<p class="mt-0.5 text-xs text-slate-500">
								Bayar melalui mobile banking atau ATM.
							</p>
						</div>

						<span
							class="text-xs font-bold {selectedMethod === 'va'
								? 'text-[#1456d6]'
								: 'text-[#1d63eb]'}"
						>
							{selectedMethod === 'va' ? 'Dipilih' : 'Pilih'}
						</span>
					</button>
				</div>

				<p class="mt-4 text-xs text-slate-500">
					Status pembayaran akan diperbarui otomatis setelah konfirmasi dari penyedia pembayaran.
				</p>
			</div>

			<div class="lg:col-span-5">
				<div class="rounded-2xl border border-slate-200/70 bg-slate-50/80 p-5">
					<h4 class="text-xs font-bold text-slate-900">2. Periksa pembayaran</h4>

					<div class="mt-3">
						<p class="text-[15px] font-bold text-slate-900">{bill.billType}</p>
						<p class="mt-0.5 text-xs text-slate-500">
							{user.fullName} &bull; NIS {studentNis}
						</p>
					</div>

					<div class="mt-4 space-y-2 border-b border-slate-200/80 pb-3.5 text-xs">
						<div class="flex items-center justify-between gap-2">
							<span class="text-slate-500">Total tagihan</span>
							<span class="font-semibold text-slate-800 tabular-nums">
								{formatCurrency(bill.amount)}
							</span>
						</div>
						<div class="flex items-center justify-between gap-2">
							<span class="text-slate-500">Sudah dibayar</span>
							<span class="font-semibold text-slate-800 tabular-nums">
								{formatCurrency(bill.paidAmount)}
							</span>
						</div>
					</div>

					<div class="mt-3.5 flex items-center justify-between gap-2">
						<span class="text-xs font-bold text-[#1456d6]">Sisa yang dibayar</span>
						<span class="text-lg font-extrabold text-[#1456d6] tabular-nums">
							{formatCurrency(remainingAmount)}
						</span>
					</div>

					<p class="mt-2 text-[11px] leading-relaxed text-slate-500">
						Biaya layanan, jika ada, ditampilkan di gateway sebelum Anda mengonfirmasi.
					</p>

					<div class="mt-3 flex items-center justify-between gap-2 text-xs">
						<span class="text-slate-500">Metode</span>
						<span class="font-bold text-[#1456d6]">{methodLabel}</span>
					</div>

					<button
						type="button"
						onclick={() => (confirmModalOpen = true)}
						class="mt-4 inline-flex w-full items-center justify-center gap-2 rounded-xl bg-[#1456d6] px-4 py-3 text-[13px] font-semibold text-white shadow-xs transition-colors hover:bg-[#0f46b3]"
					>
						<span>Tinjau pembayaran</span>
						<ArrowRight class="h-4 w-4" />
					</button>

					<p class="mt-3 text-[11px] font-medium text-slate-600">
						Cicilan sebelumnya tercatat di riwayat.
					</p>
				</div>
			</div>
		</div>

		<div class="mt-6 rounded-xl bg-slate-50 px-4 py-3 text-xs text-slate-500">
			Selesaikan pembayaran di halaman gateway. Jangan bagikan PIN, OTP, atau kata sandi kepada
			siapa pun.
		</div>
	</section>

	<p class="text-xs text-slate-500">
		Tagihan tetap berstatus Cicilan sampai pembayaran berhasil dikonfirmasi.
	</p>
</div>

<PaymentConfirmationModal
	open={confirmModalOpen}
	billType={bill.billType}
	studentName={user.fullName}
	nis={studentNis}
	amount={remainingAmount}
	paymentMethodLabel={methodLabel}
	onClose={() => (confirmModalOpen = false)}
/>
