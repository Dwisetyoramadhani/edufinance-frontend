<script lang="ts">
	import {
		CheckCircle2,
		ChevronLeft,
		ChevronRight,
		Eye,
		Search,
		XCircle
	} from 'lucide-svelte';
	import StatusBadge from '$shared/components/ui/StatusBadge.svelte';
	import { formatCurrency } from '$shared/utils/format-currency';
	import { formatFullDate } from '$shared/utils/format-date';
	import { formatPaymentMethod, getPaymentStatusConfig } from '$shared/utils/payment-helpers';
	import type { PaymentQueueItem } from '$shared/types/bill.type';

	interface Props {
		items: PaymentQueueItem[];
		totalCount: number;
		currentPage: number;
		pageSize: number;
		isLoading: boolean;
		statusFilter: 'pending' | 'verified' | 'rejected' | 'all';
		methodFilter: 'all' | 'qris' | 'bank_transfer' | 'cash';
		searchQuery: string;
		onStatusFilterChange: (value: 'pending' | 'verified' | 'rejected' | 'all') => void;
		onMethodFilterChange: (value: 'all' | 'qris' | 'bank_transfer' | 'cash') => void;
		onSearchInput: (value: string) => void;
		onPageChange: (page: number) => void;
		onPreviewProof: (item: PaymentQueueItem) => void;
		onApprove: (item: PaymentQueueItem) => void;
		onReject: (item: PaymentQueueItem) => void;
	}

	let {
		items,
		totalCount,
		currentPage,
		pageSize,
		isLoading,
		statusFilter,
		methodFilter,
		searchQuery,
		onStatusFilterChange,
		onMethodFilterChange,
		onSearchInput,
		onPageChange,
		onPreviewProof,
		onApprove,
		onReject
	}: Props = $props();

	let totalPages = $derived(Math.max(1, Math.ceil(totalCount / pageSize)));
</script>

<div class="space-y-4">
	<!-- Filter Bar -->
	<div class="rounded-2xl border border-slate-200/90 bg-white p-5 shadow-xs">
		<div class="grid grid-cols-1 gap-3.5 sm:grid-cols-12">
			<div class="sm:col-span-6">
				<label for="queue-search" class="block text-xs font-bold text-slate-800">
					Cari Pengajuan (NISN / Nama / Tagihan)
				</label>
				<div class="relative mt-1.5">
					<Search
						class="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-slate-400"
					/>
					<input
						id="queue-search"
						type="search"
						value={searchQuery}
						oninput={(e) => onSearchInput(e.currentTarget.value)}
						placeholder="Cari nama siswa, NISN, kelas, atau kode..."
						class="block w-full rounded-xl border-slate-200 bg-white py-2.5 pr-3.5 pl-10 text-sm text-slate-900 placeholder:text-slate-400 focus:border-[#1456d6] focus:ring-[#1456d6]"
					/>
				</div>
			</div>

			<div class="sm:col-span-3">
				<label for="queue-status" class="block text-xs font-bold text-slate-800">
					Status Verifikasi
				</label>
				<select
					id="queue-status"
					value={statusFilter}
					onchange={(e) =>
						onStatusFilterChange(
							e.currentTarget.value as 'pending' | 'verified' | 'rejected' | 'all'
						)}
					class="mt-1.5 block w-full rounded-xl border-slate-200 bg-white py-2.5 pr-8 pl-3.5 text-sm text-slate-800 focus:border-[#1456d6] focus:ring-[#1456d6]"
				>
					<option value="pending">Menunggu Verifikasi</option>
					<option value="verified">Terverifikasi</option>
					<option value="rejected">Ditolak</option>
					<option value="all">Semua Status</option>
				</select>
			</div>

			<div class="sm:col-span-3">
				<label for="queue-method" class="block text-xs font-bold text-slate-800">
					Metode Pembayaran
				</label>
				<select
					id="queue-method"
					value={methodFilter}
					onchange={(e) =>
						onMethodFilterChange(
							e.currentTarget.value as 'all' | 'qris' | 'bank_transfer' | 'cash'
						)}
					class="mt-1.5 block w-full rounded-xl border-slate-200 bg-white py-2.5 pr-8 pl-3.5 text-sm text-slate-800 focus:border-[#1456d6] focus:ring-[#1456d6]"
				>
					<option value="all">Semua Metode</option>
					<option value="qris">QRIS</option>
					<option value="bank_transfer">Rekening Sekolah</option>
					<option value="cash">Tunai</option>
				</select>
			</div>
		</div>
	</div>

	<!-- Verification Queue Table -->
	<div class="overflow-hidden rounded-2xl border border-slate-200/90 bg-white shadow-xs">
		<div class="overflow-x-auto">
			<table class="min-w-full divide-y divide-slate-200/80 text-left">
				<thead class="bg-slate-50/90">
					<tr>
						<th class="px-5 py-3.5 text-[11.5px] font-semibold text-slate-600">Siswa</th>
						<th class="px-4 py-3.5 text-[11.5px] font-semibold text-slate-600">
							Tagihan &amp; Periode
						</th>
						<th class="px-4 py-3.5 text-[11.5px] font-semibold text-slate-600">
							Metode &amp; Tanggal
						</th>
						<th class="px-4 py-3.5 text-right text-[11.5px] font-semibold text-slate-600">
							Nominal
						</th>
						<th class="px-4 py-3.5 text-[11.5px] font-semibold text-slate-600">
							Status &amp; Catatan
						</th>
						<th class="px-5 py-3.5 text-right text-[11.5px] font-semibold text-slate-600">Aksi</th>
					</tr>
				</thead>
				<tbody class="divide-y divide-slate-100 bg-white text-[13px]">
					{#if isLoading && items.length === 0}
						<tr>
							<td colspan="6" class="px-5 py-10 text-center text-sm text-slate-500">
								Memuat antrean verifikasi pembayaran…
							</td>
						</tr>
					{:else if items.length === 0}
						<tr>
							<td colspan="6" class="px-5 py-10 text-center text-sm text-slate-500">
								{#if statusFilter === 'pending'}
									Tidak ada pembayaran siswa yang menunggu verifikasi saat ini.
								{:else}
									Tidak ada data pembayaran yang sesuai dengan filter.
								{/if}
							</td>
						</tr>
					{:else}
						{#each items as item (item.paymentId)}
							{@const statusCfg = getPaymentStatusConfig(item.status)}
							<tr class="transition-colors hover:bg-slate-50/70">
								<td class="px-5 py-4">
									<div class="font-bold text-slate-900">{item.studentName}</div>
									<div class="mt-0.5 text-[11.5px] text-slate-500 tabular-nums">
										NISN {item.nisn} &bull; {item.className}
									</div>
								</td>

								<td class="px-4 py-4">
									<div class="font-semibold text-slate-800">{item.billType}</div>
									<div class="mt-0.5 text-[11.5px] text-slate-500">
										Periode {item.period}
										{#if item.receiptCode}
											&bull; <span class="font-semibold text-[#1456d6]">{item.receiptCode}</span>
										{/if}
									</div>
								</td>

								<td class="px-4 py-4 whitespace-nowrap">
									<span
										class="inline-flex items-center rounded-md bg-blue-50/80 px-2 py-0.5 text-[11px] font-bold text-[#1456d6]"
									>
										{formatPaymentMethod(item.paymentMethod)}
									</span>
									<div class="mt-1 text-[11.5px] text-slate-500">
										{formatFullDate(item.paymentDate)}
									</div>
								</td>

								<td class="px-4 py-4 text-right whitespace-nowrap">
									<div class="font-extrabold text-slate-900 tabular-nums">
										{formatCurrency(item.amount)}
									</div>
									<div class="mt-0.5 text-[11px] text-slate-500 tabular-nums">
										Tagihan: {formatCurrency(item.billAmount)}
									</div>
								</td>

								<td class="max-w-[230px] px-4 py-4">
									<StatusBadge variant={statusCfg.variant}>{statusCfg.label}</StatusBadge>
									{#if item.note}
										<p class="mt-1 line-clamp-2 text-[11.5px] text-slate-600" title={item.note}>
											{item.note}
										</p>
									{/if}
									{#if item.verifiedByName}
										<p class="mt-0.5 text-[11px] text-slate-400">
											Oleh: {item.verifiedByName}
										</p>
									{/if}
								</td>

								<td class="px-5 py-4 text-right whitespace-nowrap">
									<div class="inline-flex flex-wrap items-center justify-end gap-1.5">
										{#if item.hasProof || item.proofUrl}
											<button
												type="button"
												onclick={() => onPreviewProof(item)}
												class="inline-flex items-center gap-1 rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-xs font-semibold text-slate-700 transition-colors hover:border-blue-200 hover:bg-blue-50/60 hover:text-[#1456d6]"
											>
												<Eye class="h-3.5 w-3.5" />
												<span>Lihat Bukti</span>
											</button>
										{/if}

										{#if item.status === 'pending'}
											<button
												type="button"
												onclick={() => onApprove(item)}
												class="inline-flex items-center gap-1 rounded-lg bg-emerald-600 px-3 py-1.5 text-xs font-semibold text-white shadow-2xs transition-colors hover:bg-emerald-700"
											>
												<CheckCircle2 class="h-3.5 w-3.5" />
												<span>Setujui</span>
											</button>

											<button
												type="button"
												onclick={() => onReject(item)}
												class="inline-flex items-center gap-1 rounded-lg border border-rose-200 bg-rose-50 px-3 py-1.5 text-xs font-semibold text-rose-700 transition-colors hover:bg-rose-100"
											>
												<XCircle class="h-3.5 w-3.5" />
												<span>Tolak</span>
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

		<div
			class="flex flex-wrap items-center justify-between gap-3 border-t border-slate-200/80 bg-slate-50/60 px-5 py-3.5"
		>
			<p class="text-xs text-slate-500">
				Menampilkan <strong class="font-semibold text-slate-700">{items.length}</strong> dari
				<strong class="font-semibold text-slate-700">{totalCount.toLocaleString('id-ID')}</strong>
				pengajuan pembayaran
			</p>

			<div class="flex items-center gap-1.5">
				<button
					type="button"
					disabled={currentPage <= 1}
					onclick={() => onPageChange(currentPage - 1)}
					aria-label="Halaman sebelumnya"
					class="inline-flex h-7 w-7 items-center justify-center rounded-lg border border-slate-200 bg-white text-slate-600 transition-colors hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-45"
				>
					<ChevronLeft class="h-3.5 w-3.5" />
				</button>

				{#each Array.from({ length: totalPages }, (_, i) => i + 1).filter((p) => p === 1 || p === totalPages || Math.abs(p - currentPage) <= 1) as pageNum (pageNum)}
					<button
						type="button"
						onclick={() => onPageChange(pageNum)}
						class="inline-flex h-7 min-w-7 items-center justify-center rounded-lg px-2 text-xs font-semibold transition-colors {currentPage ===
						pageNum
							? 'bg-[#1456d6] text-white shadow-xs'
							: 'border border-slate-200 bg-white text-slate-600 hover:bg-slate-50'}"
					>
						{pageNum}
					</button>
				{/each}

				<button
					type="button"
					disabled={currentPage >= totalPages}
					onclick={() => onPageChange(currentPage + 1)}
					aria-label="Halaman berikutnya"
					class="inline-flex h-7 w-7 items-center justify-center rounded-lg border border-slate-200 bg-white text-slate-600 transition-colors hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-45"
				>
					<ChevronRight class="h-3.5 w-3.5" />
				</button>
			</div>
		</div>
	</div>
</div>
