<script lang="ts">
	import { onMount } from 'svelte';
	import { resolve } from '$app/paths';
	import { apiGet } from '$shared/lib/api-client';
	import { ArrowRight, Clock, Download, Eye, FileText } from 'lucide-svelte';
	import StatusBadge from '$shared/components/ui/StatusBadge.svelte';
	import ReceiptPreview from '$shared/components/ui/ReceiptPreview.svelte';
	import PaymentProofModal from '$shared/components/ui/PaymentProofModal.svelte';
	import { formatCurrency } from '$shared/utils/format-currency';
	import { formatFullDate, formatShortDate } from '$shared/utils/format-date';
	import {
		formatPaymentMethod,
		getPaymentStatusConfig,
		normalizePaymentStatus
	} from '$shared/utils/payment-helpers';
	import type { AuthUser } from '$shared/types/role.type';
	import type {
		BillStatus,
		PaymentVerificationStatus,
		ReceiptData,
		StudentBill
	} from '$shared/types/bill.type';

	interface Props {
		user: AuthUser;
	}

	let { user }: Props = $props();

	interface StudentPaymentCardItem {
		id: number;
		billId: number;
		receiptCode: string | null;
		displayCode: string;
		title: string;
		paidDate: string;
		shortDate: string;
		cashierName: string;
		verifiedByName: string | null;
		amount: number;
		billType: string;
		paymentMethod: string;
		paymentStatus: PaymentVerificationStatus;
		note: string | null;
		proofUrl: string | null;
		hasProof: boolean;
		remainingAmount: number;
		billStatus: 'paid' | 'installment';
	}

	let bills = $state<StudentBill[]>([]);
	let historyList = $state<StudentPaymentCardItem[]>([]);
	let summaryState = $state({
		nisn: '',
		name: '',
		className: '',
		totalBillsAmount: 0,
		totalPaidAmount: 0,
		pendingAmount: 0,
		pendingPaymentsCount: 0,
		totalRemainingAmount: 0,
		activeBillsCount: 0,
		nearestDueDate: null as string | null,
		lastPaymentAmount: null as number | null,
		lastPaymentDate: null as string | null
	});
	let isLoading = $state(true);
	let loadError = $state<string | null>(null);

	let statusFilter = $state<'all' | 'installment' | 'overdue' | 'paid'>('all');
	let activeReceipt = $state<ReceiptData | null>(null);
	let proofPreviewItem = $state<StudentPaymentCardItem | null>(null);

	const asNumber = (value: number | string | null | undefined) => Number(value) || 0;

	interface BackendSiswaSummary {
		student_id: number;
		nisn: string;
		name: string;
		class_name: string;
		total_bills_amount: number | string;
		total_paid_amount: number | string;
		pending_amount?: number | string;
		pending_payments_count?: number;
		total_remaining_amount: number | string;
		active_bills_count: number;
		overdue_bills_count: number;
		nearest_due_date: string | null;
		last_payment_amount: number | string | null;
		last_payment_date: string | null;
	}

	interface BackendBill {
		bill_id: number;
		nisn: string;
		student_name: string;
		class_name: string;
		bill_type: string;
		period: string;
		due_date: string;
		last_payment_date: string | null;
		amount: number | string;
		paid_amount: number | string;
		pending_amount?: number | string;
		has_pending_payment?: boolean;
		remaining_amount: number | string;
		status: string;
		has_receipt: boolean;
	}

	interface BackendPayment {
		payment_id: number;
		receipt_code: string | null;
		bill_id: number;
		bill_type: string;
		period: string;
		amount: number | string;
		payment_method?: string;
		payment_date: string;
		status: string;
		note?: string | null;
		proof_url?: string | null;
		has_proof?: boolean;
		remaining_amount: number | string;
		bill_status: string;
		created_by_name: string;
		verified_by_name?: string | null;
	}

	interface BackendReceipt {
		receipt_code: string;
		payment_id: number;
		bill_id: number;
		student_name: string;
		nisn: string;
		class_name: string;
		amount: number | string;
		payment_date: string;
		payment_method?: string;
		bill_type: string;
	}

	function mapBillStatus(status: string): BillStatus {
		if (status === 'paid') return 'paid';
		if (status === 'overdue') return 'overdue';
		return 'installment';
	}

	async function loadMyBills() {
		isLoading = true;
		loadError = null;
		try {
			const [summaryRes, billsRes, paymentsRes] = await Promise.all([
				apiGet<BackendSiswaSummary>('/api/siswa/summary'),
				apiGet<{ items: BackendBill[] }>('/api/bills?page=1&per_page=100'),
				apiGet<{ items: BackendPayment[] }>('/api/payments?status=all&page=1&per_page=100')
			]);

			summaryState = {
				nisn: summaryRes.nisn,
				name: summaryRes.name,
				className: summaryRes.class_name,
				totalBillsAmount: asNumber(summaryRes.total_bills_amount),
				totalPaidAmount: asNumber(summaryRes.total_paid_amount),
				pendingAmount: asNumber(summaryRes.pending_amount),
				pendingPaymentsCount: summaryRes.pending_payments_count ?? 0,
				totalRemainingAmount: asNumber(summaryRes.total_remaining_amount),
				activeBillsCount: summaryRes.active_bills_count,
				nearestDueDate: summaryRes.nearest_due_date,
				lastPaymentAmount:
					summaryRes.last_payment_amount !== null ? asNumber(summaryRes.last_payment_amount) : null,
				lastPaymentDate: summaryRes.last_payment_date
			};

			bills = billsRes.items.map((bill) => {
				const pendingAmount = asNumber(bill.pending_amount);
				return {
					id: bill.bill_id,
					nis: bill.nisn,
					studentName: bill.student_name,
					studentClass: bill.class_name,
					billType: bill.bill_type,
					period: bill.period,
					amount: asNumber(bill.amount),
					paidAmount: asNumber(bill.paid_amount),
					pendingAmount,
					hasPendingPayment: Boolean(bill.has_pending_payment) || pendingAmount > 0,
					lastPaymentDate: bill.last_payment_date ? formatFullDate(bill.last_payment_date) : undefined,
					dueDate: formatFullDate(bill.due_date),
					status: mapBillStatus(bill.status)
				};
			});

			historyList = paymentsRes.items.map((payment) => {
				const remaining = Math.max(0, asNumber(payment.remaining_amount));
				const normalizedStatus = normalizePaymentStatus(payment.status);
				return {
					id: payment.payment_id,
					billId: payment.bill_id,
					receiptCode: payment.receipt_code,
					displayCode: payment.receipt_code || `PAY-${payment.payment_id}`,
					title: `${payment.bill_type} (${payment.period})`,
					paidDate: formatFullDate(payment.payment_date),
					shortDate: formatShortDate(payment.payment_date),
					cashierName: payment.verified_by_name || payment.created_by_name || 'Bendahara Sekolah',
					verifiedByName: payment.verified_by_name ?? null,
					amount: asNumber(payment.amount),
					billType: `${payment.bill_type} (${payment.period})`,
					paymentMethod: payment.payment_method || 'cash',
					paymentStatus: normalizedStatus,
					note: payment.note ?? null,
					proofUrl: payment.proof_url ?? null,
					hasProof: Boolean(payment.has_proof ?? payment.proof_url),
					remainingAmount: remaining,
					billStatus: remaining <= 0 || payment.bill_status === 'paid' ? 'paid' : 'installment'
				};
			});
		} catch (error) {
			loadError = error instanceof Error ? error.message : 'Gagal mengambil data tagihan siswa.';
		} finally {
			isLoading = false;
		}
	}

	onMount(() => void loadMyBills());

	let studentName = $derived(summaryState.name || user.fullName);
	let studentNis = $derived(summaryState.nisn || user.nis || '-');
	let studentClass = $derived(summaryState.className || user.className || '-');
	let lastPaymentLabel = $derived(
		summaryState.lastPaymentDate && summaryState.lastPaymentAmount !== null
			? `${formatFullDate(summaryState.lastPaymentDate)} (${formatCurrency(summaryState.lastPaymentAmount)})`
			: 'Belum ada pembayaran'
	);

	let primaryUnpaidBill = $derived(
		bills.find((b) => b.status !== 'paid' && b.amount - b.paidAmount - (b.pendingAmount ?? 0) > 0) ??
			bills.find((b) => b.status !== 'paid') ??
			null
	);
	let filteredBills = $derived.by(() => {
		if (statusFilter === 'all') return bills;
		return bills.filter((b) => b.status === statusFilter);
	});

	async function openBillReceipt(bill: StudentBill) {
		try {
			const receipt = await apiGet<BackendReceipt>(`/api/bills/${bill.id}/receipt`);
			const matchedHistory = historyList.find((item) => item.receiptCode === receipt.receipt_code);
			activeReceipt = {
				receiptNumber:
					receipt.receipt_code || `PAY-${receipt.nisn}-${String(receipt.bill_id).padStart(3, '0')}`,
				studentName: receipt.student_name,
				nis: receipt.nisn,
				studentClass: receipt.class_name,
				billType: receipt.bill_type,
				paymentDate: formatFullDate(receipt.payment_date),
				paymentMethod: receipt.payment_method ?? matchedHistory?.paymentMethod,
				paidAmount: asNumber(receipt.amount),
				remainingAmount: Math.max(0, bill.amount - bill.paidAmount),
				status: bill.status,
				cashierName: matchedHistory?.verifiedByName ?? matchedHistory?.cashierName ?? 'Bendahara Sekolah'
			};
		} catch (error) {
			loadError =
				error instanceof Error
					? error.message
					: 'Kuitansi belum tersedia karena belum ada pembayaran terverifikasi.';
		}
	}

	function openHistoryReceipt(item: StudentPaymentCardItem) {
		activeReceipt = {
			receiptNumber: item.displayCode,
			studentName,
			nis: studentNis,
			studentClass,
			billType: item.billType,
			paymentDate: item.paidDate,
			paymentMethod: item.paymentMethod,
			paidAmount: item.amount,
			remainingAmount: item.remainingAmount,
			status: item.billStatus,
			cashierName: item.verifiedByName || item.cashierName
		};
	}

	const billStatusBadge: Record<
		BillStatus,
		{ label: string; variant: 'success' | 'warning' | 'danger' }
	> = {
		paid: { label: 'Lunas', variant: 'success' },
		installment: { label: 'Cicilan', variant: 'warning' },
		overdue: { label: 'Menunggak', variant: 'danger' }
	};
</script>

<div class="space-y-5">
	{#if loadError}
		<div
			role="alert"
			class="flex items-center justify-between gap-3 rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-800"
		>
			<span>{loadError}</span>
			<button type="button" onclick={() => void loadMyBills()} class="shrink-0 font-bold underline">
				Coba lagi
			</button>
		</div>
	{/if}

	{#if isLoading && bills.length === 0}
		<div class="rounded-2xl border border-slate-200 bg-white p-8 text-center text-sm text-slate-500">
			Memuat daftar tagihan dan riwayat pembayaran…
		</div>
	{:else}
		<section class="grid grid-cols-1 gap-5 lg:grid-cols-12">
			<div
				class="relative overflow-hidden rounded-2xl bg-gradient-to-br from-[#0f56d9] via-[#0b4cd1] to-[#083fb3] p-6 text-white shadow-sm shadow-blue-900/15 lg:col-span-7"
			>
				<div
					class="pointer-events-none absolute -top-16 -right-16 h-48 w-48 rounded-full bg-white/[0.06] blur-2xl"
				></div>

				<div class="relative flex flex-wrap items-center justify-between gap-2">
					<p class="text-[13px] font-medium text-blue-100">Sisa Tagihan Belum Lunas</p>

					<div class="flex flex-wrap items-center gap-2">
						{#if summaryState.pendingPaymentsCount > 0}
							<span
								class="inline-flex items-center gap-1 rounded-full bg-amber-300/95 px-3 py-1 text-[11px] font-bold text-amber-950"
							>
								<Clock class="h-3 w-3" />
								<span>{summaryState.pendingPaymentsCount} Menunggu Verifikasi</span>
							</span>
						{/if}

						{#if summaryState.activeBillsCount > 0}
							<span
								class="inline-flex items-center rounded-full bg-amber-100 px-3 py-1 text-[11px] font-bold text-amber-800"
							>
								{summaryState.activeBillsCount} Tagihan Aktif
							</span>
						{/if}
					</div>
				</div>

				<div
					class="relative mt-2 text-3xl font-extrabold tracking-tight tabular-nums sm:text-[36px]"
				>
					{formatCurrency(summaryState.totalRemainingAmount)}
				</div>

				{#if summaryState.pendingAmount > 0}
					<p class="relative mt-1.5 text-xs font-medium text-amber-200 tabular-nums">
						Termasuk {formatCurrency(summaryState.pendingAmount)} sedang menunggu verifikasi admin
					</p>
				{/if}

				{#if primaryUnpaidBill && summaryState.totalRemainingAmount > 0}
					<div class="relative mt-4">
						<a
							href={resolve('/(app)/siswa/bills/[billId]', {
								billId: String(primaryUnpaidBill.id)
							})}
							class="inline-flex items-center gap-2 rounded-xl bg-white px-4 py-2 text-xs font-bold text-[#1456d6] shadow-xs transition-colors hover:bg-blue-50"
						>
							<span>Bayar sekarang</span>
							<ArrowRight class="h-3.5 w-3.5" />
						</a>
					</div>
				{/if}

				<div class="relative mt-6 grid grid-cols-1 gap-4 border-t border-white/15 pt-4 sm:grid-cols-3">
					<div>
						<p class="text-xs font-medium text-blue-100/90">Total Tagihan</p>
						<p class="mt-1 text-lg font-bold tracking-tight tabular-nums">
							{formatCurrency(summaryState.totalBillsAmount)}
						</p>
					</div>

					<div>
						<p class="text-xs font-medium text-blue-100/90">Sudah Dibayar</p>
						<p class="mt-1 text-lg font-bold tracking-tight tabular-nums">
							{formatCurrency(summaryState.totalPaidAmount)}
						</p>
					</div>

					<div>
						<p class="text-xs font-medium text-blue-100/90">Jatuh Tempo Terdekat</p>
						<p class="mt-1 text-lg font-bold tracking-tight">
							{summaryState.nearestDueDate ? formatFullDate(summaryState.nearestDueDate) : 'Semua Lunas'}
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
							<h2 class="mt-1 text-lg font-bold text-slate-900">{studentName}</h2>
							<p class="mt-0.5 text-xs text-slate-500">
								NISN {studentNis} &bull; Kelas {studentClass}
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
							<span class="text-slate-500">Kelas Terdaftar</span>
							<span class="text-right font-semibold text-slate-900">{studentClass}</span>
						</div>
						<div class="mt-2 flex items-center justify-between gap-2">
							<span class="text-slate-500">Pembayaran Terakhir</span>
							<span class="text-right font-semibold text-emerald-700 tabular-nums">
								{lastPaymentLabel}
							</span>
						</div>
					</div>
				</div>

				<p class="mt-4 text-[11.5px] leading-relaxed text-slate-500">
					Pembayaran dilakukan melalui QRIS atau Transfer Rekening Sekolah dengan unggah bukti
					bayar untuk diverifikasi Bendahara/Admin.
				</p>
			</div>
		</section>

		<section class="overflow-hidden rounded-2xl border border-slate-200/90 bg-white shadow-xs">
			<div class="flex flex-wrap items-center justify-between gap-3 p-6 pb-4">
				<div>
					<h2 class="text-[15px] font-bold text-slate-900">Daftar Tagihan Saya</h2>
					<p class="mt-0.5 text-xs text-slate-500">
						Rincian tagihan SPP dan biaya sekolah Anda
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
						<option value="overdue">Menunggak</option>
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
						{#if filteredBills.length === 0}
							<tr>
								<td colspan="7" class="px-6 py-10 text-center text-sm text-slate-500">
									Tidak ada tagihan yang sesuai dengan filter status.
								</td>
							</tr>
						{:else}
							{#each filteredBills as bill (bill.id)}
								{@const remaining = Math.max(0, bill.amount - bill.paidAmount)}
								{@const pendingAmt = bill.pendingAmount ?? 0}
								{@const available = Math.max(0, remaining - pendingAmt)}
								{@const cfg = billStatusBadge[bill.status]}
								<tr class="transition-colors hover:bg-slate-50/70">
									<td class="px-6 py-4 font-bold text-slate-900">
										{bill.billType} ({bill.period})
									</td>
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
										<div>{formatCurrency(remaining)}</div>
										{#if pendingAmt > 0}
											<div class="mt-0.5 text-[11px] font-medium text-amber-600">
												Pending: {formatCurrency(pendingAmt)}
											</div>
										{/if}
									</td>
									<td class="px-4 py-4 whitespace-nowrap">
										<div class="flex flex-wrap items-center gap-1.5">
											<StatusBadge variant={cfg.variant}>{cfg.label}</StatusBadge>
											{#if bill.hasPendingPayment || pendingAmt > 0}
												<StatusBadge variant="warning">Menunggu Verifikasi</StatusBadge>
											{/if}
										</div>
									</td>
									<td class="px-6 py-4 text-right whitespace-nowrap">
										{#if bill.status !== 'paid'}
											<a
												href={resolve('/(app)/siswa/bills/[billId]', {
													billId: String(bill.id)
												})}
												class="inline-flex items-center justify-center rounded-lg px-4 py-1.5 text-xs font-semibold shadow-xs transition-colors {available <=
												0
													? 'border border-amber-300 bg-amber-50 text-amber-800 hover:bg-amber-100'
													: 'bg-[#1456d6] text-white hover:bg-[#0f46b3]'}"
											>
												{available <= 0 ? 'Lihat Status' : 'Bayar'}
											</a>
										{:else}
											<button
												type="button"
												onclick={() => void openBillReceipt(bill)}
												class="inline-flex items-center gap-1.5 rounded-lg border border-blue-200 bg-white px-3 py-1.5 text-xs font-semibold text-[#1456d6] transition-colors hover:bg-blue-50/60"
											>
												<Download class="h-3.5 w-3.5" />
												<span>Kwitansi</span>
											</button>
										{/if}
									</td>
								</tr>
							{/each}
						{/if}
					</tbody>
				</table>
			</div>
		</section>

		<section id="riwayat" class="rounded-2xl border border-slate-200/90 bg-white p-6 shadow-xs">
			<div class="flex flex-wrap items-center justify-between gap-2">
				<div>
					<h2 class="text-[15px] font-bold text-slate-900">Riwayat &amp; Status Pembayaran</h2>
					<p class="mt-0.5 text-xs text-slate-500">
						Pantau pengajuan pembayaran yang menunggu verifikasi, terverifikasi, atau ditolak
					</p>
				</div>

				<a
					href={resolve('/(app)/siswa/history')}
					class="text-xs font-semibold text-[#1456d6] hover:underline"
				>
					Lihat semua riwayat &rarr;
				</a>
			</div>

			{#if historyList.length === 0}
				<div
					class="mt-4 rounded-xl border border-dashed border-slate-200 bg-slate-50/70 p-6 text-center text-xs text-slate-500"
				>
					Belum ada riwayat pembayaran.
				</div>
			{:else}
				<div class="mt-4 grid grid-cols-1 gap-4 md:grid-cols-3">
					{#each historyList as item (item.id)}
						{@const statusCfg = getPaymentStatusConfig(item.paymentStatus)}
						<div
							class="flex flex-col justify-between rounded-xl border border-slate-200/80 bg-slate-50/60 p-4"
						>
							<div>
								<div class="flex flex-wrap items-center justify-between gap-1.5">
									<p class="text-[11.5px] font-bold text-[#1456d6] tabular-nums">
										{item.displayCode}
									</p>
									<StatusBadge variant={statusCfg.variant}>{statusCfg.label}</StatusBadge>
								</div>

								<h3 class="mt-1.5 text-[13px] font-bold text-slate-900">{item.title}</h3>
								<div class="mt-1.5 flex flex-wrap items-center gap-1.5 text-[11px] text-slate-500">
									<span class="rounded bg-white px-2 py-0.5 font-semibold text-slate-700 ring-1 ring-slate-200">
										{formatPaymentMethod(item.paymentMethod)}
									</span>
									<span>{item.paidDate}</span>
								</div>

								{#if item.note}
									<p class="mt-1.5 line-clamp-2 text-[11px] text-slate-500">Catatan: {item.note}</p>
								{/if}
							</div>

							<div class="mt-4 flex flex-wrap items-center justify-between gap-2 border-t border-slate-200/70 pt-3">
								<span
									class="text-sm font-extrabold tabular-nums {item.paymentStatus === 'rejected'
										? 'text-rose-600 line-through'
										: item.paymentStatus === 'pending'
											? 'text-amber-700'
											: 'text-emerald-700'}"
								>
									{formatCurrency(item.amount)}
								</span>

								<div class="flex items-center gap-2.5">
									{#if item.hasProof}
										<button
											type="button"
											onclick={() => (proofPreviewItem = item)}
											class="inline-flex items-center gap-1 text-xs font-semibold text-slate-600 transition-colors hover:text-[#1456d6]"
										>
											<Eye class="h-3.5 w-3.5" />
											<span>Bukti</span>
										</button>
									{/if}

									{#if item.paymentStatus === 'verified'}
										<button
											type="button"
											onclick={() => openHistoryReceipt(item)}
											class="inline-flex items-center gap-1 text-xs font-semibold text-[#1456d6] transition-colors hover:text-[#0f46b3]"
										>
											<FileText class="h-3.5 w-3.5" />
											<span>Kuitansi</span>
										</button>
									{/if}
								</div>
							</div>
						</div>
					{/each}
				</div>
			{/if}
		</section>
	{/if}
</div>

<ReceiptPreview receipt={activeReceipt} onClose={() => (activeReceipt = null)} />

<PaymentProofModal
	open={Boolean(proofPreviewItem)}
	paymentId={proofPreviewItem?.id ?? null}
	proofUrl={proofPreviewItem?.proofUrl ?? null}
	title={proofPreviewItem ? `Bukti Pembayaran ${proofPreviewItem.displayCode}` : 'Bukti Pembayaran'}
	subtitle={proofPreviewItem ? `${proofPreviewItem.title} • ${proofPreviewItem.paidDate}` : ''}
	amount={proofPreviewItem?.amount}
	paymentMethod={proofPreviewItem?.paymentMethod}
	status={proofPreviewItem?.paymentStatus}
	note={proofPreviewItem?.note}
	onClose={() => (proofPreviewItem = null)}
/>
