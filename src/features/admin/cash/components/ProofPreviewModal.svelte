<script lang="ts">
	import { X, FileCheck2, ExternalLink } from 'lucide-svelte';
	import { formatSignedCurrency } from '$shared/utils/format-currency';
	import type { CashProofDetail, CashTransaction } from '$shared/types/transaction.type';

	interface Props {
		transaction: CashTransaction | null;
		proofDetail: CashProofDetail | null;
		isLoading?: boolean;
		error?: string | null;
		onClose: () => void;
	}

	let {
		transaction,
		proofDetail,
		isLoading = false,
		error = null,
		onClose
	}: Props = $props();
</script>

{#if transaction}
	<div
		class="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/50 p-4 backdrop-blur-[1px]"
		role="dialog"
		aria-modal="true"
		aria-labelledby="proof-modal-title"
	>
		<div class="w-full max-w-md rounded-2xl border border-slate-200 bg-white p-6 shadow-xl">
			<div class="flex items-start justify-between gap-3">
				<div class="flex items-center gap-2.5">
					<div
						class="flex h-9 w-9 items-center justify-center rounded-xl bg-blue-50 text-[#1456d6]"
					>
						<FileCheck2 class="h-4.5 w-4.5" />
					</div>
					<div>
						<h2 id="proof-modal-title" class="text-base font-bold text-slate-900">
							Bukti Transaksi {proofDetail?.code ?? transaction.code}
						</h2>
						<p class="text-xs text-slate-500">{transaction.dateLabel} &bull; {transaction.category}</p>
					</div>
				</div>

				<button
					type="button"
					onclick={onClose}
					aria-label="Tutup pratinjau bukti"
					class="rounded-lg p-1.5 text-slate-400 transition-colors hover:bg-slate-100 hover:text-slate-700"
				>
					<X class="h-4 w-4" />
				</button>
			</div>

			<div class="mt-5 space-y-3 rounded-xl border border-slate-200/80 bg-slate-50/80 p-4 text-xs">
				<div>
					<p class="text-slate-500">Uraian</p>
					<p class="mt-0.5 font-semibold text-slate-900">
						{proofDetail?.description ?? transaction.description}
					</p>
				</div>

				<div class="flex items-center justify-between">
					<span class="text-slate-500">Nominal Mutasi</span>
					<span
						class="font-bold tabular-nums {transaction.type === 'income'
							? 'text-emerald-700'
							: 'text-rose-600'}"
					>
						{formatSignedCurrency(transaction.amount, transaction.type)}
					</span>
				</div>

				<div class="border-t border-slate-200/80 pt-3">
					<p class="text-slate-500">Lampiran Dokumen</p>
					{#if isLoading}
						<p class="mt-1.5 text-slate-500">Memuat metadata bukti transaksi…</p>
					{:else if error}
						<p class="mt-1.5 font-medium text-rose-600">{error}</p>
					{:else if proofDetail?.proofUrl}
						<!-- eslint-disable-next-line svelte/no-navigation-without-resolve -->
						<a
							href={proofDetail.proofUrl}
							target="_blank"
							rel="external noopener noreferrer"
							class="mt-1.5 flex items-center justify-between rounded-lg border border-blue-200 bg-white px-3 py-2 text-[#1456d6] transition-colors hover:bg-blue-50/60"
						>
							<span class="truncate font-medium">{proofDetail.proofUrl}</span>
							<ExternalLink class="h-4 w-4 shrink-0" />
						</a>
					{:else}
						<div
							class="mt-1.5 rounded-lg border border-dashed border-slate-200 bg-white px-3 py-2 text-slate-500"
						>
							Tidak ada lampiran bukti pada transaksi ini.
						</div>
					{/if}
				</div>
			</div>

			<div class="mt-5 flex justify-end">
				<button
					type="button"
					onclick={onClose}
					class="rounded-xl bg-[#1456d6] px-4 py-2 text-xs font-semibold text-white transition-colors hover:bg-[#0f46b3]"
				>
					Tutup
				</button>
			</div>
		</div>
	</div>
{/if}
