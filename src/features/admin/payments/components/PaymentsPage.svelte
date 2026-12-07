<script lang="ts">
	import { onMount } from 'svelte';
	import { SvelteURLSearchParams } from 'svelte/reactivity';
	import { apiGet, apiSend } from '$shared/lib/api-client';
	import {
		CheckCircle2,
		Clock,
		CreditCard,
		Search,
		Settings2,
		XCircle
	} from 'lucide-svelte';
	import { formatCurrency } from '$shared/utils/format-currency';
	import { formatFullDate } from '$shared/utils/format-date';
	import { getRecentPeriodOptions } from '$shared/utils/period-options';
	import { normalizePaymentStatus } from '$shared/utils/payment-helpers';
	import ReceiptPreview from '$shared/components/ui/ReceiptPreview.svelte';
	import PaymentProofModal from '$shared/components/ui/PaymentProofModal.svelte';
	import type {
		BillPaymentHistoryItem,
		BillStatus,
		PaymentQueueItem,
		PaymentVerificationStatus,
		ReceiptData,
		StudentBill
	} from '$shared/types/bill.type';
	import BillTable from './BillTable.svelte';
	import PaymentDetailPanel from './PaymentDetailPanel.svelte';
	import MassBillModal from './MassBillModal.svelte';
	import PendingVerificationList from './PendingVerificationList.svelte';
	import PaymentDecisionModal from './PaymentDecisionModal.svelte';
	import PaymentMethodsConfigModal from './PaymentMethodsConfigModal.svelte';

	interface Props {
		cashierName: string;
	}

	let { cashierName }: Props = $props();

	const periodOptions = [
		{ value: 'all', label: 'Semua Periode' },
		...getRecentPeriodOptions(12)
	];

	let activeTab = $state<'bills' | 'verification'>('bills');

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
	let methodsConfigOpen = $state(false);
	let activeReceipt = $state<ReceiptData | null>(null);
	let toastMessage = $state<string | null>(null);
	let searchTimeout: ReturnType<typeof setTimeout> | undefined;
	let queueSearchTimeout: ReturnType<typeof setTimeout> | undefined;
	let totalBillsCount = $state(0);
	let knownClasses = $state<string[]>([]);
	let listRequestId = 0;
	let detailRequestId = 0;

	// Verification Queue State
	let queueItems = $state<PaymentQueueItem[]>([]);
	let queueTotal = $state(0);
	let queuePage = $state(1);
	const queuePageSize = 10;
	let queueLoading = $state(false);
	let queueStatusFilter = $state<'pending' | 'verified' | 'rejected' | 'all'>('pending');
	let queueMethodFilter = $state<'all' | 'qris' | 'bank_transfer' | 'cash'>('all');
	let queueSearchQuery = $state('');
	let pendingCount = $state(0);
	let queueRequestId = 0;

	// Decision Modal & Proof Preview State
	let decisionTarget = $state<{
		item: PaymentQueueItem;
		decision: 'verified' | 'rejected';
	} | null>(null);

	let proofModalTarget = $state<{
		paymentId: number;
		proofUrl: string | null;
		title: string;
		subtitle: string;
		amount: number;
		paymentMethod?: string;
		status?: PaymentVerificationStatus;
		note?: string | null;
		queueItem?: PaymentQueueItem;
	} | null>(null);

	const asNumber = (value: number | string | null | undefined) => Number(value) || 0;
	const periodLabel = $derived(
		selectedPeriod === 'all'
			? 'Semua Periode'
			: new Intl.DateTimeFormat('id-ID', { month: 'long', year: 'numeric', timeZone: 'UTC' }).format(
					new Date(`${selectedPeriod}-01T00:00:00Z`)
				)
	);

	interface BackendBill {
		bill_id: number;
		nisn: string;
		student_name: string;
		class_name: string;
		bill_type: string;
		period?: string;
		due_date?: string | null;
		last_payment_date?: string | null;
		amount: number | string;
		paid_amount: number | string;
		pending_amount?: number | string;
		has_pending_payment?: boolean;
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
		pending_amount?: number | string;
		payment_history: Array<{
			payment_id: number;
			receipt_code?: string | null;
			amount: number | string;
			payment_method?: string;
			payment_date: string;
			status?: string;
			note?: string | null;
			proof_url?: string | null;
			has_proof?: boolean;
			verified_by_name?: string | null;
			verified_at?: string | null;
		}>;
	}

	interface BackendQueuePayment {
		payment_id: number;
		receipt_code: string | null;
		bill_id: number;
		bill_type: string;
		period: string;
		student_id: number;
		nisn: string;
		student_name: string;
		class_name: string;
		amount: number | string;
		payment_method: string;
		payment_date: string;
		status: string;
		note: string | null;
		proof_url: string | null;
		has_proof: boolean;
		bill_amount: number | string;
		remaining_amount: number | string;
		bill_status: string;
		created_by_name: string;
		verified_by_name: string | null;
		verified_at: string | null;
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

	interface BackendDecisionResponse {
		payment_id: number;
		status: string;
		payment_method: string;
		receipt_code: string | null;
		bill_status: string;
		remaining_amount: number | string;
	}

	function mapBillStatus(status: string): BillStatus {
		if (status === 'paid') return 'paid';
		if (status === 'overdue') return 'overdue';
		return 'installment';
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
				receiptCode: entry.receipt_code ?? null,
				amount: asNumber(entry.amount),
				paymentMethod: entry.payment_method,
				paymentDate: entry.payment_date,
				status: normalizePaymentStatus(entry.status),
				note: entry.note,
				proofUrl: entry.proof_url ?? null,
				hasProof: Boolean(entry.has_proof ?? entry.proof_url),
				verifiedByName: entry.verified_by_name ?? null,
				verifiedAt: entry.verified_at ?? null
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

	async function loadPendingCount() {
		try {
			const res = await apiGet<{ items: BackendQueuePayment[]; total?: number }>(
				'/api/payments?status=pending&page=1&per_page=1'
			);
			pendingCount = res.total ?? res.items.length;
		} catch {
			// Keep previous count on transient error
		}
	}

	async function loadVerificationQueue(page = queuePage) {
		const reqId = ++queueRequestId;
		queuePage = page;
		queueLoading = true;
		try {
			const params = new SvelteURLSearchParams({
				status: queueStatusFilter,
				page: String(page),
				per_page: String(queuePageSize)
			});
			if (queueMethodFilter !== 'all') params.set('payment_method', queueMethodFilter);
			if (queueSearchQuery.trim()) params.set('search', queueSearchQuery.trim());

			const res = await apiGet<{ items: BackendQueuePayment[]; total?: number }>(
				`/api/payments?${params}`
			);
			if (reqId !== queueRequestId) return;

			queueItems = res.items.map((item) => ({
				paymentId: item.payment_id,
				receiptCode: item.receipt_code,
				billId: item.bill_id,
				billType: item.bill_type,
				period: item.period,
				studentId: item.student_id,
				nisn: item.nisn,
				studentName: item.student_name,
				className: item.class_name,
				amount: asNumber(item.amount),
				paymentMethod: item.payment_method || 'cash',
				paymentDate: item.payment_date,
				status: normalizePaymentStatus(item.status),
				note: item.note,
				proofUrl: item.proof_url,
				hasProof: Boolean(item.has_proof ?? item.proof_url),
				billAmount: asNumber(item.bill_amount),
				remainingAmount: Math.max(0, asNumber(item.remaining_amount)),
				billStatus: mapBillStatus(item.bill_status),
				createdByName: item.created_by_name,
				verifiedByName: item.verified_by_name,
				verifiedAt: item.verified_at
			}));
			queueTotal = res.total ?? queueItems.length;

			if (
				queueStatusFilter === 'pending' &&
				queueMethodFilter === 'all' &&
				!queueSearchQuery.trim()
			) {
				pendingCount = queueTotal;
			}
		} catch (error) {
			if (reqId === queueRequestId) {
				loadError =
					error instanceof Error ? error.message : 'Gagal mengambil antrean verifikasi pembayaran.';
			}
		} finally {
			if (reqId === queueRequestId) {
				queueLoading = false;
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

			const summaryEndpoint =
				selectedPeriod === 'all'
					? '/api/payments/summary?period=all'
					: `/api/payments/summary?period=${selectedPeriod}`;

			const [billPage, paymentSummary] = await Promise.all([
				apiGet<{ items: BackendBill[]; total: number }>(`/api/bills?${params}`),
				apiGet<BackendPaymentSummary>(summaryEndpoint)
			]);
			if (reqId !== listRequestId) return;

			bills = billPage.items.map((bill) => {
				const pendingAmount = asNumber(bill.pending_amount);
				return {
					id: bill.bill_id,
					nis: bill.nisn,
					studentName: bill.student_name,
					studentClass: bill.class_name,
					billType: bill.bill_type,
					period: bill.period || (selectedPeriod === 'all' ? '' : selectedPeriod),
					amount: asNumber(bill.amount),
					paidAmount: asNumber(bill.paid_amount),
					pendingAmount,
					hasPendingPayment: Boolean(bill.has_pending_payment) || pendingAmount > 0,
					lastPaymentDate: bill.last_payment_date
						? formatFullDate(bill.last_payment_date)
						: undefined,
					dueDate: bill.due_date ? formatFullDate(bill.due_date) : '',
					status: mapBillStatus(bill.status)
				};
			});
			knownClasses = [
				...new Set([...knownClasses, ...bills.map((b) => b.studentClass).filter(Boolean)])
			].sort();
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
		void Promise.all([loadPayments(1), loadVerificationQueue(1)]);
		return () => {
			if (searchTimeout) clearTimeout(searchTimeout);
			if (queueSearchTimeout) clearTimeout(queueSearchTimeout);
		};
	});

	let selectedBill = $derived(bills.find((b) => b.id === selectedBillId) ?? null);

	function showToast(msg: string) {
		toastMessage = msg;
		setTimeout(() => {
			if (toastMessage === msg) toastMessage = null;
		}, 4000);
	}

	function handleSearchInput() {
		if (searchTimeout) clearTimeout(searchTimeout);
		searchTimeout = setTimeout(() => {
			void loadPayments(1);
		}, 300);
	}

	function handleQueueSearchInput(value: string) {
		queueSearchQuery = value;
		if (queueSearchTimeout) clearTimeout(queueSearchTimeout);
		queueSearchTimeout = setTimeout(() => {
			void loadVerificationQueue(1);
		}, 300);
	}

	function handleQueueStatusChange(value: 'pending' | 'verified' | 'rejected' | 'all') {
		queueStatusFilter = value;
		void loadVerificationQueue(1);
	}

	function handleQueueMethodChange(value: 'all' | 'qris' | 'bank_transfer' | 'cash') {
		queueMethodFilter = value;
		void loadVerificationQueue(1);
	}

	function switchTab(tab: 'bills' | 'verification') {
		activeTab = tab;
		if (tab === 'verification') {
			void loadVerificationQueue(1);
		}
	}

	function handleSelectBill(bill: StudentBill) {
		selectedBillId = bill.id;
		void loadBillDetail(bill.id);
	}

	function handleFocusPayment() {
		activeTab = 'bills';
		const firstUnpaid = bills.find((b) => b.status !== 'paid') ?? bills[0];
		if (firstUnpaid) {
			handleSelectBill(firstUnpaid);
			setTimeout(() => {
				const inputEl = document.getElementById('payment-amount');
				inputEl?.focus();
			}, 0);
		}
	}

	async function handleOpenReceipt(bill: StudentBill) {
		try {
			const receipt = await apiGet<BackendReceipt>(`/api/bills/${bill.id}/receipt`);
			activeReceipt = {
				receiptNumber:
					receipt.receipt_code || `KWT-${receipt.nisn}-${String(receipt.bill_id).padStart(3, '0')}`,
				studentName: receipt.student_name,
				nis: receipt.nisn,
				studentClass: receipt.class_name,
				billType: receipt.bill_type,
				paymentDate: formatFullDate(receipt.payment_date),
				paymentMethod: receipt.payment_method,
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
		await Promise.all([loadPayments(currentPage), loadPendingCount()]);
		activeReceipt = {
			receiptNumber: result.receipt_code,
			studentName: target.studentName,
			nis: target.nis,
			studentClass: target.studentClass,
			billType: target.billType,
			paymentDate: formatFullDate(paymentDate),
			paymentMethod: 'cash',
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

	function openQueueProof(item: PaymentQueueItem) {
		proofModalTarget = {
			paymentId: item.paymentId,
			proofUrl: item.proofUrl,
			title: `Bukti Pembayaran #${item.paymentId}`,
			subtitle: `${item.studentName} (${item.nisn} • ${item.className}) — ${item.billType} (${item.period})`,
			amount: item.amount,
			paymentMethod: item.paymentMethod,
			status: item.status,
			note: item.note,
			queueItem: item
		};
	}

	function openHistoryProof(entry: BillPaymentHistoryItem) {
		if (!selectedBill) return;
		proofModalTarget = {
			paymentId: entry.paymentId,
			proofUrl: entry.proofUrl ?? null,
			title: `Bukti Pembayaran #${entry.paymentId}`,
			subtitle: `${selectedBill.studentName} (${selectedBill.nis}) — ${selectedBill.billType}`,
			amount: entry.amount,
			paymentMethod: entry.paymentMethod,
			status: entry.status,
			note: entry.note
		};
	}

	async function handleDecisionConfirm(
		paymentId: number,
		decision: 'verified' | 'rejected',
		note: string
	) {
		const res = await apiSend<BackendDecisionResponse>(
			'POST',
			`/api/payments/${paymentId}/decision`,
			{
				decision,
				...(note ? { note } : {})
			}
		);

		proofModalTarget = null;
		await Promise.all([
			loadVerificationQueue(queuePage),
			loadPendingCount(),
			loadPayments(currentPage)
		]);

		if (decision === 'verified') {
			showToast(
				res.receipt_code
					? `Pembayaran #${paymentId} disetujui. Kuitansi ${res.receipt_code} otomatis diterbitkan.`
					: `Pembayaran #${paymentId} berhasil disetujui.`
			);
		} else {
			showToast(
				`Pembayaran #${paymentId} ditolak. Sisa tagihan dikembalikan agar siswa dapat mengajukan ulang.`
			);
		}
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
				onclick={() => void Promise.all([loadPayments(currentPage), loadVerificationQueue(queuePage)])}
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

	<!-- Summary KPI Cards -->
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
			<p class="text-xs font-medium text-slate-500">Siswa Lunas</p>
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

	<!-- Tab Navigation & Payment Channel Config -->
	<section
		class="flex flex-col gap-3 rounded-2xl border border-slate-200/90 bg-white p-3.5 shadow-xs sm:flex-row sm:items-center sm:justify-between"
	>
		<div class="flex flex-wrap items-center gap-2">
			<button
				type="button"
				onclick={() => switchTab('bills')}
				class="inline-flex items-center gap-2 rounded-xl px-4 py-2 text-xs font-bold transition-colors {activeTab ===
				'bills'
					? 'bg-[#1456d6] text-white shadow-xs'
					: 'text-slate-600 hover:bg-slate-100 hover:text-slate-900'}"
			>
				<span>Daftar Tagihan Siswa</span>
			</button>

			<button
				type="button"
				onclick={() => switchTab('verification')}
				class="inline-flex items-center gap-2 rounded-xl px-4 py-2 text-xs font-bold transition-colors {activeTab ===
				'verification'
					? 'bg-[#1456d6] text-white shadow-xs'
					: 'text-slate-600 hover:bg-slate-100 hover:text-slate-900'}"
			>
				<span>Antrean Verifikasi Pembayaran</span>
				{#if pendingCount > 0}
					<span
						class="inline-flex min-w-5 items-center justify-center rounded-full px-1.5 py-0.5 text-[10.5px] font-extrabold tabular-nums {activeTab ===
						'verification'
							? 'bg-amber-300 text-amber-950'
							: 'bg-amber-100 text-amber-800'}"
					>
						{pendingCount}
					</span>
				{/if}
			</button>
		</div>

		<button
			type="button"
			onclick={() => (methodsConfigOpen = true)}
			class="inline-flex items-center justify-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3.5 py-2 text-xs font-semibold text-slate-700 transition-colors hover:border-blue-200 hover:bg-blue-50/60 hover:text-[#1456d6]"
		>
			<Settings2 class="h-3.5 w-3.5" />
			<span>Atur QRIS &amp; Rekening</span>
		</button>
	</section>

	{#if activeTab === 'bills' && pendingCount > 0}
		<div
			class="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-amber-200 bg-amber-50/90 px-4 py-3 text-xs text-amber-900"
		>
			<div class="flex items-center gap-2.5">
				<Clock class="h-4 w-4 shrink-0 text-amber-700" />
				<span>
					Ada <strong class="tabular-nums">{pendingCount}</strong> bukti pembayaran siswa (QRIS /
					Rekening Sekolah) menunggu persetujuan admin.
				</span>
			</div>
			<button
				type="button"
				onclick={() => switchTab('verification')}
				class="rounded-lg bg-amber-600 px-3 py-1.5 font-semibold text-white transition-colors hover:bg-amber-700"
			>
				Periksa Sekarang
			</button>
		</div>
	{/if}

	{#if activeTab === 'verification'}
		<PendingVerificationList
			items={queueItems}
			totalCount={queueTotal}
			currentPage={queuePage}
			pageSize={queuePageSize}
			isLoading={queueLoading}
			statusFilter={queueStatusFilter}
			methodFilter={queueMethodFilter}
			searchQuery={queueSearchQuery}
			onStatusFilterChange={handleQueueStatusChange}
			onMethodFilterChange={handleQueueMethodChange}
			onSearchInput={handleQueueSearchInput}
			onPageChange={(p: number) => void loadVerificationQueue(p)}
			onPreviewProof={openQueueProof}
			onApprove={(item: PaymentQueueItem) => (decisionTarget = { item, decision: 'verified' })}
			onReject={(item: PaymentQueueItem) => (decisionTarget = { item, decision: 'rejected' })}
		/>
	{:else}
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
						onPreviewProof={openHistoryProof}
						onOpenVerificationQueue={() => switchTab('verification')}
					/>
				</div>
			</section>
		{/if}
	{/if}
</div>

<MassBillModal
	open={massBillModalOpen}
	availableClasses={knownClasses}
	onClose={() => (massBillModalOpen = false)}
	onCreateMassBill={handleCreateMassBill}
/>

<PaymentMethodsConfigModal
	open={methodsConfigOpen}
	onClose={() => (methodsConfigOpen = false)}
	onSaved={(msg: string) => showToast(msg)}
/>

<PaymentDecisionModal
	item={decisionTarget?.item ?? null}
	decision={decisionTarget?.decision ?? 'verified'}
	onClose={() => (decisionTarget = null)}
	onConfirm={handleDecisionConfirm}
	onPreviewProof={(item: PaymentQueueItem) => openQueueProof(item)}
/>

<PaymentProofModal
	open={Boolean(proofModalTarget)}
	paymentId={proofModalTarget?.paymentId ?? null}
	proofUrl={proofModalTarget?.proofUrl ?? null}
	title={proofModalTarget?.title}
	subtitle={proofModalTarget?.subtitle}
	amount={proofModalTarget?.amount}
	paymentMethod={proofModalTarget?.paymentMethod}
	status={proofModalTarget?.status}
	note={proofModalTarget?.note}
	onClose={() => (proofModalTarget = null)}
>
	{#snippet footerActions()}
		{#if proofModalTarget?.queueItem && proofModalTarget.queueItem.status === 'pending'}
			{@const targetItem = proofModalTarget.queueItem}
			<button
				type="button"
				onclick={() => {
					proofModalTarget = null;
					decisionTarget = { item: targetItem, decision: 'rejected' };
				}}
				class="inline-flex items-center gap-1 rounded-xl border border-rose-200 bg-rose-50 px-3.5 py-2 text-xs font-semibold text-rose-700 transition-colors hover:bg-rose-100"
			>
				<XCircle class="h-3.5 w-3.5" />
				<span>Tolak</span>
			</button>
			<button
				type="button"
				onclick={() => {
					proofModalTarget = null;
					decisionTarget = { item: targetItem, decision: 'verified' };
				}}
				class="inline-flex items-center gap-1 rounded-xl bg-emerald-600 px-3.5 py-2 text-xs font-semibold text-white transition-colors hover:bg-emerald-700"
			>
				<CheckCircle2 class="h-3.5 w-3.5" />
				<span>Setujui</span>
			</button>
		{/if}
	{/snippet}
</PaymentProofModal>

<ReceiptPreview receipt={activeReceipt} onClose={() => (activeReceipt = null)} />
