<script lang="ts">
	import { X, Receipt, Upload } from 'lucide-svelte';
	import { formatCurrency } from '$shared/utils/format-currency';
	import { getCurrentDateInput } from '$shared/utils/period-options';
	import type { BudgetProposal } from '$shared/types/budget.type';

	interface Props {
		open: boolean;
		budget: BudgetProposal | null;
		onClose: () => void;
		onSubmitRealization: (payload: {
			budgetId: number;
			detailId: number;
			amount: number;
			expenseDate: string;
			proofFileName: string;
		}) => Promise<void>;
	}

	let { open, budget, onClose, onSubmitRealization }: Props = $props();

	let selectedDetailId = $state<number>(0);
	let amount = $state<number>(0);
	let expenseDate = $state(getCurrentDateInput());
	let proofFileName = $state('');
	let errorMsg = $state('');
	let isSubmitting = $state(false);

	$effect(() => {
		if (budget && budget.details.length > 0 && open) {
			selectedDetailId = budget.details[0].id;
			amount = 0;
			errorMsg = '';
		}
	});

	let selectedDetail = $derived(budget?.details.find((d) => d.id === selectedDetailId) ?? null);
	let detailRemaining = $derived(
		selectedDetail
			? Math.max(0, selectedDetail.allocatedAmount - selectedDetail.realizedAmount)
			: 0
	);

	function handleFileChange(e: Event) {
		const input = e.currentTarget as HTMLInputElement;
		const file = input.files?.[0];
		if (file) proofFileName = file.name;
	}

	async function handleSubmit(e: SubmitEvent) {
		e.preventDefault();
		if (!budget || !selectedDetail || isSubmitting) return;

		if (budget.status !== 'approved') {
			errorMsg = 'Realisasi hanya dapat dicatat pada anggaran yang sudah disetujui.';
			return;
		}
		if (!amount || amount <= 0) {
			errorMsg = 'Nominal realisasi harus lebih besar dari Rp 0.';
			return;
		}
		if (amount > detailRemaining) {
			errorMsg = `Nominal melebihi sisa alokasi pos (${formatCurrency(detailRemaining)}).`;
			return;
		}

		errorMsg = '';
		isSubmitting = true;
		try {
			await onSubmitRealization({
				budgetId: budget.id,
				detailId: selectedDetail.id,
				amount: Number(amount),
				expenseDate,
				proofFileName
			});
			proofFileName = '';
			onClose();
		} catch (error) {
			errorMsg = error instanceof Error ? error.message : 'Gagal mencatat realisasi pengeluaran.';
		} finally {
			isSubmitting = false;
		}
	}
</script>

{#if open && budget}
	<div
		class="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/50 p-4 backdrop-blur-[1px]"
		role="dialog"
		aria-modal="true"
		aria-labelledby="realization-modal-title"
	>
		<div class="w-full max-w-md rounded-2xl border border-slate-200 bg-white p-6 shadow-xl">
			<div class="flex items-start justify-between gap-3">
				<div class="flex items-center gap-2.5">
					<div
						class="flex h-9 w-9 items-center justify-center rounded-xl bg-blue-50 text-[#1456d6]"
					>
						<Receipt class="h-4.5 w-4.5" />
					</div>
					<div>
						<h2 id="realization-modal-title" class="text-base font-bold text-slate-900">
							Catat Realisasi Pengeluaran
						</h2>
						<p class="text-xs text-slate-500">{budget.activityName}</p>
					</div>
				</div>

				<button
					type="button"
					onclick={onClose}
					aria-label="Tutup modal"
					class="rounded-lg p-1.5 text-slate-400 transition-colors hover:bg-slate-100 hover:text-slate-700"
				>
					<X class="h-4 w-4" />
				</button>
			</div>

			<form onsubmit={handleSubmit} class="mt-5 space-y-4">
				<div>
					<label for="real-detail" class="block text-xs font-semibold text-slate-700">
						Pos Anggaran
					</label>
					<select
						id="real-detail"
						bind:value={selectedDetailId}
						class="mt-1 block w-full rounded-xl border-slate-200 text-sm focus:border-[#1456d6] focus:ring-[#1456d6]"
					>
						{#each budget.details as item (item.id)}
							<option value={item.id}>
								{item.description} (Sisa: {formatCurrency(item.allocatedAmount - item.realizedAmount)})
							</option>
						{/each}
					</select>
				</div>

				<div class="grid grid-cols-1 gap-3 sm:grid-cols-2">
					<div>
						<label for="real-amount" class="block text-xs font-semibold text-slate-700">
							Nominal Realisasi (Rp)
						</label>
						<input
							id="real-amount"
							type="number"
							min="1"
							max={detailRemaining}
							step="1"
							bind:value={amount}
							class="mt-1 block w-full rounded-xl border-slate-200 text-sm tabular-nums focus:border-[#1456d6] focus:ring-[#1456d6]"
						/>
					</div>

					<div>
						<label for="real-date" class="block text-xs font-semibold text-slate-700">
							Tanggal Realisasi
						</label>
						<input
							id="real-date"
							type="date"
							bind:value={expenseDate}
							class="mt-1 block w-full rounded-xl border-slate-200 text-sm focus:border-[#1456d6] focus:ring-[#1456d6]"
						/>
					</div>
				</div>

				<div>
					<label for="real-proof" class="block text-xs font-semibold text-slate-700">
						Unggah Bukti Transaksi
					</label>
					<label
						for="real-proof"
						class="mt-1 flex cursor-pointer items-center justify-between rounded-xl border border-dashed border-slate-300 bg-slate-50/70 px-3.5 py-2.5 text-xs text-slate-600 transition-colors hover:border-[#1456d6]"
					>
						<span class="truncate">{proofFileName || 'Pilih file PDF/JPG/PNG…'}</span>
						<Upload class="h-4 w-4 shrink-0 text-slate-400" />
						<input
							id="real-proof"
							type="file"
							accept=".pdf,.jpg,.jpeg,.png"
							onchange={handleFileChange}
							class="sr-only"
						/>
					</label>
				</div>

				{#if errorMsg}
					<p class="rounded-xl bg-rose-50 px-3 py-2 text-xs font-medium text-rose-700">
						{errorMsg}
					</p>
				{/if}

				<div class="flex items-center justify-end gap-2.5 pt-2">
					<button
						type="button"
						onclick={onClose}
						class="rounded-xl border border-slate-200 px-4 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50"
					>
						Batal
					</button>
					<button
						type="submit"
						disabled={isSubmitting}
						class="rounded-xl bg-[#1456d6] px-4 py-2 text-xs font-semibold text-white shadow-xs hover:bg-[#0f46b3] disabled:opacity-50"
					>
						{isSubmitting ? 'Menyimpan…' : 'Simpan Realisasi'}
					</button>
				</div>
			</form>
		</div>
	</div>
{/if}
