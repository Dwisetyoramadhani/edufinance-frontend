<script lang="ts">
	import { Search, FileText, Download, Receipt, BadgeCheck } from 'lucide-svelte';
	import StatusBadge from '$shared/components/ui/StatusBadge.svelte';
	import { formatCurrency } from '$shared/utils/format-currency';
	import type { AuthUser } from '$shared/types/role.type';
	import {
		STUDENT_PAYMENT_HISTORY_MOCK,
		STUDENT_PROFILE_MOCK,
		type VerifiedPaymentHistory
	} from '../api/getMyBills.mock';

	interface Props {
		user: AuthUser;
	}

	let { user }: Props = $props();

	let searchQuery = $state('');
	let selectedMonth = $state('all');
	let selectedHistoryId = $state<number>(1);
	let toastMessage = $state<string | null>(null);

	const historyList = STUDENT_PAYMENT_HISTORY_MOCK;
	let studentNis = $derived(user.nis ?? STUDENT_PROFILE_MOCK.nis);
	let studentClass = $derived(user.className ?? STUDENT_PROFILE_MOCK.className);

	let totalPaid = $derived(historyList.reduce((sum, h) => sum + h.amount, 0));
	let latestPayment = $derived(historyList[0]);

	let filteredHistory = $derived.by(() => {
		const q = searchQuery.trim().toLowerCase();
		return historyList.filter((item) => {
			const matchesQuery =
				!q ||
				item.receiptCode.toLowerCase().includes(q) ||
				item.shortCode.toLowerCase().includes(q) ||
				item.title.toLowerCase().includes(q);
			const matchesMonth = selectedMonth === 'all' || item.month === selectedMonth;
			return matchesQuery && matchesMonth;
		});
	});

	let selectedItem = $derived(
		historyList.find((item) => item.id === selectedHistoryId) ?? historyList[0]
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

	function handlePrintSingleReceipt(item: VerifiedPaymentHistory) {
		selectedHistoryId = item.id;
		showToast(`Mengunduh Kuitansi ${item.receiptCode} dalam format PDF...`);
		window.print();
	}
</script>

<div class="space-y-5">
	{#if toastMessage}
		<div
			class="rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-xs font-semibold text-emerald-800 shadow-2xs"
		>
			{toastMessage}
		</div>
	{/if}

	<!-- Row 1: 3 Summary KPI Cards -->
	<section class="grid grid-cols-1 gap-5 lg:grid-cols-3">
		<div
			class="relative overflow-hidden rounded-2xl bg-gradient-to-br from-[#0f56d9] via-[#0b4cd1] to-[#083fb3] p-6 text-white shadow-sm shadow-blue-900/15"
		>
			<div
				class="pointer-events-none absolute -top-14 -right-14 h-40 w-40 rounded-full bg-white/[0.06] blur-2xl"
			></div>
			<p class="relative text-[13px] font-medium text-blue-100">Total Sudah Dibayar (Genap)</p>
			<p class="relative mt-2.5 text-3xl font-extrabold tracking-tight tabular-nums sm:text-[32px]">
				{formatCurrency(totalPaid)}
			</p>
			<p class="relative mt-3 text-xs text-blue-100/90">
				Terverifikasi oleh Bendahara Sekolah
			</p>
		</div>

		<div
			class="flex flex-col justify-between rounded-2xl border border-slate-200/90 bg-white p-6 shadow-xs"
		>
			<div class="flex items-center justify-between gap-2">
				<p class="text-[13px] font-medium text-slate-600">Jumlah Kuitansi Tersedia</p>
				<Receipt class="h-4.5 w-4.5 text-[#1456d6]" />
			</div>
			<p class="mt-3 text-2xl font-extrabold tracking-tight text-slate-900 tabular-nums sm:text-[26px]">
				5 Transaksi
			</p>
			<p class="mt-3 text-xs leading-relaxed text-slate-500">
				Semua bukti siap diunduh dalam format PDF
			</p>
		</div>

		<div
			class="flex flex-col justify-between rounded-2xl border border-slate-200/90 bg-white p-6 shadow-xs"
		>
			<div class="flex items-center justify-between gap-2">
				<p class="text-[13px] font-medium text-slate-600">Pembayaran Terakhir</p>
				<BadgeCheck class="h-4.5 w-4.5 text-emerald-600" />
			</div>
			<p class="mt-3 text-2xl font-extrabold tracking-tight text-emerald-700 tabular-nums sm:text-[26px]">
				{formatCurrency(latestPayment.amount)}
			</p>
			<p class="mt-3 text-xs leading-relaxed text-slate-500">
				{latestPayment.paidDate} &bull; Cicilan 1 SPP Mei
			</p>
		</div>
	</section>

	<!-- Row 2: Search, Month Filter & Export Bar -->
	<section class="rounded-2xl border border-slate-200/90 bg-white p-5 shadow-xs">
		<div class="flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between">
			<div class="flex flex-1 flex-wrap items-end gap-3.5">
				<div class="min-w-[240px] flex-1 sm:max-w-sm">
					<label for="history-search" class="block text-xs font-bold text-slate-800">
						Cari Kode / Nama Tagihan
					</label>
					<div class="relative mt-1.5">
						<Search
							class="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-slate-400"
						/>
						<input
							id="history-search"
							type="search"
							bind:value={searchQuery}
							placeholder="Contoh: PAY-20260502 atau SPP..."
							class="block w-full rounded-full border-slate-200 bg-white py-2 pr-4 pl-10 text-[13px] text-slate-900 placeholder:text-slate-400 focus:border-[#1456d6] focus:ring-[#1456d6]"
						/>
					</div>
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
						<option value="Mei 2026">Mei 2026</option>
						<option value="April 2026">April 2026</option>
						<option value="Maret 2026">Maret 2026</option>
					</select>
				</div>
			</div>

			<button
				type="button"
				onclick={handlePrintSummary}
				class="inline-flex shrink-0 items-center justify-center gap-2 rounded-xl bg-[#1456d6] px-5 py-2.5 text-[13px] font-semibold text-white shadow-xs transition-colors hover:bg-[#0f46b3]"
			>
				<FileText class="h-4 w-4 shrink-0" />
				<span>Unduh Rekap Riwayat PDF</span>
			</button>
		</div>
	</section>

	<!-- Row 3: 2-Column Split (Table Left + Official Receipt Right) -->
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
								Kode Kuitansi
							</th>
							<th class="px-3.5 py-3.5 text-[11.5px] font-semibold text-slate-600">Tanggal</th>
							<th class="px-3.5 py-3.5 text-[11.5px] font-semibold text-slate-600">Pembayaran</th>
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
								{@const isSelected = item.id === selectedItem.id}
								<tr
									onclick={() => (selectedHistoryId = item.id)}
									class="cursor-pointer transition-colors {isSelected
										? 'bg-blue-50/55'
										: 'hover:bg-slate-50/80'}"
								>
									<td class="px-5 py-4 text-xs font-semibold whitespace-nowrap text-[#1d63eb] tabular-nums">
										{item.shortCode}
									</td>
									<td class="px-3.5 py-4 text-xs font-medium whitespace-nowrap text-slate-500">
										{item.shortDate}
									</td>
									<td class="px-3.5 py-4">
										<div class="font-bold text-slate-900">{item.title}</div>
										<div class="mt-0.5 text-[11.5px] text-slate-500">
											Status Tagihan: {item.status === 'paid' ? 'Lunas' : 'Cicilan'}
										</div>
									</td>
									<td
										class="px-3.5 py-4 text-right font-bold whitespace-nowrap text-emerald-700 tabular-nums"
									>
										{formatCurrency(item.amount)}
									</td>
									<td
										class="px-5 py-4 text-right whitespace-nowrap"
										onclick={(e) => e.stopPropagation()}
									>
										{#if isSelected}
											<span
												class="inline-flex items-center justify-center rounded-lg bg-[#1456d6] px-3 py-1.5 text-xs font-semibold text-white"
											>
												Dipilih
											</span>
										{:else}
											<button
												type="button"
												onclick={() => handlePrintSingleReceipt(item)}
												aria-label="Unduh kuitansi {item.shortCode}"
												class="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-blue-200 bg-white text-[#1456d6] transition-colors hover:bg-blue-50/70"
											>
												<Download class="h-4 w-4" />
											</button>
										{/if}
									</td>
								</tr>
							{/each}
						{/if}
					</tbody>
				</table>
			</div>
		</div>

		<!-- Right: Official Receipt Card -->
		<div class="rounded-2xl border border-slate-200/90 bg-white p-6 shadow-xs lg:col-span-5">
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
				<p class="mt-0.5 text-xs text-slate-500 tabular-nums">No. {selectedItem.receiptCode}</p>
			</div>

			<div class="mt-4 rounded-xl border border-slate-200/70 bg-slate-50/80 p-4 text-xs">
				<dl class="space-y-2.5">
					<div class="flex items-center justify-between gap-2">
						<dt class="text-slate-500">Nama Siswa</dt>
						<dd class="font-bold text-slate-900">{user.fullName}</dd>
					</div>
					<div class="flex items-center justify-between gap-2">
						<dt class="text-slate-500">NIS / Kelas</dt>
						<dd class="font-semibold text-slate-800">
							{studentNis} &bull; {studentClass}
						</dd>
					</div>
					<div class="flex items-center justify-between gap-2">
						<dt class="text-slate-500">Tanggal Bayar</dt>
						<dd class="font-semibold text-slate-800">{selectedItem.paidDate}</dd>
					</div>
					<div class="flex items-center justify-between gap-2">
						<dt class="text-slate-500">Untuk Pembayaran</dt>
						<dd class="text-right font-bold text-slate-900">{selectedItem.title}</dd>
					</div>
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
					<p class="text-slate-500">Diterima oleh Bendahara,</p>
					<p class="mt-0.5 font-bold text-slate-900">{selectedItem.cashierFullName}</p>
				</div>

				<p class="font-medium text-slate-500 tabular-nums">
					{#if selectedItem.remainingAmount > 0}
						Sisa: {formatCurrency(selectedItem.remainingAmount)}
					{:else}
						Status: Lunas
					{/if}
				</p>
			</div>

			<button
				type="button"
				onclick={() => handlePrintSingleReceipt(selectedItem)}
				class="mt-5 inline-flex w-full items-center justify-center gap-2 rounded-xl bg-[#1456d6] px-4 py-3 text-[13px] font-semibold text-white shadow-xs transition-colors hover:bg-[#0f46b3]"
			>
				<Download class="h-4 w-4 shrink-0" />
				<span>Unduh Kuitansi PDF</span>
			</button>
		</div>
	</section>
</div>
