<script lang="ts">
	import { TrendingUp, TrendingDown, Plus } from 'lucide-svelte';
	import { formatCurrency, formatSignedCurrency } from '#lib/utils/format-currency.ts';
	import { formatShortDate } from '#lib/utils/format-date.ts';
	import { canRecordCashTransaction } from '#lib/utils/permissions.ts';
	import TransactionTable from '#lib/features/cash/TransactionTable.svelte';
	import TransactionFormModal from '#lib/features/cash/TransactionFormModal.svelte';
	import ProofPreviewModal from '#lib/features/cash/ProofPreviewModal.svelte';
	import {
		CASH_CATEGORIES,
		CASH_SUMMARY_MOCK,
		CASH_TRANSACTIONS_MOCK
	} from '#lib/features/cash/cash.mock.ts';
	import type {
		CashCategoryName,
		CashTransaction,
		CashTransactionType
	} from '#lib/features/cash/cash.types.ts';
	import type { PageProps } from './$types';

	let { data }: PageProps = $props();

	let transactions = $state<CashTransaction[]>(structuredClone(CASH_TRANSACTIONS_MOCK));
	let summary = $state({ ...CASH_SUMMARY_MOCK });

	let filterDate = $state('2026-05-01');
	let filterCategory = $state<'all' | CashCategoryName>('all');
	let filterType = $state<'all' | CashTransactionType>('all');

	// Applied filters when clicking "Cari"
	let appliedDate = $state('2026-05-01');
	let appliedCategory = $state<'all' | CashCategoryName>('all');
	let appliedType = $state<'all' | CashTransactionType>('all');

	let txModalOpen = $state(false);
	let activeProofTx = $state<CashTransaction | null>(null);
	let toastMessage = $state<string | null>(null);

	let filteredTransactions = $derived.by(() => {
		return transactions.filter((tx) => {
			const matchesDate = !appliedDate || tx.date >= appliedDate;
			const matchesCategory = appliedCategory === 'all' || tx.category === appliedCategory;
			const matchesType = appliedType === 'all' || tx.type === appliedType;
			return matchesDate && matchesCategory && matchesType;
		});
	});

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
	}

	function handleAddTransaction(payload: {
		type: CashTransactionType;
		category: CashCategoryName;
		description: string;
		amount: number;
		date: string;
		proofFileName: string;
	}) {
		const newBalance =
			payload.type === 'income'
				? summary.endingBalance + payload.amount
				: summary.endingBalance - payload.amount;

		const nextId = Math.max(0, ...transactions.map((t) => t.id)) + 1;
		const dateParts = payload.date.split('-');
		const codeSuffix = `${dateParts[1] ?? '05'}${dateParts[2] ?? '12'}`;

		const newTx: CashTransaction = {
			id: nextId,
			code: `TRX-${codeSuffix}-${String(nextId).padStart(2, '0')}`,
			date: payload.date,
			dateLabel: formatShortDate(payload.date),
			description: payload.description,
			category: payload.category,
			type: payload.type,
			proofFileName: payload.proofFileName,
			amount: payload.amount,
			balanceAfter: newBalance
		};

		transactions = [newTx, ...transactions];
		summary = {
			...summary,
			endingBalance: newBalance,
			monthlyIncome:
				payload.type === 'income' ? summary.monthlyIncome + payload.amount : summary.monthlyIncome,
			monthlyExpense:
				payload.type === 'expense'
					? summary.monthlyExpense + payload.amount
					: summary.monthlyExpense,
			totalMonthlyMutations: summary.totalMonthlyMutations + 1
		};

		showToast(
			`Transaksi ${newTx.code} (${formatSignedCurrency(payload.amount, payload.type)}) berhasil dicatat.`
		);
	}
</script>

<svelte:head>
	<title>Buku Kas Sekolah — EduFinance SMKN 4 Bojonegoro</title>
</svelte:head>

<div class="space-y-5">
	{#if toastMessage}
		<div
			class="rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-xs font-semibold text-emerald-800 shadow-2xs"
		>
			{toastMessage}
		</div>
	{/if}

	<!-- Row 1: 3 Summary Cards -->
	<section class="grid grid-cols-1 gap-5 lg:grid-cols-3">
		<!-- Saldo Akhir Kas Sekolah -->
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

		<!-- Total Pemasukan Kas (Mei) -->
		<div
			class="flex flex-col justify-between rounded-2xl border border-slate-200/90 bg-white p-6 shadow-xs"
		>
			<div class="flex items-center justify-between gap-2">
				<p class="text-[13px] font-medium text-slate-600">Total Pemasukan Kas (Mei)</p>
				<TrendingUp class="h-4.5 w-4.5 text-emerald-600" />
			</div>
			<p class="mt-3 text-2xl font-extrabold tracking-tight text-emerald-700 tabular-nums sm:text-[26px]">
				{formatSignedCurrency(summary.monthlyIncome, 'income')}
			</p>
			<p class="mt-3 text-xs leading-relaxed text-slate-500">
				Meliputi SPP, Dana BOS, dan Pemasukan Lain
			</p>
		</div>

		<!-- Total Pengeluaran Kas (Mei) -->
		<div
			class="flex flex-col justify-between rounded-2xl border border-slate-200/90 bg-white p-6 shadow-xs"
		>
			<div class="flex items-center justify-between gap-2">
				<p class="text-[13px] font-medium text-slate-600">Total Pengeluaran Kas (Mei)</p>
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

	<!-- Row 2: Filter Bar -->
	<section class="rounded-2xl border border-slate-200/90 bg-white p-5 shadow-xs">
		<form
			onsubmit={handleApplyFilter}
			class="flex flex-col gap-3.5 lg:flex-row lg:items-end lg:justify-between"
		>
			<div class="flex flex-wrap items-end gap-3.5">
				<div>
					<label for="cash-filter-date" class="block text-xs font-bold text-slate-800">
						Rentang Tanggal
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
						{#each CASH_CATEGORIES as cat (cat)}
							<option value={cat}>{cat}</option>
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

			{#if canRecordCashTransaction(data.user.role)}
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

	<!-- Row 3: Transactions Table -->
	<TransactionTable
		transactions={filteredTransactions}
		totalMonthlyMutations={summary.totalMonthlyMutations}
		onViewProof={(tx) => (activeProofTx = tx)}
	/>
</div>

<TransactionFormModal
	open={txModalOpen}
	availableBalance={summary.endingBalance}
	onClose={() => (txModalOpen = false)}
	onSubmitTransaction={handleAddTransaction}
/>

<ProofPreviewModal transaction={activeProofTx} onClose={() => (activeProofTx = null)} />
