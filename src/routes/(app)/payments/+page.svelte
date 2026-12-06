<script lang="ts">
	import { Search, CreditCard } from 'lucide-svelte';
	import { formatCurrency } from '#lib/utils/format-currency.ts';
	import { formatFullDate } from '#lib/utils/format-date.ts';
	import BillTable from '#lib/features/payments/BillTable.svelte';
	import PaymentDetailPanel from '#lib/features/payments/PaymentDetailPanel.svelte';
	import MassBillModal from '#lib/features/payments/MassBillModal.svelte';
	import ReceiptPreview from '#lib/features/payments/ReceiptPreview.svelte';
	import {
		PAYMENT_PERIOD_OPTIONS,
		PAYMENT_SUMMARY_MOCK,
		STUDENT_BILLS_MOCK
	} from '#lib/features/payments/payment.mock.ts';
	import type { ReceiptData, StudentBill } from '#lib/features/payments/payment.types.ts';
	import type { PageProps } from './$types';

	let { data }: PageProps = $props();

	let bills = $state<StudentBill[]>(structuredClone(STUDENT_BILLS_MOCK));
	let summary = $state({ ...PAYMENT_SUMMARY_MOCK });

	let searchQuery = $state('');
	let selectedPeriod = $state<string>('Mei 2026');
	let selectedStatus = $state<'all' | 'paid' | 'installment' | 'overdue'>('all');
	let currentPage = $state(1);
	const pageSize = 5;

	let selectedBillId = $state<number | null>(2);
	let massBillModalOpen = $state(false);
	let activeReceipt = $state<ReceiptData | null>(null);
	let toastMessage = $state<string | null>(null);

	let filteredBills = $derived.by(() => {
		const q = searchQuery.trim().toLowerCase();
		return bills.filter((b) => {
			const matchesQuery =
				!q ||
				b.nis.toLowerCase().includes(q) ||
				b.studentName.toLowerCase().includes(q) ||
				b.studentClass.toLowerCase().includes(q);
			const matchesPeriod = selectedPeriod === 'Semua Periode' || b.period === selectedPeriod;
			const matchesStatus = selectedStatus === 'all' || b.status === selectedStatus;
			return matchesQuery && matchesPeriod && matchesStatus;
		});
	});

	let paginatedBills = $derived.by(() => {
		const start = (currentPage - 1) * pageSize;
		return filteredBills.slice(start, start + pageSize);
	});

	let selectedBill = $derived(bills.find((b) => b.id === selectedBillId) ?? null);

	function showToast(msg: string) {
		toastMessage = msg;
		setTimeout(() => {
			if (toastMessage === msg) toastMessage = null;
		}, 3500);
	}

	function handleSelectBill(bill: StudentBill) {
		selectedBillId = bill.id;
	}

	function handleFocusPayment() {
		const firstUnpaid = filteredBills.find((b) => b.status !== 'paid') ?? filteredBills[0];
		if (firstUnpaid) {
			selectedBillId = firstUnpaid.id;
			const inputEl = document.getElementById('payment-amount');
			inputEl?.focus();
		}
	}

	function handleOpenReceipt(bill: StudentBill) {
		activeReceipt = {
			receiptNumber: `KWT-${bill.nis}-${String(bill.id).padStart(3, '0')}`,
			studentName: bill.studentName,
			nis: bill.nis,
			studentClass: bill.studentClass,
			billType: bill.billType,
			paymentDate: bill.lastPaymentDate ?? '12 Mei 2026',
			paidAmount: bill.paidAmount,
			remainingAmount: Math.max(0, bill.amount - bill.paidAmount),
			status: bill.status,
			cashierName: data.user.fullName
		};
	}

	function handleSubmitPayment(billId: number, amount: number, paymentDate: string) {
		const targetIndex = bills.findIndex((b) => b.id === billId);
		if (targetIndex === -1) return;

		const target = bills[targetIndex];
		const newPaid = Math.min(target.amount, target.paidAmount + amount);
		const isFullyPaid = newPaid >= target.amount;
		const formattedDate = formatFullDate(paymentDate);

		const updatedBill: StudentBill = {
			...target,
			paidAmount: newPaid,
			lastPaymentDate: formattedDate,
			status: isFullyPaid ? 'paid' : 'installment'
		};

		bills[targetIndex] = updatedBill;

		summary = {
			...summary,
			totalCollected: summary.totalCollected + amount,
			collectedTransactionsCount: summary.collectedTransactionsCount + 1,
			totalArrears: Math.max(0, summary.totalArrears - amount),
			paidStudentsCount: isFullyPaid ? summary.paidStudentsCount + 1 : summary.paidStudentsCount
		};

		activeReceipt = {
			receiptNumber: `KWT-${updatedBill.nis}-${Date.now().toString().slice(-4)}`,
			studentName: updatedBill.studentName,
			nis: updatedBill.nis,
			studentClass: updatedBill.studentClass,
			billType: updatedBill.billType,
			paymentDate: formattedDate,
			paidAmount: amount,
			remainingAmount: Math.max(0, updatedBill.amount - updatedBill.paidAmount),
			status: updatedBill.status,
			cashierName: data.user.fullName
		};

		showToast(
			`Pembayaran ${updatedBill.studentName} sebesar ${formatCurrency(amount)} berhasil dicatat.`
		);
	}

	function handleCreateMassBill(payload: {
		billType: string;
		targetClass: string;
		period: string;
		amount: number;
		dueDate: string;
	}) {
		const nextId = Math.max(0, ...bills.map((b) => b.id)) + 1;
		const newBill: StudentBill = {
			id: nextId,
			nis: `241${String(210 + nextId)}`,
			studentName: `Tagihan Baru (${payload.targetClass.split(' ')[0]})`,
			studentClass: payload.targetClass.includes('XII')
				? 'XII RPL 1'
				: payload.targetClass.includes('XI')
					? 'XI TKJ 1'
					: 'X RPL 1',
			billType: payload.billType,
			period: payload.period,
			amount: payload.amount,
			paidAmount: 0,
			dueDate: formatFullDate(payload.dueDate),
			status: 'overdue'
		};

		bills = [newBill, ...bills];
		summary = {
			...summary,
			totalBillsCount: summary.totalBillsCount + 1,
			totalArrears: summary.totalArrears + payload.amount
		};
		selectedBillId = newBill.id;
		showToast(`Tagihan massal "${payload.billType}" berhasil diterbitkan.`);
	}
</script>

<svelte:head>
	<title>Pembayaran &amp; Tagihan Siswa — EduFinance SMKN 4 Bojonegoro</title>
</svelte:head>

<div class="space-y-5">
	{#if toastMessage}
		<div
			class="rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-xs font-semibold text-emerald-800 shadow-2xs"
		>
			{toastMessage}
		</div>
	{/if}

	<!-- Row 1: 4 Summary KPI Cards -->
	<section class="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
		<div class="rounded-2xl border border-slate-200/90 bg-white p-5 shadow-xs">
			<p class="text-xs font-medium text-slate-500">Tagihan Terbayar (Mei)</p>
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

	<!-- Row 2: Search, Filters & Actions Bar -->
	<section class="rounded-2xl border border-slate-200/90 bg-white p-5 shadow-xs">
		<div class="flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between">
			<!-- Filters -->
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
							oninput={() => (currentPage = 1)}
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
						onchange={() => (currentPage = 1)}
						class="mt-1.5 block w-full rounded-xl border-slate-200 bg-white py-2.5 pr-8 pl-3.5 text-sm text-slate-800 focus:border-[#1456d6] focus:ring-[#1456d6]"
					>
						{#each PAYMENT_PERIOD_OPTIONS as periodOpt (periodOpt)}
							<option value={periodOpt}>{periodOpt}</option>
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
						onchange={() => (currentPage = 1)}
						class="mt-1.5 block w-full rounded-xl border-slate-200 bg-white py-2.5 pr-8 pl-3.5 text-sm text-slate-800 focus:border-[#1456d6] focus:ring-[#1456d6]"
					>
						<option value="all">Semua Status</option>
						<option value="paid">Lunas</option>
						<option value="installment">Cicilan</option>
						<option value="overdue">Menunggak</option>
					</select>
				</div>
			</div>

			<!-- Action Buttons -->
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

	<!-- Row 3: Bills Table + Detail Tagihan Terpilih -->
	<section class="grid grid-cols-1 items-start gap-5 lg:grid-cols-12">
		<div class="lg:col-span-8">
			<BillTable
				bills={paginatedBills}
				{selectedBillId}
				totalBillsCount={filteredBills.length === bills.length
					? summary.totalBillsCount
					: filteredBills.length}
				{currentPage}
				{pageSize}
				onSelectBill={handleSelectBill}
				onOpenReceipt={handleOpenReceipt}
				onPageChange={(p) => (currentPage = p)}
			/>
		</div>

		<div class="lg:col-span-4">
			<PaymentDetailPanel
				bill={selectedBill}
				onSubmitPayment={handleSubmitPayment}
				onOpenReceipt={handleOpenReceipt}
			/>
		</div>
	</section>
</div>

<MassBillModal
	open={massBillModalOpen}
	onClose={() => (massBillModalOpen = false)}
	onCreateMassBill={handleCreateMassBill}
/>

<ReceiptPreview receipt={activeReceipt} onClose={() => (activeReceipt = null)} />
