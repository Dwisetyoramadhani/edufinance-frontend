<script lang="ts">
	import { onMount } from 'svelte';
	import { resolve } from '$app/paths';
	import { apiGet } from '$shared/lib/api-client';
	import {
		Search,
		FileText,
		Download,
		Receipt,
		BadgeCheck,
		Eye,
		Clock,
		XCircle,
		ArrowRight
	} from 'lucide-svelte';
	import StatusBadge from '$shared/components/ui/StatusBadge.svelte';
	import PaymentProofModal from '$shared/components/ui/PaymentProofModal.svelte';
	import { formatCurrency } from '$shared/utils/format-currency';
	import { formatFullDate, formatShortDate } from '$shared/utils/format-date';
	import {
		formatPaymentMethod,
		getPaymentStatusConfig,
		normalizePaymentStatus
	} from '$shared/utils/payment-helpers';
	import type { AuthUser } from '$shared/types/role.type';
	import type { PaymentVerificationStatus } from '$shared/types/bill.type';

	interface Props {
		user: AuthUser;
	}

	let { user }: Props = $props();

	interface StudentPaymentHistoryItem {
		id: number;
		billId: number;
		shortCode: string;
		receiptCode: string | null;
		title: string;
		paidDate: string;
		shortDate: string;
		month: string;
		cashierName: string;
		verifiedByName: string | null;
		verifiedAt: string | null;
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

	let historyList = $state<StudentPaymentHistoryItem[]>([]);
	let studentMeta = $state({ name: '', nisn: '', className: '' });
	let isLoading = $state(true);
	let loadError = $state<string | null>(null);

	let searchQuery = $state('');
	let selectedMonth = $state('all');
	let selectedStatus = $state<'all' | PaymentVerificationStatus>('all');
	let selectedHistoryId = $state<number | null>(null);
	let proofPreviewItem = $state<StudentPaymentHistoryItem | null>(null);
	let toastMessage = $state<string | null>(null);

	const asNumber = (value: number | string | null | undefined) => Number(value) || 0;
	const monthYearFormatter = new Intl.DateTimeFormat('id-ID', {
		month: 'long',
		year: 'numeric'
	});

	interface BackendPayment {
		payment_id: number;
		receipt_code: string | null;
		bill_id: number;
		bill_type: string;
		period: string;
		nisn: string;
		student_name: string;
		class_name: string;
		amount: number | string;
		payment_method?: string;
		payment_date: string;
		status: string;
		note: string | null;
		proof_url?: string | null;
		has_proof?: boolean;
		remaining_amount: number | string;
		bill_status: string;
		created_by_name: string;
		verified_by_name?: string | null;
		verified_at?: string | null;
	}

	interface BackendSiswaSummary {
		nisn: string;
		name: string;
		class_name: string;
	}

	async function loadHistory() {
		isLoading = true;
		loadError = null;
		try {
			const [paymentsRes, summaryRes] = await Promise.all([
				apiGet<{ items: BackendPayment[] }>('/api/payments?status=all&page=1&per_page=100'),
				apiGet<BackendSiswaSummary>('/api/siswa/summary').catch(() => null)
			]);

			const first = paymentsRes.items[0];
			studentMeta = {
				name: summaryRes?.name || first?.student_name || '',
				nisn: summaryRes?.nisn || first?.nisn || '',
				className: summaryRes?.class_name || first?.class_name || ''
			};

			historyList = paymentsRes.items.map((payment) => {
				const code = payment.receipt_code || `PAY-${payment.payment_id}`;
				const paidDateObj = new Date(payment.payment_date);
				const rawMonth = Number.isNaN(paidDateObj.getTime())
					? payment.period
					: monthYearFormatter.format(paidDateObj);
				const month = rawMonth.charAt(0).toUpperCase() + rawMonth.slice(1);
				const remaining = Math.max(0, asNumber(payment.remaining_amount));
				return {
					id: payment.payment_id,
					billId: payment.bill_id,
					shortCode: code,
					receiptCode: payment.receipt_code,
					title: `${payment.bill_type} (${payment.period})`,
					paidDate: formatFullDate(payment.payment_date),
					shortDate: formatShortDate(payment.payment_date),
					month,
					cashierName: payment.created_by_name,
					verifiedByName: payment.verified_by_name ?? null,
					verifiedAt: payment.verified_at ?? null,
					amount: asNumber(payment.amount),
					billType: `${payment.bill_type} (${payment.period})`,
					paymentMethod: payment.payment_method || 'cash',
					paymentStatus: normalizePaymentStatus(payment.status),
					note: payment.note,
					proofUrl: payment.proof_url ?? null,
					hasProof: Boolean(payment.has_proof ?? payment.proof_url),
					remainingAmount: remaining,
					billStatus: remaining <= 0 || payment.bill_status === 'paid' ? 'paid' : 'installment'
				};
			});

			if (!selectedHistoryId || !historyList.some((h) => h.id === selectedHistoryId)) {
				selectedHistoryId = historyList[0]?.id ?? null;
			}
		} catch (error) {
			loadError = error instanceof Error ? error.message : 'Gagal mengambil riwayat pembayaran.';
		} finally {
			isLoading = false;
		}
	}

	onMount(() => void loadHistory());

	let studentName = $derived(studentMeta.name || user.fullName);
	let studentNis = $derived(studentMeta.nisn || user.nis || '-');
	let studentClass = $derived(studentMeta.className || user.className || '-');

	let verifiedPayments = $derived(historyList.filter((h) => h.paymentStatus === 'verified'));
	let pendingPayments = $derived(historyList.filter((h) => h.paymentStatus === 'pending'));
	let totalPaid = $derived(verifiedPayments.reduce((sum, h) => sum + h.amount, 0));
	let totalPending = $derived(pendingPayments.reduce((sum, h) => sum + h.amount, 0));
	let latestVerifiedPayment = $derived(verifiedPayments[0] ?? null);
	let monthOptions = $derived([...new Set(historyList.map((item) => item.month))]);

	let filteredHistory = $derived.by(() => {
		const q = searchQuery.trim().toLowerCase();
		return historyList.filter((item) => {
			const matchesQuery =
				!q ||
				item.shortCode.toLowerCase().includes(q) ||
				item.title.toLowerCase().includes(q) ||
				formatPaymentMethod(item.paymentMethod).toLowerCase().includes(q) ||
				(item.note ?? '').toLowerCase().includes(q);
			const matchesMonth = selectedMonth === 'all' || item.month === selectedMonth;
			const matchesStatus = selectedStatus === 'all' || item.paymentStatus === selectedStatus;
			return matchesQuery && matchesMonth && matchesStatus;
		});
	});

	let selectedItem = $derived(
		filteredHistory.find((item) => item.id === selectedHistoryId) ??
			filteredHistory[0] ??
			historyList[0] ??
			null
	);

	function showToast(msg: string) {
		toastMessage = msg;
		setTimeout(() => {
			if (toastMessage === msg) toastMessage = null;
		}, 3500);
	}

	function handlePrintSummary() {
		showToast('Menyiapkan PDF Rekap Riwayat Pembayaran...');
		window.print();
	}

	function handlePrintSingleReceipt(item: StudentPaymentHistoryItem) {
		selectedHistoryId = item.id;
		showToast(`Mengunduh Kuitansi ${item.shortCode} dalam format PDF...`);
		window.print();
	}
</script>

<div class="space-y-5">
	{#if loadError}
		<div
			role="alert"
			class="flex items-center justify-between gap-3 rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-800"
		>
			<span>{loadError}</span>
			<button type="button" onclick={() => void loadHistory()} class="shrink-0 font-bold underline">
				Coba lagi
			</button>
		</div>
	{/if}

	{#if toastMessage}
		<div
			class="rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-xs font-semibold text-emerald-800 shadow-2xs"
		>
			{toastMessage}
		</div>
	{/if}

	{#if isLoading && historyList.length === 0}
		<div class="rounded-2xl border border-slate-200 bg-white p-8 text-center text-sm text-slate-500">
			Memuat riwayat pembayaran &amp; kuitansi…
		</div>
	{:else}
		<!-- Row 1: 3 Summary KPI Cards -->
		<section class="grid grid-cols-1 gap-5 lg:grid-cols-3">
			<div
				class="relative overflow-hidden rounded-2xl bg-gradient-to-br from-[#0f56d9] via-[#0b4cd1] to-[#083fb3] p-6 text-white shadow-sm shadow-blue-900/15"
			>
				<div
					class="pointer-events-none absolute -top-14 -right-14 h-40 w-40 rounded-full bg-white/[0.06] blur-2xl"
				></div>
				<p class="relative text-[13px] font-medium text-blue-100">Total Sudah Terverifikasi</p>
				<p
					class="relative mt-2.5 text-3xl font-extrabold tracking-tight tabular-nums sm:text-[32px]"
				>
					{formatCurrency(totalPaid)}
				</p>
				<p class="relative mt-3 text-xs text-blue-100/90">
					{#if totalPending > 0}
						+ {formatCurrency(totalPending)} menunggu verifikasi admin
					{:else}
						Terverifikasi oleh Bendahara Sekolah
					{/if}
				</p>
			</div>

			<div
				class="flex flex-col justify-between rounded-2xl border border-slate-200/90 bg-white p-6 shadow-xs"
			>
				<div class="flex items-center justify-between gap-2">
					<p class="text-[13px] font-medium text-slate-600">Jumlah Kuitansi Tersedia</p>
					<Receipt class="h-4.5 w-4.5 text-[#1456d6]" />
				</div>
				<p
					class="mt-3 text-2xl font-extrabold tracking-tight text-slate-900 tabular-nums sm:text-[26px]"
				>
					{verifiedPayments.length} Kuitansi
				</p>
				<p class="mt-3 text-xs leading-relaxed text-slate-500">
					{#if pendingPayments.length > 0}
						{pendingPayments.length} pengajuan masih menunggu persetujuan admin
					{:else}
						Semua kuitansi terverifikasi siap diunduh PDF
					{/if}
				</p>
			</div>

			<div
				class="flex flex-col justify-between rounded-2xl border border-slate-200/90 bg-white p-6 shadow-xs"
			>
				<div class="flex items-center justify-between gap-2">
					<p class="text-[13px] font-medium text-slate-600">Pembayaran Terakhir</p>
					<BadgeCheck class="h-4.5 w-4.5 text-emerald-600" />
				</div>
				<p
					class="mt-3 text-2xl font-extrabold tracking-tight text-emerald-700 tabular-nums sm:text-[26px]"
				>
					{latestVerifiedPayment ? formatCurrency(latestVerifiedPayment.amount) : formatCurrency(0)}
				</p>
				<p class="mt-3 text-xs leading-relaxed text-slate-500">
					{latestVerifiedPayment
						? `${latestVerifiedPayment.paidDate} • ${latestVerifiedPayment.title}`
						: 'Belum ada pembayaran terverifikasi'}
				</p>
			</div>
		</section>

		<!-- Row 2: Search, Status Filter, Month Filter & Export Bar -->
		<section class="rounded-2xl border border-slate-200/90 bg-white p-5 shadow-xs">
			<div class="flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between">
				<div class="flex flex-1 flex-wrap items-end gap-3.5">
					<div class="min-w-[220px] flex-1 sm:max-w-xs">
						<label for="history-search" class="block text-xs font-bold text-slate-800">
							Cari Kode / Tagihan / Metode
						</label>
						<div class="relative mt-1.5">
							<Search
								class="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-slate-400"
							/>
							<input
								id="history-search"
								type="search"
								bind:value={searchQuery}
								placeholder="Contoh: SPP, QRIS, Rekening..."
								class="block w-full rounded-full border-slate-200 bg-white py-2 pr-4 pl-10 text-[13px] text-slate-900 placeholder:text-slate-400 focus:border-[#1456d6] focus:ring-[#1456d6]"
							/>
						</div>
					</div>

					<div>
						<label for="history-status" class="block text-xs font-bold text-slate-800">
							Status Verifikasi
						</label>
						<select
							id="history-status"
							bind:value={selectedStatus}
							class="mt-1.5 block rounded-full border-slate-200 bg-white py-2 pr-9 pl-4 text-[13px] text-slate-800 focus:border-[#1456d6] focus:ring-[#1456d6]"
						>
							<option value="all">Semua Status</option>
							<option value="pending">Menunggu Verifikasi</option>
							<option value="verified">Terverifikasi</option>
							<option value="rejected">Ditolak</option>
						</select>
					</div>

					<div>
						<label for="history-month" class="block text-xs font-bold text-slate-800">
							Bulan Pembayaran
						</label>
						<select
							id="history-month"
							bind:value={selectedMonth}
							class="mt-1.5 block rounded-full border-slate-200 bg-white py-2 pr-9 pl-4 text-[13px] text-slate-800 focus:border-[#1456d6] focus:ring-[#1456d6]"
						>
							<option value="all">Semua Bulan</option>
							{#each monthOptions as month (month)}
								<option value={month}>{month}</option>
							{/each}
						</select>
					</div>
				</div>

				<button
					type="button"
					disabled={verifiedPayments.length === 0}
					onclick={handlePrintSummary}
					class="inline-flex shrink-0 items-center justify-center gap-2 rounded-xl bg-[#1456d6] px-5 py-2.5 text-[13px] font-semibold text-white shadow-xs transition-colors hover:bg-[#0f46b3] disabled:opacity-50"
				>
					<FileText class="h-4 w-4 shrink-0" />
					<span>Unduh Rekap Riwayat PDF</span>
				</button>
			</div>
		</section>

		<!-- Row 3: 2-Column Split (Table Left + Receipt/Status Detail Right) -->
		<section class="grid grid-cols-1 items-start gap-5 lg:grid-cols-12">
			<!-- Left: History Table -->
			<div
				class="overflow-hidden rounded-2xl border border-slate-200/90 bg-white shadow-xs lg:col-span-7"
			>
				<div class="overflow-x-auto">
					<table class="min-w-full divide-y divide-slate-200/80 text-left">
						<thead class="bg-slate-50/90">
							<tr>
								<th class="px-5 py-3.5 text-[11.5px] font-semibold text-slate-600">
									Kode / Tanggal
								</th>
								<th class="px-3.5 py-3.5 text-[11.5px] font-semibold text-slate-600">
									Pembayaran &amp; Metode
								</th>
								<th class="px-3.5 py-3.5 text-[11.5px] font-semibold text-slate-600">Status</th>
								<th class="px-3.5 py-3.5 text-right text-[11.5px] font-semibold text-slate-600">
									Nominal
								</th>
								<th class="px-5 py-3.5 text-right text-[11.5px] font-semibold text-slate-600">
									Aksi
								</th>
							</tr>
						</thead>
						<tbody class="divide-y divide-slate-100 bg-white text-[13px]">
							{#if filteredHistory.length === 0}
								<tr>
									<td colspan="5" class="px-5 py-10 text-center text-sm text-slate-500">
										Tidak ada riwayat pembayaran yang cocok dengan filter pencarian.
									</td>
								</tr>
							{:else}
								{#each filteredHistory as item (item.id)}
									{@const isSelected = selectedItem?.id === item.id}
									{@const statusCfg = getPaymentStatusConfig(item.paymentStatus)}
									<tr
										onclick={() => (selectedHistoryId = item.id)}
										class="cursor-pointer transition-colors {isSelected
											? 'bg-blue-50/55'
											: 'hover:bg-slate-50/80'}"
									>
										<td class="px-5 py-4 whitespace-nowrap">
											<div class="text-xs font-semibold text-[#1d63eb] tabular-nums">
												{item.shortCode}
											</div>
											<div class="mt-0.5 text-[11px] text-slate-500">{item.shortDate}</div>
										</td>
										<td class="px-3.5 py-4">
											<div class="font-bold text-slate-900">{item.title}</div>
											<div class="mt-0.5 text-[11.5px] text-slate-500">
												{formatPaymentMethod(item.paymentMethod)}
											</div>
										</td>
										<td class="px-3.5 py-4 whitespace-nowrap">
											<StatusBadge variant={statusCfg.variant}>{statusCfg.label}</StatusBadge>
										</td>
										<td
											class="px-3.5 py-4 text-right font-bold whitespace-nowrap tabular-nums {item.paymentStatus ===
											'rejected'
												? 'text-rose-600 line-through'
												: item.paymentStatus === 'pending'
													? 'text-amber-700'
													: 'text-emerald-700'}"
										>
											{formatCurrency(item.amount)}
										</td>
										<td
											class="px-5 py-4 text-right whitespace-nowrap"
											onclick={(e) => e.stopPropagation()}
										>
											<div class="inline-flex items-center justify-end gap-1.5">
												{#if item.hasProof}
													<button
														type="button"
														onclick={() => (proofPreviewItem = item)}
														title="Lihat Bukti Pembayaran"
														aria-label="Lihat bukti pembayaran {item.shortCode}"
														class="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-slate-200 bg-white text-slate-600 transition-colors hover:border-blue-200 hover:bg-blue-50/60 hover:text-[#1456d6]"
													>
														<Eye class="h-4 w-4" />
													</button>
												{/if}

												{#if item.paymentStatus === 'verified'}
													<button
														type="button"
														onclick={() => handlePrintSingleReceipt(item)}
														title="Unduh Kuitansi PDF"
														aria-label="Unduh kuitansi {item.shortCode}"
														class="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-blue-200 bg-white text-[#1456d6] transition-colors hover:bg-blue-50/70"
													>
														<Download class="h-4 w-4" />
													</button>
												{/if}
											</div>
										</td>
									</tr>
								{/each}
							{/if}
						</tbody>
					</table>
				</div>
			</div>

			<!-- Right: Detail / Official Receipt Card -->
			<div class="rounded-2xl border border-slate-200/90 bg-white p-6 shadow-xs lg:col-span-5">
				{#if !selectedItem}
					<div class="py-12 text-center text-xs text-slate-500">
						Belum ada riwayat pembayaran yang dapat ditampilkan.
					</div>
				{:else if selectedItem.paymentStatus === 'verified'}
					<div class="border-b-2 border-slate-900 pb-4">
						<div class="flex items-center justify-between gap-2">
							<span class="text-[11px] font-bold tracking-wider text-[#1456d6] uppercase">
								KUITANSI PEMBAYARAN RESMI
							</span>
							<StatusBadge variant="success">Terverifikasi</StatusBadge>
						</div>

						<h2 class="mt-1.5 text-base font-extrabold tracking-tight text-slate-900">
							SMK NEGERI 4 BOJONEGORO
						</h2>
						<p class="mt-0.5 text-xs text-slate-500 tabular-nums">No. {selectedItem.shortCode}</p>
					</div>

					<div class="mt-4 rounded-xl border border-slate-200/70 bg-slate-50/80 p-4 text-xs">
						<dl class="space-y-2.5">
							<div class="flex items-center justify-between gap-2">
								<dt class="text-slate-500">Nama Siswa</dt>
								<dd class="font-bold text-slate-900">{studentName}</dd>
							</div>
							<div class="flex items-center justify-between gap-2">
								<dt class="text-slate-500">NISN / Kelas</dt>
								<dd class="font-semibold text-slate-800">
									{studentNis} &bull; {studentClass}
								</dd>
							</div>
							<div class="flex items-center justify-between gap-2">
								<dt class="text-slate-500">Tanggal Bayar</dt>
								<dd class="font-semibold text-slate-800">{selectedItem.paidDate}</dd>
							</div>
							<div class="flex items-center justify-between gap-2">
								<dt class="text-slate-500">Metode Pembayaran</dt>
								<dd class="font-semibold text-slate-800">
									{formatPaymentMethod(selectedItem.paymentMethod)}
								</dd>
							</div>
							<div class="flex items-center justify-between gap-2">
								<dt class="text-slate-500">Untuk Pembayaran</dt>
								<dd class="text-right font-bold text-slate-900">{selectedItem.title}</dd>
							</div>
							{#if selectedItem.note}
								<div class="flex items-start justify-between gap-2">
									<dt class="shrink-0 text-slate-500">Catatan</dt>
									<dd class="text-right font-medium text-slate-700">{selectedItem.note}</dd>
								</div>
							{/if}
						</dl>

						<div class="my-3.5 border-t border-slate-200/80"></div>

						<div class="flex items-center justify-between gap-2">
							<span class="font-bold text-slate-900">Jumlah Diterima</span>
							<span class="text-xl font-extrabold text-[#1456d6] tabular-nums">
								{formatCurrency(selectedItem.amount)}
							</span>
						</div>
					</div>

					<div class="mt-4 flex items-end justify-between gap-3 text-xs">
						<div>
							<p class="text-slate-500">Diverifikasi oleh Bendahara,</p>
							<p class="mt-0.5 font-bold text-slate-900">
								{selectedItem.verifiedByName || selectedItem.cashierName}
							</p>
						</div>

						<p class="font-medium text-slate-500 tabular-nums">
							{#if selectedItem.remainingAmount > 0}
								Sisa: {formatCurrency(selectedItem.remainingAmount)}
							{:else}
								Status: Lunas
							{/if}
						</p>
					</div>

					<div class="mt-5 flex flex-col gap-2.5">
						{#if selectedItem.hasProof}
							<button
								type="button"
								onclick={() => (proofPreviewItem = selectedItem)}
								class="inline-flex w-full items-center justify-center gap-2 rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-[13px] font-semibold text-slate-700 transition-colors hover:bg-slate-50"
							>
								<Eye class="h-4 w-4 shrink-0" />
								<span>Lihat Bukti Pembayaran</span>
							</button>
						{/if}

						<button
							type="button"
							onclick={() => handlePrintSingleReceipt(selectedItem)}
							class="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-[#1456d6] px-4 py-3 text-[13px] font-semibold text-white shadow-xs transition-colors hover:bg-[#0f46b3]"
						>
							<Download class="h-4 w-4 shrink-0" />
							<span>Unduh Kuitansi PDF</span>
						</button>
					</div>
				{:else if selectedItem.paymentStatus === 'pending'}
					<div class="flex items-start justify-between gap-2 border-b border-slate-200 pb-4">
						<div class="flex items-center gap-2.5">
							<div
								class="flex h-9 w-9 items-center justify-center rounded-xl bg-amber-50 text-amber-600"
							>
								<Clock class="h-5 w-5" />
							</div>
							<div>
								<h2 class="text-sm font-bold text-slate-900">Menunggu Verifikasi Admin</h2>
								<p class="text-xs text-slate-500 tabular-nums">{selectedItem.shortCode}</p>
							</div>
						</div>
						<StatusBadge variant="warning">Menunggu Verifikasi</StatusBadge>
					</div>

					<div class="mt-4 rounded-xl border border-slate-200/70 bg-slate-50/80 p-4 text-xs">
						<dl class="space-y-2.5">
							<div class="flex items-center justify-between gap-2">
								<dt class="text-slate-500">Tagihan</dt>
								<dd class="text-right font-bold text-slate-900">{selectedItem.title}</dd>
							</div>
							<div class="flex items-center justify-between gap-2">
								<dt class="text-slate-500">Tanggal Kirim</dt>
								<dd class="font-semibold text-slate-800">{selectedItem.paidDate}</dd>
							</div>
							<div class="flex items-center justify-between gap-2">
								<dt class="text-slate-500">Metode</dt>
								<dd class="font-semibold text-slate-800">
									{formatPaymentMethod(selectedItem.paymentMethod)}
								</dd>
							</div>
							{#if selectedItem.note}
								<div class="flex items-start justify-between gap-2">
									<dt class="shrink-0 text-slate-500">Catatan</dt>
									<dd class="text-right font-medium text-slate-700">{selectedItem.note}</dd>
								</div>
							{/if}
						</dl>

						<div class="my-3.5 border-t border-slate-200/80"></div>

						<div class="flex items-center justify-between gap-2">
							<span class="font-bold text-slate-900">Nominal Diajukan</span>
							<span class="text-xl font-extrabold text-amber-700 tabular-nums">
								{formatCurrency(selectedItem.amount)}
							</span>
						</div>
					</div>

					<p class="mt-4 text-xs leading-relaxed text-slate-500">
						Kuitansi resmi akan diterbitkan otomatis setelah Bendahara/Admin memeriksa bukti dan
						menyetujui pembayaran ini.
					</p>

					<div class="mt-5 flex flex-col gap-2.5">
						{#if selectedItem.hasProof}
							<button
								type="button"
								onclick={() => (proofPreviewItem = selectedItem)}
								class="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-[#1456d6] px-4 py-2.5 text-[13px] font-semibold text-white shadow-xs transition-colors hover:bg-[#0f46b3]"
							>
								<Eye class="h-4 w-4 shrink-0" />
								<span>Lihat Bukti Pembayaran</span>
							</button>
						{/if}

						<a
							href={resolve('/(app)/siswa/bills/[billId]', { billId: String(selectedItem.billId) })}
							class="inline-flex w-full items-center justify-center gap-2 rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-[13px] font-semibold text-slate-700 transition-colors hover:bg-slate-50"
						>
							<span>Lihat Detail Tagihan</span>
							<ArrowRight class="h-4 w-4 shrink-0" />
						</a>
					</div>
				{:else}
					<div class="flex items-start justify-between gap-2 border-b border-slate-200 pb-4">
						<div class="flex items-center gap-2.5">
							<div
								class="flex h-9 w-9 items-center justify-center rounded-xl bg-rose-50 text-rose-600"
							>
								<XCircle class="h-5 w-5" />
							</div>
							<div>
								<h2 class="text-sm font-bold text-slate-900">Pembayaran Ditolak</h2>
								<p class="text-xs text-slate-500 tabular-nums">{selectedItem.shortCode}</p>
							</div>
						</div>
						<StatusBadge variant="danger">Ditolak</StatusBadge>
					</div>

					<div class="mt-4 rounded-xl border border-rose-200/80 bg-rose-50/50 p-4 text-xs">
						<dl class="space-y-2.5">
							<div class="flex items-center justify-between gap-2">
								<dt class="text-slate-500">Tagihan</dt>
								<dd class="text-right font-bold text-slate-900">{selectedItem.title}</dd>
							</div>
							<div class="flex items-center justify-between gap-2">
								<dt class="text-slate-500">Tanggal Kirim</dt>
								<dd class="font-semibold text-slate-800">{selectedItem.paidDate}</dd>
							</div>
							<div class="flex items-center justify-between gap-2">
								<dt class="text-slate-500">Metode</dt>
								<dd class="font-semibold text-slate-800">
									{formatPaymentMethod(selectedItem.paymentMethod)}
								</dd>
							</div>
							<div class="flex items-center justify-between gap-2">
								<dt class="text-slate-500">Nominal</dt>
								<dd class="font-bold text-rose-700 tabular-nums">
									{formatCurrency(selectedItem.amount)}
								</dd>
							</div>
						</dl>

						{#if selectedItem.note}
							<div class="mt-3 border-t border-rose-200/70 pt-3">
								<p class="font-semibold text-rose-800">Catatan / Alasan Penolakan:</p>
								<p class="mt-1 text-rose-700">{selectedItem.note}</p>
							</div>
						{/if}
					</div>

					<p class="mt-4 text-xs leading-relaxed text-slate-500">
						Sisa tagihan telah dikembalikan. Silakan periksa bukti pembayaran Anda dan ajukan ulang
						pembayaran.
					</p>

					<div class="mt-5 flex flex-col gap-2.5">
						{#if selectedItem.hasProof}
							<button
								type="button"
								onclick={() => (proofPreviewItem = selectedItem)}
								class="inline-flex w-full items-center justify-center gap-2 rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-[13px] font-semibold text-slate-700 transition-colors hover:bg-slate-50"
							>
								<Eye class="h-4 w-4 shrink-0" />
								<span>Lihat Bukti Sebelumnya</span>
							</button>
						{/if}

						<a
							href={resolve('/(app)/siswa/bills/[billId]', { billId: String(selectedItem.billId) })}
							class="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-[#1456d6] px-4 py-3 text-[13px] font-semibold text-white shadow-xs transition-colors hover:bg-[#0f46b3]"
						>
							<span>Ajukan Pembayaran Ulang</span>
							<ArrowRight class="h-4 w-4 shrink-0" />
						</a>
					</div>
				{/if}
			</div>
		</section>
	{/if}
</div>

<PaymentProofModal
	open={Boolean(proofPreviewItem)}
	paymentId={proofPreviewItem?.id ?? null}
	proofUrl={proofPreviewItem?.proofUrl ?? null}
	title={proofPreviewItem ? `Bukti Pembayaran ${proofPreviewItem.shortCode}` : 'Bukti Pembayaran'}
	subtitle={proofPreviewItem ? `${proofPreviewItem.title} • ${proofPreviewItem.paidDate}` : ''}
	amount={proofPreviewItem?.amount}
	paymentMethod={proofPreviewItem?.paymentMethod}
	status={proofPreviewItem?.paymentStatus}
	note={proofPreviewItem?.note}
	onClose={() => (proofPreviewItem = null)}
/>
