<script lang="ts">
	import { onMount } from 'svelte';
	import { SvelteURLSearchParams } from 'svelte/reactivity';
	import { apiGet, apiSend } from '$shared/lib/api-client';
	import { Search, CreditCard } from 'lucide-svelte';
	import { formatCurrency } from '$shared/utils/format-currency';
	import { formatFullDate } from '$shared/utils/format-date';
	import { getCurrentPeriod, getRecentPeriodOptions } from '$shared/utils/period-options';
	import ReceiptPreview from '$shared/components/ui/ReceiptPreview.svelte';
	import type { BillPaymentHistoryItem, ReceiptData, StudentBill } from '$shared/types/bill.type';
	import BillTable from './BillTable.svelte';
	import PaymentDetailPanel from './PaymentDetailPanel.svelte';
	import MassBillModal from './MassBillModal.svelte';

	interface Props {
		cashierName: string;
	}

	let { cashierName }: Props = $props();

	const periodOptions = [
		{ value: 'all', label: 'Semua Periode' },
		...getRecentPeriodOptions(12)
	];

	let bills = $state<StudentBill[]>([]);
	let summary = $state({
		totalCollected: 0,
		collectedTransactionsCount: 0,
		paidStudentsCount: 0,
		paidStudentsPercentage: 0,
		installmentStudentsCount: 0,
		totalArrears: 0,
		overdueStudentsCount: 0,
		totalBillsCount: 0
	});
	let isLoading = $state(true);
	let loadError = $state<string | null>(null);

	let searchQuery = $state('');
	let selectedPeriod = $state<string>('all');
	let selectedStatus = $state<'all' | 'paid' | 'installment' | 'overdue'>('all');
	let currentPage = $state(1);
	const pageSize = 5;

	let selectedBillId = $state<number | null>(null);
	let selectedBillHistory = $state<BillPaymentHistoryItem[]>([]);
	let loadingDetail = $state(false);
	let massBillModalOpen = $state(false);
	let activeReceipt = $state<ReceiptData | null>(null);
	let toastMessage = $state<string | null>(null);
	let searchTimeout: ReturnType<typeof setTimeout> | undefined;
	let totalBillsCount = $state(0);
	let knownClasses = $state<string[]>([]);
	let listRequestId = 0;
	let detailRequestId = 0;

	const asNumber = (value: number | string) => Number(value) || 0;
	const periodLabel = $derived(
		selectedPeriod === 'all'
			? new Intl.DateTimeFormat('id-ID', { month: 'long', timeZone: 'UTC' }).format(
					new Date(`${getCurrentPeriod()}-01T00:00:00Z`)
				)
			: new Intl.DateTimeFormat('id-ID', { month: 'long', timeZone: 'UTC' }).format(
					new Date(`${selectedPeriod}-01T00:00:00Z`)
				)
	);

	interface BackendBill {
		bill_id: number;
		nisn: string;
		student_name: string;
		class_name: string;
		bill_type: string;
		amount: number | string;
		paid_amount: number | string;
		remaining_amount: number | string;
		status: string;
	}

	interface BackendPaymentSummary {
		collected_amount: number | string;
		collected_tx_count: number;
		paid_students_count: number;
		paid_students_pct: number | string;
		installment_students_count: number;
		total_arrears_amount: number | string;
		overdue_students_count: number;
	}

	interface BackendBillDetail {
		bill_id: number;
		payment_history: Array<{
			payment_id: number;
			amount: number | string;
			payment_date: string;
			note?: string | null;
		}>;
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
		bill_type: string;
	}

	async function loadBillDetail(billId: number | null) {
		const reqId = ++detailRequestId;
		if (!billId) {
			selectedBillHistory = [];
			loadingDetail = false;
			return;
		}
		loadingDetail = true;
		try {
			const detail = await apiGet<BackendBillDetail>(`/api/bills/${billId}`);
			if (reqId !== detailRequestId) return;
			selectedBillHistory = detail.payment_history.map((entry) => ({
				paymentId: entry.payment_id,
				amount: asNumber(entry.amount),
				paymentDate: entry.payment_date,
				note: entry.note
			}));
		} catch {
			if (reqId === detailRequestId) {
				selectedBillHistory = [];
			}
		} finally {
			if (reqId === detailRequestId) {
				loadingDetail = false;
			}
		}
	}

	async function loadPayments(page = currentPage) {
		const reqId = ++listRequestId;
		currentPage = page;
		isLoading = true;
		loadError = null;
		try {
			const params = new SvelteURLSearchParams({ page: String(page), per_page: String(pageSize) });
			if (searchQuery.trim()) params.set('search', searchQuery.trim());
			if (selectedPeriod !== 'all') params.set('period', selectedPeriod);
			if (selectedStatus !== 'all') params.set('status', selectedStatus);
			const summaryPeriod = selectedPeriod === 'all' ? getCurrentPeriod() : selectedPeriod;
			const [billPage, paymentSummary] = await Promise.all([
				apiGet<{ items: BackendBill[]; total: number }>(`/api/bills?${params}`),
				apiGet<BackendPaymentSummary>(`/api/payments/summary?period=${summaryPeriod}`)
			]);
			if (reqId !== listRequestId) return;

			bills = billPage.items.map((bill) => ({
				id: bill.bill_id,
				nis: bill.nisn,
				studentName: bill.student_name,
				studentClass: bill.class_name,
				billType: bill.bill_type,
				period: selectedPeriod === 'all' ? '' : selectedPeriod,
				amount: asNumber(bill.amount),
				paidAmount: asNumber(bill.paid_amount),
				dueDate: '',
				status: bill.status as StudentBill['status']
			}));
			knownClasses = [...new Set([...knownClasses, ...bills.map((b) => b.studentClass).filter(Boolean)])].sort();
			totalBillsCount = billPage.total;
			summary = {
				totalCollected: asNumber(paymentSummary.collected_amount),
				collectedTransactionsCount: paymentSummary.collected_tx_count,
				paidStudentsCount: paymentSummary.paid_students_count,
				paidStudentsPercentage: asNumber(paymentSummary.paid_students_pct),
				installmentStudentsCount: paymentSummary.installment_students_count,
				totalArrears: asNumber(paymentSummary.total_arrears_amount),
				overdueStudentsCount: paymentSummary.overdue_students_count,
				totalBillsCount: billPage.total
			};

			const nextSelectedId = bills.some((bill) => bill.id === selectedBillId)
				? selectedBillId
				: (bills[0]?.id ?? null);
			selectedBillId = nextSelectedId;
			void loadBillDetail(nextSelectedId);
		} catch (error) {
			if (reqId === listRequestId) {
				loadError = error instanceof Error ? error.message : 'Gagal mengambil data pembayaran.';
			}
		} finally {
			if (reqId === listRequestId) {
				isLoading = false;
			}
		}
	}

	onMount(() => {
		void loadPayments(1);
		return () => {
			if (searchTimeout) clearTimeout(searchTimeout);
		};
	});

	let selectedBill = $derived(bills.find((b) => b.id === selectedBillId) ?? null);

	function showToast(msg: string) {
		toastMessage = msg;
		setTimeout(() => {
			if (toastMessage === msg) toastMessage = null;
		}, 3500);
	}

	function handleSearchInput() {
		if (searchTimeout) clearTimeout(searchTimeout);
		searchTimeout = setTimeout(() => {
			void loadPayments(1);
		}, 300);
	}

	function handleSelectBill(bill: StudentBill) {
		selectedBillId = bill.id;
		void loadBillDetail(bill.id);
	}

	function handleFocusPayment() {
		const firstUnpaid = bills.find((b) => b.status !== 'paid') ?? bills[0];
		if (firstUnpaid) {
			handleSelectBill(firstUnpaid);
			const inputEl = document.getElementById('payment-amount');
			inputEl?.focus();
		}
	}

	async function handleOpenReceipt(bill: StudentBill) {
		try {
			const receipt = await apiGet<BackendReceipt>(`/api/bills/${bill.id}/receipt`);
			activeReceipt = {
				receiptNumber: receipt.receipt_code || `KWT-${receipt.nisn}-${String(receipt.bill_id).padStart(3, '0')}`,
				studentName: receipt.student_name,
				nis: receipt.nisn,
				studentClass: receipt.class_name,
				billType: receipt.bill_type,
				paymentDate: formatFullDate(receipt.payment_date),
				paidAmount: asNumber(receipt.amount),
				remainingAmount: Math.max(0, bill.amount - bill.paidAmount),
				status: bill.status,
				cashierName
			};
		} catch (error) {
			loadError =
				error instanceof Error
					? error.message
					: 'Kuitansi belum tersedia karena belum ada pembayaran terverifikasi.';
		}
	}

	async function handleSubmitPayment(billId: number, amount: number, paymentDate: string) {
		const target = bills.find((bill) => bill.id === billId);
		if (!target) return;
		const result = await apiSend<{
			receipt_code: string;
			bill_status: StudentBill['status'];
			remaining_amount: number | string;
		}>('POST', '/api/payments', {
			bill_id: billId,
			amount,
			payment_date: `${paymentDate}T00:00:00`
		});
		await loadPayments(currentPage);
		activeReceipt = {
			receiptNumber: result.receipt_code,
			studentName: target.studentName,
			nis: target.nis,
			studentClass: target.studentClass,
			billType: target.billType,
			paymentDate: formatFullDate(paymentDate),
			paidAmount: amount,
			remainingAmount: asNumber(result.remaining_amount),
			status: result.bill_status,
			cashierName
		};
		showToast(`Pembayaran ${target.studentName} sebesar ${formatCurrency(amount)} berhasil dicatat.`);
	}

	async function handleCreateMassBill(payload: {
		billType: string;
		targetClass: string | null;
		period: string;
		amount: number;
		dueDate: string;
	}) {
		const result = await apiSend<{ created_count: number; skipped_count: number }>(
			'POST',
			'/api/bills/bulk',
			{
				class_filter: payload.targetClass,
				bill_type: payload.billType,
				amount: payload.amount,
				due_date: payload.dueDate,
				period: payload.period
			}
		);
		await loadPayments(1);
		showToast(`Tagihan dibuat: ${result.created_count}, dilewati: ${result.skipped_count}.`);
	}
</script>

<div class="space-y-5">
	{#if loadError}
		<div
			role="alert"
			class="flex items-center justify-between gap-3 rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-xs font-medium text-rose-800"
		>
			<span>{loadError}</span>
			<button
				type="button"
				onclick={() => void loadPayments(currentPage)}
				class="shrink-0 font-bold underline"
			>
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

	<section class="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
		<div class="rounded-2xl border border-slate-200/90 bg-white p-5 shadow-xs">
			<p class="text-xs font-medium text-slate-500">Tagihan Terbayar ({periodLabel})</p>
			<p class="mt-2 text-2xl font-extrabold tracking-tight text-[#1456d6] tabular-nums">
				{formatCurrency(summary.totalCollected)}
			</p>
			<p class="mt-1.5 text-xs text-slate-500">
				{summary.collectedTransactionsCount} transaksi tercatat
			</p>
		</div>

		<div class="rounded-2xl border border-slate-200/90 bg-white p-5 shadow-xs">
			<p class="text-xs font-medium text-slate-500">Siswa Lunas Bulan Ini</p>
			<p class="mt-2 text-2xl font-extrabold tracking-tight text-emerald-700 tabular-nums">
				{summary.paidStudentsCount.toLocaleString('id-ID')} Siswa
			</p>
			<p class="mt-1.5 text-xs text-slate-500">
				{summary.paidStudentsPercentage.toLocaleString('id-ID')}% dari total siswa aktif
			</p>
		</div>

		<div class="rounded-2xl border border-slate-200/90 bg-white p-5 shadow-xs">
			<p class="text-xs font-medium text-slate-500">Status Cicilan</p>
			<p class="mt-2 text-2xl font-extrabold tracking-tight text-amber-700 tabular-nums">
				{summary.installmentStudentsCount} Siswa
			</p>
			<p class="mt-1.5 text-xs text-slate-500">Menunggu pelunasan termin</p>
		</div>

		<div class="rounded-2xl border border-slate-200/90 bg-white p-5 shadow-xs">
			<p class="text-xs font-medium text-slate-500">Total Tunggakan</p>
			<p class="mt-2 text-2xl font-extrabold tracking-tight text-rose-600 tabular-nums">
				{formatCurrency(summary.totalArrears)}
			</p>
			<p class="mt-1.5 text-xs text-slate-500">
				{summary.overdueStudentsCount} siswa melewati jatuh tempo
			</p>
		</div>
	</section>

	<section class="rounded-2xl border border-slate-200/90 bg-white p-5 shadow-xs">
		<div class="flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between">
			<div class="grid flex-1 grid-cols-1 gap-3.5 sm:grid-cols-12">
				<div class="sm:col-span-6">
					<label for="search-student" class="block text-xs font-bold text-slate-800">
						Cari Siswa (NIS / Nama / Kelas)
					</label>
					<div class="relative mt-1.5">
						<Search
							class="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-slate-400"
						/>
						<input
							id="search-student"
							type="search"
							bind:value={searchQuery}
							oninput={handleSearchInput}
							placeholder="Contoh: 241089 atau XII RPL 1..."
							class="block w-full rounded-xl border-slate-200 bg-white py-2.5 pr-3.5 pl-10 text-sm text-slate-900 placeholder:text-slate-400 focus:border-[#1456d6] focus:ring-[#1456d6]"
						/>
					</div>
				</div>

				<div class="sm:col-span-3">
					<label for="filter-period" class="block text-xs font-bold text-slate-800">
						Periode Tagihan
					</label>
					<select
						id="filter-period"
						bind:value={selectedPeriod}
						onchange={() => void loadPayments(1)}
						class="mt-1.5 block w-full rounded-xl border-slate-200 bg-white py-2.5 pr-8 pl-3.5 text-sm text-slate-800 focus:border-[#1456d6] focus:ring-[#1456d6]"
					>
						{#each periodOptions as periodOpt (periodOpt.value)}
							<option value={periodOpt.value}>{periodOpt.label}</option>
						{/each}
					</select>
				</div>

				<div class="sm:col-span-3">
					<label for="filter-status" class="block text-xs font-bold text-slate-800">
						Status Pembayaran
					</label>
					<select
						id="filter-status"
						bind:value={selectedStatus}
						onchange={() => void loadPayments(1)}
						class="mt-1.5 block w-full rounded-xl border-slate-200 bg-white py-2.5 pr-8 pl-3.5 text-sm text-slate-800 focus:border-[#1456d6] focus:ring-[#1456d6]"
					>
						<option value="all">Semua Status</option>
						<option value="paid">Lunas</option>
						<option value="installment">Cicilan</option>
						<option value="overdue">Menunggak</option>
					</select>
				</div>
			</div>

			<div class="flex shrink-0 flex-row gap-2.5 lg:w-[196px] lg:flex-col">
				<button
					type="button"
					onclick={() => (massBillModalOpen = true)}
					class="inline-flex flex-1 items-center justify-center rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-[13px] font-semibold text-[#1456d6] transition-colors hover:border-blue-200 hover:bg-blue-50/60"
				>
					Buat Tagihan Massal
				</button>

				<button
					type="button"
					onclick={handleFocusPayment}
					class="inline-flex flex-1 items-center justify-center gap-2 rounded-xl bg-[#1456d6] px-4 py-2.5 text-[13px] font-semibold text-white shadow-xs transition-colors hover:bg-[#0f46b3]"
				>
					<CreditCard class="h-4 w-4 shrink-0" />
					<span>Catat Pembayaran</span>
				</button>
			</div>
		</div>
	</section>

	{#if isLoading && bills.length === 0}
		<div class="rounded-2xl border border-slate-200 bg-white p-8 text-center text-sm text-slate-500">
			Memuat data tagihan &amp; pembayaran…
		</div>
	{:else}
		<section class="grid grid-cols-1 items-start gap-5 lg:grid-cols-12">
			<div class="lg:col-span-8">
				<BillTable
					{bills}
					{selectedBillId}
					{totalBillsCount}
					{currentPage}
					{pageSize}
					onSelectBill={handleSelectBill}
					onOpenReceipt={handleOpenReceipt}
					onPageChange={(p: number) => void loadPayments(p)}
				/>
			</div>

			<div class="lg:col-span-4">
				<PaymentDetailPanel
					bill={selectedBill}
					paymentHistory={selectedBillHistory}
					{loadingDetail}
					onSubmitPayment={handleSubmitPayment}
					onOpenReceipt={handleOpenReceipt}
				/>
			</div>
		</section>
	{/if}
</div>

<MassBillModal
	open={massBillModalOpen}
	availableClasses={knownClasses}
	onClose={() => (massBillModalOpen = false)}
	onCreateMassBill={handleCreateMassBill}
/>

<ReceiptPreview receipt={activeReceipt} onClose={() => (activeReceipt = null)} />
