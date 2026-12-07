<script lang="ts">
	import { onMount } from 'svelte';
	import { SvelteURLSearchParams } from 'svelte/reactivity';
	import { apiGet, apiSend } from '$shared/lib/api-client';
	import { TrendingUp, TrendingDown, Plus } from 'lucide-svelte';
	import { formatCurrency, formatSignedCurrency } from '$shared/utils/format-currency';
	import { formatShortDate } from '$shared/utils/format-date';
	import { canRecordCashTransaction } from '$shared/utils/permissions';
	import {
		getCurrentDateInput,
		getCurrentMonthStartInput,
		getCurrentPeriod
	} from '$shared/utils/period-options';
	import type { UserRole } from '$shared/types/role.type';
	import type {
		CashCategoryOption,
		CashProofDetail,
		CashTransaction,
		CashTransactionType
	} from '$shared/types/transaction.type';
	import CashTable from './CashTable.svelte';
	import TransactionFormModal from './TransactionFormModal.svelte';
	import ProofPreviewModal from './ProofPreviewModal.svelte';

	interface Props {
		role: UserRole;
	}

	let { role }: Props = $props();

	let transactions = $state<CashTransaction[]>([]);
	let summary = $state({
		endingBalance: 0,
		monthlyIncome: 0,
		monthlyExpense: 0,
		totalMonthlyMutations: 0
	});
	let categories = $state<CashCategoryOption[]>([]);
	let isLoading = $state(true);
	let loadError = $state<string | null>(null);

	let filterDate = $state('');
	let filterCategory = $state<string>('all');
	let filterType = $state<'all' | CashTransactionType>('all');

	let appliedDate = $state('');
	let appliedCategory = $state<string>('all');
	let appliedType = $state<'all' | CashTransactionType>('all');

	let txModalOpen = $state(false);
	let activeProofTx = $state<CashTransaction | null>(null);
	let activeProofDetail = $state<CashProofDetail | null>(null);
	let proofLoading = $state(false);
	let proofError = $state<string | null>(null);
	let toastMessage = $state<string | null>(null);
	let cashRequestId = 0;
	let proofRequestId = 0;

	let periodLabel = $derived(
		new Intl.DateTimeFormat('id-ID', { month: 'long', timeZone: 'UTC' }).format(
			new Date(`${(appliedDate || getCurrentMonthStartInput()).slice(0, 7)}-01T00:00:00Z`)
		)
	);

	interface BackendTransaction {
		transaction_id: number;
		code: string;
		date: string;
		description: string;
		category_name: string;
		has_proof: boolean;
		direction: 'in' | 'out';
		amount: number | string;
		running_balance: number | string;
	}

	interface BackendProof {
		transaction_id: number;
		code: string;
		proof_url: string | null;
		description: string;
		date: string;
	}

	const asNumber = (value: number | string) => Number(value) || 0;

	function getSummaryRange(dateFrom: string) {
		const period = dateFrom ? dateFrom.slice(0, 7) : getCurrentPeriod();
		const [year, month] = period.split('-').map(Number);
		const lastDay = new Date(Date.UTC(year, month, 0)).getUTCDate();
		return {
			start_date: `${period}-01`,
			end_date: `${period}-${String(lastDay).padStart(2, '0')}`
		};
	}

	async function loadCash(
		dateFrom = appliedDate,
		categoryFilter = appliedCategory,
		typeFilter = appliedType
	) {
		const reqId = ++cashRequestId;
		isLoading = true;
		loadError = null;
		try {
			const categoryResult = await apiGet<
				Array<{ category_id: number; category_name: string; kind?: string | null }>
			>('/api/categories');
			if (reqId !== cashRequestId) return;

			const mappedCategories: CashCategoryOption[] = categoryResult.map((item) => ({
				id: item.category_id,
				name: item.category_name,
				kind: item.kind ?? null
			}));
			categories = mappedCategories;

			const summaryRange = getSummaryRange(dateFrom);
			const today = getCurrentDateInput();
			const txParams = new SvelteURLSearchParams({ page: '1', per_page: '100' });
			if (dateFrom) {
				txParams.set('start_date', dateFrom);
				txParams.set('end_date', dateFrom > today ? dateFrom : today);
			}
			if (categoryFilter !== 'all') {
				const selectedCat = mappedCategories.find((c) => c.name === categoryFilter);
				if (selectedCat) txParams.set('category_id', String(selectedCat.id));
			}
			if (typeFilter !== 'all') {
				txParams.set('direction', typeFilter === 'income' ? 'in' : 'out');
			}

			const [cashSummary, firstPage] = await Promise.all([
				apiGet<{
					ending_balance: number | string;
					total_income: number | string;
					total_expense: number | string;
				}>(`/api/cash/summary?${new SvelteURLSearchParams(summaryRange)}`),
				apiGet<{ items: BackendTransaction[]; total: number; page: number; per_page: number }>(
					`/api/cash/transactions?${txParams}`
				)
			]);
			if (reqId !== cashRequestId) return;

			const items = [...firstPage.items];
			for (let page = 2; items.length < firstPage.total; page += 1) {
				txParams.set('page', String(page));
				const next = await apiGet<{ items: BackendTransaction[]; total: number }>(
					`/api/cash/transactions?${txParams}`
				);
				if (reqId !== cashRequestId) return;
				if (!next.items.length) break;
				items.push(...next.items);
			}

			transactions = items.map((item) => ({
				id: item.transaction_id,
				code: item.code,
				date: item.date.slice(0, 10),
				dateLabel: formatShortDate(item.date.slice(0, 10)),
				description: item.description,
				category: item.category_name,
				type: item.direction === 'in' ? 'income' : 'expense',
				proofFileName: item.has_proof ? 'Bukti transaksi tersedia' : 'Tidak ada lampiran',
				amount: asNumber(item.amount),
				balanceAfter: asNumber(item.running_balance)
			}));
			summary = {
				endingBalance: asNumber(cashSummary.ending_balance),
				monthlyIncome: asNumber(cashSummary.total_income),
				monthlyExpense: asNumber(cashSummary.total_expense),
				totalMonthlyMutations: firstPage.total
			};
		} catch (error) {
			if (reqId === cashRequestId) {
				loadError = error instanceof Error ? error.message : 'Gagal mengambil data kas.';
			}
		} finally {
			if (reqId === cashRequestId) {
				isLoading = false;
			}
		}
	}

	onMount(() => void loadCash());

	function showToast(msg: string) {
		toastMessage = msg;
		setTimeout(() => {
			if (toastMessage === msg) toastMessage = null;
		}, 3500);
	}

	function handleApplyFilter(e: SubmitEvent) {
		e.preventDefault();
		appliedDate = filterDate;
		appliedCategory = filterCategory;
		appliedType = filterType;
		void loadCash(filterDate, filterCategory, filterType);
	}

	async function handleViewProof(tx: CashTransaction) {
		const reqId = ++proofRequestId;
		activeProofTx = tx;
		activeProofDetail = null;
		proofLoading = true;
		proofError = null;
		try {
			const proof = await apiGet<BackendProof>(`/api/cash/transactions/${tx.id}/proof`);
			if (reqId !== proofRequestId) return;
			activeProofDetail = {
				transactionId: proof.transaction_id,
				code: proof.code,
				proofUrl: proof.proof_url,
				description: proof.description,
				date: proof.date
			};
		} catch (error) {
			if (reqId === proofRequestId) {
				proofError = error instanceof Error ? error.message : 'Gagal mengambil bukti transaksi.';
			}
		} finally {
			if (reqId === proofRequestId) {
				proofLoading = false;
			}
		}
	}

	async function handleAddTransaction(payload: {
		type: CashTransactionType;
		categoryId: number;
		description: string;
		amount: number;
		date: string;
		proofFileName: string;
	}) {
		const result = await apiSend<{ code: string }>('POST', '/api/cash/transactions', {
			category_id: payload.categoryId,
			direction: payload.type === 'income' ? 'in' : 'out',
			amount: payload.amount,
			transaction_date: `${payload.date}T00:00:00`,
			description: payload.description,
			proof_url: payload.proofFileName || null
		});
		await loadCash();
		showToast(
			`Transaksi ${result.code} (${formatSignedCurrency(payload.amount, payload.type)}) berhasil dicatat.`
		);
	}
</script>

<div class="space-y-5">
	{#if isLoading && transactions.length === 0}
		<div class="rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm text-slate-500">
			Memuat data kas…
		</div>
	{:else if loadError}
		<div
			role="alert"
			class="flex items-center justify-between gap-3 rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-800"
		>
			<span>{loadError}</span>
			<button type="button" onclick={() => void loadCash()} class="shrink-0 font-bold underline">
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

	<section class="grid grid-cols-1 gap-5 lg:grid-cols-3">
		<div
			class="relative overflow-hidden rounded-2xl bg-gradient-to-br from-[#0f56d9] via-[#0b4cd1] to-[#083fb3] p-6 text-white shadow-sm shadow-blue-900/15"
		>
			<div
				class="pointer-events-none absolute -top-14 -right-14 h-40 w-40 rounded-full bg-white/[0.06] blur-2xl"
			></div>
			<p class="relative text-[13px] font-medium text-blue-100">Saldo Akhir Kas Sekolah</p>
			<p class="relative mt-2.5 text-3xl font-extrabold tracking-tight tabular-nums sm:text-[32px]">
				{formatCurrency(summary.endingBalance)}
			</p>
			<p class="relative mt-3 text-xs leading-relaxed text-blue-100/90">
				Pengeluaran otomatis ditolak jika melebihi saldo tersedia.
			</p>
		</div>

		<div
			class="flex flex-col justify-between rounded-2xl border border-slate-200/90 bg-white p-6 shadow-xs"
		>
			<div class="flex items-center justify-between gap-2">
				<p class="text-[13px] font-medium text-slate-600">Total Pemasukan Kas ({periodLabel})</p>
				<TrendingUp class="h-4.5 w-4.5 text-emerald-600" />
			</div>
			<p class="mt-3 text-2xl font-extrabold tracking-tight text-emerald-700 tabular-nums sm:text-[26px]">
				{formatSignedCurrency(summary.monthlyIncome, 'income')}
			</p>
			<p class="mt-3 text-xs leading-relaxed text-slate-500">
				Meliputi SPP, Dana BOS, dan Pemasukan Lain
			</p>
		</div>

		<div
			class="flex flex-col justify-between rounded-2xl border border-slate-200/90 bg-white p-6 shadow-xs"
		>
			<div class="flex items-center justify-between gap-2">
				<p class="text-[13px] font-medium text-slate-600">Total Pengeluaran Kas ({periodLabel})</p>
				<TrendingDown class="h-4.5 w-4.5 text-rose-600" />
			</div>
			<p class="mt-3 text-2xl font-extrabold tracking-tight text-rose-600 tabular-nums sm:text-[26px]">
				{formatSignedCurrency(summary.monthlyExpense, 'expense')}
			</p>
			<p class="mt-3 text-xs leading-relaxed text-slate-500">
				Operasional, Sarpras, dan Realisasi Kegiatan
			</p>
		</div>
	</section>

	<section class="rounded-2xl border border-slate-200/90 bg-white p-5 shadow-xs">
		<form
			onsubmit={handleApplyFilter}
			class="flex flex-col gap-3.5 lg:flex-row lg:items-end lg:justify-between"
		>
			<div class="flex flex-wrap items-end gap-3.5">
				<div>
					<label for="cash-filter-date" class="block text-xs font-bold text-slate-800">
						Mulai Tanggal
					</label>
					<input
						id="cash-filter-date"
						type="date"
						bind:value={filterDate}
						class="mt-1.5 block rounded-full border-slate-200 bg-white px-4 py-2 text-[13px] text-slate-800 focus:border-[#1456d6] focus:ring-[#1456d6]"
					/>
				</div>

				<div>
					<label for="cash-filter-category" class="block text-xs font-bold text-slate-800">
						Kategori Transaksi
					</label>
					<select
						id="cash-filter-category"
						bind:value={filterCategory}
						class="mt-1.5 block rounded-full border-slate-200 bg-white py-2 pr-9 pl-4 text-[13px] text-slate-800 focus:border-[#1456d6] focus:ring-[#1456d6]"
					>
						<option value="all">Semua Kategori</option>
						{#each categories as category (category.id)}
							<option value={category.name}>{category.name}</option>
						{/each}
					</select>
				</div>

				<div>
					<label for="cash-filter-type" class="block text-xs font-bold text-slate-800">
						Jenis Mutasi
					</label>
					<select
						id="cash-filter-type"
						bind:value={filterType}
						class="mt-1.5 block rounded-full border-slate-200 bg-white py-2 pr-9 pl-4 text-[13px] text-slate-800 focus:border-[#1456d6] focus:ring-[#1456d6]"
					>
						<option value="all">Semua (Masuk &amp; Keluar)</option>
						<option value="income">Pemasukan</option>
						<option value="expense">Pengeluaran</option>
					</select>
				</div>

				<button
					type="submit"
					class="inline-flex items-center justify-center rounded-full bg-[#1456d6] px-7 py-2 text-[13px] font-semibold text-white shadow-xs transition-colors hover:bg-[#0f46b3]"
				>
					Cari
				</button>
			</div>

			{#if canRecordCashTransaction(role)}
				<button
					type="button"
					onclick={() => (txModalOpen = true)}
					class="inline-flex shrink-0 items-center justify-center gap-1.5 rounded-full border border-slate-200 bg-white px-4 py-2 text-[13px] font-semibold text-[#1456d6] transition-colors hover:border-blue-200 hover:bg-blue-50/60"
				>
					<Plus class="h-4 w-4" />
					<span>Catat Transaksi</span>
				</button>
			{/if}
		</form>
	</section>

	<CashTable
		{transactions}
		totalMonthlyMutations={summary.totalMonthlyMutations}
		{periodLabel}
		onViewProof={(tx: CashTransaction) => void handleViewProof(tx)}
	/>
</div>

<TransactionFormModal
	open={txModalOpen}
	availableBalance={summary.endingBalance}
	{categories}
	onClose={() => (txModalOpen = false)}
	onSubmitTransaction={handleAddTransaction}
/>

<ProofPreviewModal
	transaction={activeProofTx}
	proofDetail={activeProofDetail}
	isLoading={proofLoading}
	error={proofError}
	onClose={() => {
		activeProofTx = null;
		activeProofDetail = null;
		proofError = null;
	}}
/>
