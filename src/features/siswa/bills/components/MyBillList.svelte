<script lang="ts">
	import { ArrowRight, Download, FileText } from 'lucide-svelte';
	import StatusBadge from '$shared/components/ui/StatusBadge.svelte';
	import ReceiptPreview from '$shared/components/ui/ReceiptPreview.svelte';
	import { formatCurrency } from '$shared/utils/format-currency';
	import type { AuthUser } from '$shared/types/role.type';
	import type { ReceiptData, StudentBill } from '$shared/types/bill.type';
	import {
		STUDENT_MY_BILLS_MOCK,
		STUDENT_PAYMENT_HISTORY_MOCK,
		STUDENT_PROFILE_MOCK,
		type VerifiedPaymentHistory
	} from '../api/getMyBills.mock';

	interface Props {
		user: AuthUser;
	}

	let { user }: Props = $props();

	let statusFilter = $state<'all' | 'installment' | 'paid'>('all');
	let activeReceipt = $state<ReceiptData | null>(null);

	const bills = STUDENT_MY_BILLS_MOCK;
	const historyList = STUDENT_PAYMENT_HISTORY_MOCK;

	let studentNis = $derived(user.nis ?? STUDENT_PROFILE_MOCK.nis);
	let studentClass = $derived(user.className ?? STUDENT_PROFILE_MOCK.className);
	let studentMajor = $derived(user.major ?? STUDENT_PROFILE_MOCK.major);

	let totalRemaining = $derived(
		bills.reduce((sum, b) => sum + Math.max(0, b.amount - b.paidAmount), 0)
	);
	let totalBillsAmount = $derived(bills.reduce((sum, b) => sum + b.amount, 0));
	let totalPaidAmount = $derived(bills.reduce((sum, b) => sum + b.paidAmount, 0));
	let activeInstallmentCount = $derived(bills.filter((b) => b.status !== 'paid').length);
	let primaryUnpaidBill = $derived(bills.find((b) => b.status !== 'paid') ?? bills[0]);

	let filteredBills = $derived.by(() => {
		if (statusFilter === 'all') return bills;
		return bills.filter((b) => b.status === statusFilter);
	});

	function openBillReceipt(bill: StudentBill) {
		activeReceipt = {
			receiptNumber: `PAY-${bill.nis}-${String(bill.id).padStart(3, '0')}`,
			studentName: user.fullName,
			nis: studentNis,
			studentClass,
			billType: bill.billType,
			paymentDate: bill.lastPaymentDate ?? bill.dueDate,
			paidAmount: bill.paidAmount,
			remainingAmount: Math.max(0, bill.amount - bill.paidAmount),
			status: bill.status,
			cashierName: 'Siti Rahmawati, S.E.'
		};
	}

	function openHistoryReceipt(item: VerifiedPaymentHistory) {
		activeReceipt = {
			receiptNumber: item.receiptCode,
			studentName: user.fullName,
			nis: studentNis,
			studentClass,
			billType: item.billType,
			paymentDate: item.paidDate,
			paidAmount: item.amount,
			remainingAmount: item.remainingAmount,
			status: item.status,
			cashierName: item.cashierName
		};
	}
</script>

<div class="space-y-5">
	<section class="grid grid-cols-1 gap-5 lg:grid-cols-12">
		<div
			class="relative overflow-hidden rounded-2xl bg-gradient-to-br from-[#0f56d9] via-[#0b4cd1] to-[#083fb3] p-6 text-white shadow-sm shadow-blue-900/15 lg:col-span-7"
		>
			<div
				class="pointer-events-none absolute -top-16 -right-16 h-48 w-48 rounded-full bg-white/[0.06] blur-2xl"
			></div>

			<div class="relative flex flex-wrap items-center justify-between gap-2">
				<p class="text-[13px] font-medium text-blue-100">Sisa Tagihan Belum Lunas</p>

				{#if activeInstallmentCount > 0}
					<span
						class="inline-flex items-center rounded-full bg-amber-100 px-3 py-1 text-[11px] font-bold text-amber-800"
					>
						{activeInstallmentCount} Cicilan Aktif
					</span>
				{/if}
			</div>

			<div class="relative mt-2 text-3xl font-extrabold tracking-tight tabular-nums sm:text-[36px]">
				{formatCurrency(totalRemaining)}
			</div>

			{#if primaryUnpaidBill && totalRemaining > 0}
				<div class="relative mt-4">
					<a
						href="/siswa/bills/{primaryUnpaidBill.id}"
						class="inline-flex items-center gap-2 rounded-xl bg-white px-4 py-2 text-xs font-bold text-[#1456d6] shadow-xs transition-colors hover:bg-blue-50"
					>
						<span>Bayar sekarang</span>
						<ArrowRight class="h-3.5 w-3.5" />
					</a>
				</div>
			{/if}

			<div class="relative mt-6 grid grid-cols-1 gap-4 border-t border-white/15 pt-4 sm:grid-cols-3">
				<div>
					<p class="text-xs font-medium text-blue-100/90">Total Tagihan Genap</p>
					<p class="mt-1 text-lg font-bold tracking-tight tabular-nums">
						{formatCurrency(totalBillsAmount)}
					</p>
				</div>

				<div>
					<p class="text-xs font-medium text-blue-100/90">Sudah Dibayar</p>
					<p class="mt-1 text-lg font-bold tracking-tight tabular-nums">
						{formatCurrency(totalPaidAmount)}
					</p>
				</div>

				<div>
					<p class="text-xs font-medium text-blue-100/90">Jatuh Tempo Terdekat</p>
					<p class="mt-1 text-lg font-bold tracking-tight">
						{primaryUnpaidBill?.dueDate ?? '10 Mei 2026'}
					</p>
				</div>
			</div>
		</div>

		<div
			class="flex flex-col justify-between rounded-2xl border border-slate-200/90 bg-white p-6 shadow-xs lg:col-span-5"
		>
			<div>
				<div class="flex items-start justify-between gap-3">
					<div>
						<p class="text-[11.5px] font-bold text-[#1456d6]">Identitas Siswa Terdaftar</p>
						<h2 class="mt-1 text-lg font-bold text-slate-900">{user.fullName}</h2>
						<p class="mt-0.5 text-xs text-slate-500">
							NIS {studentNis} &bull; Kelas {studentClass}
						</p>
					</div>

					<div
						class="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-blue-50 text-sm font-bold text-[#1456d6]"
					>
						{user.initials}
					</div>
				</div>

				<div class="mt-4 rounded-xl border border-slate-200/70 bg-slate-50/90 p-3.5 text-xs">
					<div class="flex items-center justify-between gap-2">
						<span class="text-slate-500">Kompetensi Keahlian</span>
						<span class="text-right font-semibold text-slate-900">{studentMajor}</span>
					</div>
					<div class="mt-2 flex items-center justify-between gap-2">
						<span class="text-slate-500">Pembayaran Terakhir</span>
						<span class="text-right font-semibold text-emerald-700 tabular-nums">
							{STUDENT_PROFILE_MOCK.lastPaymentLabel}
						</span>
					</div>
				</div>
			</div>

			<p class="mt-4 text-[11.5px] leading-relaxed text-slate-500">
				Bayar online melalui payment gateway. Status diperbarui setelah pembayaran berhasil.
			</p>
		</div>
	</section>

	<section class="overflow-hidden rounded-2xl border border-slate-200/90 bg-white shadow-xs">
		<div class="flex flex-wrap items-center justify-between gap-3 p-6 pb-4">
			<div>
				<h2 class="text-[15px] font-bold text-slate-900">Daftar Tagihan Saya</h2>
				<p class="mt-0.5 text-xs text-slate-500">
					Rincian tagihan SPP dan biaya sekolah Semester Genap 2025/2026
				</p>
			</div>

			<div class="flex items-center gap-2">
				<label for="siswa-status-filter" class="text-xs font-medium text-slate-600">
					Filter Status:
				</label>
				<select
					id="siswa-status-filter"
					bind:value={statusFilter}
					class="rounded-full border-slate-200 bg-white py-1.5 pr-8 pl-3.5 text-xs font-medium text-slate-800 focus:border-[#1456d6] focus:ring-[#1456d6]"
				>
					<option value="all">Semua Status</option>
					<option value="installment">Cicilan</option>
					<option value="paid">Lunas</option>
				</select>
			</div>
		</div>

		<div class="overflow-x-auto border-t border-slate-200/80">
			<table class="min-w-full divide-y divide-slate-200/80 text-left">
				<thead class="bg-slate-50/90">
					<tr>
						<th class="px-6 py-3 text-[11.5px] font-semibold text-slate-600">Jenis Tagihan</th>
						<th class="px-4 py-3 text-[11.5px] font-semibold text-slate-600">Jatuh Tempo</th>
						<th class="px-4 py-3 text-right text-[11.5px] font-semibold text-slate-600">
							Total Tagihan
						</th>
						<th class="px-4 py-3 text-right text-[11.5px] font-semibold text-slate-600">
							Terbayar
						</th>
						<th class="px-4 py-3 text-right text-[11.5px] font-semibold text-slate-600">Sisa</th>
						<th class="px-4 py-3 text-[11.5px] font-semibold text-slate-600">Status</th>
						<th class="px-6 py-3 text-right text-[11.5px] font-semibold text-slate-600">Aksi</th>
					</tr>
				</thead>
				<tbody class="divide-y divide-slate-100 bg-white text-[13px]">
					{#each filteredBills as bill (bill.id)}
						{@const remaining = Math.max(0, bill.amount - bill.paidAmount)}
						<tr class="transition-colors hover:bg-slate-50/70">
							<td class="px-6 py-4 font-bold text-slate-900">{bill.billType}</td>
							<td class="px-4 py-4 text-xs whitespace-nowrap text-slate-500">{bill.dueDate}</td>
							<td
								class="px-4 py-4 text-right font-semibold whitespace-nowrap text-slate-800 tabular-nums"
							>
								{formatCurrency(bill.amount)}
							</td>
							<td
								class="px-4 py-4 text-right font-semibold whitespace-nowrap text-emerald-700 tabular-nums"
							>
								{formatCurrency(bill.paidAmount)}
							</td>
							<td
								class="px-4 py-4 text-right font-semibold whitespace-nowrap tabular-nums {remaining >
								0
									? 'text-amber-700'
									: 'text-slate-600'}"
							>
								{formatCurrency(remaining)}
							</td>
							<td class="px-4 py-4 whitespace-nowrap">
								<StatusBadge variant={bill.status === 'paid' ? 'success' : 'warning'}>
									{bill.status === 'paid' ? 'Lunas' : 'Cicilan'}
								</StatusBadge>
							</td>
							<td class="px-6 py-4 text-right whitespace-nowrap">
								{#if bill.status !== 'paid'}
									<a
										href="/siswa/bills/{bill.id}"
										class="inline-flex items-center justify-center rounded-lg bg-[#1456d6] px-4 py-1.5 text-xs font-semibold text-white shadow-xs transition-colors hover:bg-[#0f46b3]"
									>
										Bayar
									</a>
								{:else}
									<button
										type="button"
										onclick={() => openBillReceipt(bill)}
										class="inline-flex items-center gap-1.5 rounded-lg border border-blue-200 bg-white px-3 py-1.5 text-xs font-semibold text-[#1456d6] transition-colors hover:bg-blue-50/60"
									>
										<Download class="h-3.5 w-3.5" />
										<span>Kwitansi</span>
									</button>
								{/if}
							</td>
						</tr>
					{/each}
				</tbody>
			</table>
		</div>
	</section>

	<section id="riwayat" class="rounded-2xl border border-slate-200/90 bg-white p-6 shadow-xs">
		<div>
			<h2 class="text-[15px] font-bold text-slate-900">Riwayat Pembayaran Terverifikasi</h2>
			<p class="mt-0.5 text-xs text-slate-500">
				Setiap setoran tercatat otomatis dengan nomor kuitansi unik
			</p>
		</div>

		<div class="mt-4 grid grid-cols-1 gap-4 md:grid-cols-3">
			{#each historyList as item (item.id)}
				<div
					class="flex flex-col justify-between rounded-xl border border-slate-200/80 bg-slate-50/60 p-4"
				>
					<div>
						<p class="text-[11.5px] font-bold text-[#1456d6] tabular-nums">{item.receiptCode}</p>
						<h3 class="mt-1 text-[13px] font-bold text-slate-900">{item.title}</h3>
						<p class="mt-1 text-[11.5px] text-slate-500">
							{item.paidDate} &bull; Petugas: {item.cashierName}
						</p>
					</div>

					<div class="mt-4 flex items-center justify-between gap-2">
						<span class="text-sm font-extrabold text-emerald-700 tabular-nums">
							{formatCurrency(item.amount)}
						</span>

						<button
							type="button"
							onclick={() => openHistoryReceipt(item)}
							class="inline-flex items-center gap-1 text-xs font-semibold text-[#1456d6] transition-colors hover:text-[#0f46b3]"
						>
							<FileText class="h-3.5 w-3.5" />
							<span>Unduh PDF</span>
						</button>
					</div>
				</div>
			{/each}
		</div>
	</section>
</div>

<ReceiptPreview receipt={activeReceipt} onClose={() => (activeReceipt = null)} />
