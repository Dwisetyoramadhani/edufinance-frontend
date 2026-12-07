<script lang="ts">
	import { X, Wallet, Upload } from 'lucide-svelte';
	import { formatCurrency } from '$shared/utils/format-currency';
	import { getCurrentDateInput } from '$shared/utils/period-options';
	import type { CashCategoryOption, CashTransactionType } from '$shared/types/transaction.type';

	interface Props {
		open: boolean;
		availableBalance: number;
		categories: CashCategoryOption[];
		onClose: () => void;
		onSubmitTransaction: (payload: {
			type: CashTransactionType;
			categoryId: number;
			description: string;
			amount: number;
			date: string;
			proofFileName: string;
		}) => Promise<void>;
	}

	let { open, availableBalance, categories, onClose, onSubmitTransaction }: Props = $props();

	let type = $state<CashTransactionType>('expense');
	let categoryId = $state<number>(0);
	let description = $state('');
	let amount = $state<number>(0);
	let date = $state(getCurrentDateInput());
	let proofFileName = $state('');
	let errorMsg = $state('');
	let isSubmitting = $state(false);

	let compatibleCategories = $derived(
		categories.filter((cat) => !cat.kind || cat.kind === 'both' || cat.kind === type)
	);

	$effect(() => {
		if (
			compatibleCategories.length > 0 &&
			!compatibleCategories.some((cat) => cat.id === categoryId)
		) {
			categoryId = compatibleCategories[0].id;
		}
	});

	function handleFileChange(e: Event) {
		const input = e.currentTarget as HTMLInputElement;
		const file = input.files?.[0];
		if (file) {
			proofFileName = file.name;
		}
	}

	async function handleSubmit(e: SubmitEvent) {
		e.preventDefault();
		if (isSubmitting) return;
		if (!categoryId) {
			errorMsg = 'Kategori transaksi wajib dipilih.';
			return;
		}
		if (!description.trim()) {
			errorMsg = 'Uraian transaksi wajib diisi.';
			return;
		}
		if (!amount || amount <= 0) {
			errorMsg = 'Nominal transaksi harus lebih besar dari Rp 0.';
			return;
		}
		if (type === 'expense' && amount > availableBalance) {
			errorMsg = `Saldo kas tidak cukup. Saldo tersedia saat ini ${formatCurrency(availableBalance)}.`;
			return;
		}
		if (!date) {
			errorMsg = 'Tanggal transaksi wajib dipilih.';
			return;
		}

		errorMsg = '';
		isSubmitting = true;
		try {
			await onSubmitTransaction({
				type,
				categoryId,
				description: description.trim(),
				amount: Number(amount),
				date,
				proofFileName: proofFileName.trim()
			});
			description = '';
			amount = 0;
			proofFileName = '';
			onClose();
		} catch (error) {
			errorMsg = error instanceof Error ? error.message : 'Gagal mencatat transaksi kas.';
		} finally {
			isSubmitting = false;
		}
	}
</script>

{#if open}
	<div
		class="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/50 p-4 backdrop-blur-[1px]"
		role="dialog"
		aria-modal="true"
		aria-labelledby="tx-modal-title"
	>
		<div class="w-full max-w-md rounded-2xl border border-slate-200 bg-white p-6 shadow-xl">
			<div class="flex items-start justify-between gap-3">
				<div class="flex items-center gap-2.5">
					<div
						class="flex h-9 w-9 items-center justify-center rounded-xl bg-blue-50 text-[#1456d6]"
					>
						<Wallet class="h-4.5 w-4.5" />
					</div>
					<div>
						<h2 id="tx-modal-title" class="text-base font-bold text-slate-900">
							Catat Transaksi Kas
						</h2>
						<p class="text-xs text-slate-500">
							Saldo tersedia: <strong class="text-slate-700">{formatCurrency(availableBalance)}</strong>
						</p>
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
				<div class="grid grid-cols-2 gap-2.5">
					<button
						type="button"
						onclick={() => (type = 'income')}
						class="rounded-xl border px-3 py-2 text-xs font-semibold transition-colors {type ===
						'income'
							? 'border-emerald-600 bg-emerald-50 text-emerald-700'
							: 'border-slate-200 bg-white text-slate-600 hover:bg-slate-50'}"
					>
						Pemasukan (+)
					</button>
					<button
						type="button"
						onclick={() => (type = 'expense')}
						class="rounded-xl border px-3 py-2 text-xs font-semibold transition-colors {type ===
						'expense'
							? 'border-rose-600 bg-rose-50 text-rose-700'
							: 'border-slate-200 bg-white text-slate-600 hover:bg-slate-50'}"
					>
						Pengeluaran (-)
					</button>
				</div>

				<div class="grid grid-cols-1 gap-3 sm:grid-cols-2">
					<div>
						<label for="tx-category" class="block text-xs font-semibold text-slate-700">
							Kategori
						</label>
						<select
							id="tx-category"
							bind:value={categoryId}
							class="mt-1 block w-full rounded-xl border-slate-200 text-sm focus:border-[#1456d6] focus:ring-[#1456d6]"
						>
							{#each compatibleCategories as cat (cat.id)}
								<option value={cat.id}>{cat.name}</option>
							{/each}
						</select>
					</div>

					<div>
						<label for="tx-date" class="block text-xs font-semibold text-slate-700">
							Tanggal
						</label>
						<input
							id="tx-date"
							type="date"
							bind:value={date}
							class="mt-1 block w-full rounded-xl border-slate-200 text-sm focus:border-[#1456d6] focus:ring-[#1456d6]"
						/>
					</div>
				</div>

				<div>
					<label for="tx-desc" class="block text-xs font-semibold text-slate-700">
						Uraian Transaksi
					</label>
					<input
						id="tx-desc"
						type="text"
						bind:value={description}
						placeholder="Contoh: Pembelian ATK & Kertas Arsip"
						class="mt-1 block w-full rounded-xl border-slate-200 text-sm focus:border-[#1456d6] focus:ring-[#1456d6]"
					/>
				</div>

				<div>
					<label for="tx-amount" class="block text-xs font-semibold text-slate-700">
						Nominal (Rp)
					</label>
					<input
						id="tx-amount"
						type="number"
						min="1"
						step="1"
						bind:value={amount}
						class="mt-1 block w-full rounded-xl border-slate-200 text-sm tabular-nums focus:border-[#1456d6] focus:ring-[#1456d6]"
					/>
				</div>

				<div>
					<label for="tx-proof" class="block text-xs font-semibold text-slate-700">
						Unggah Bukti Transaksi (Opsional)
					</label>
					<label
						for="tx-proof"
						class="mt-1 flex cursor-pointer items-center justify-between rounded-xl border border-dashed border-slate-300 bg-slate-50/70 px-3.5 py-2.5 text-xs text-slate-600 transition-colors hover:border-[#1456d6] hover:bg-blue-50/30"
					>
						<span class="truncate">{proofFileName || 'Pilih file PDF/JPG/PNG…'}</span>
						<Upload class="h-4 w-4 shrink-0 text-slate-400" />
						<input
							id="tx-proof"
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
						class="rounded-xl border border-slate-200 px-4 py-2 text-xs font-semibold text-slate-700 transition-colors hover:bg-slate-50"
					>
						Batal
					</button>
					<button
						type="submit"
						disabled={isSubmitting}
						class="rounded-xl bg-[#1456d6] px-4 py-2 text-xs font-semibold text-white shadow-xs transition-colors hover:bg-[#0f46b3] disabled:opacity-50"
					>
						{isSubmitting ? 'Menyimpan…' : 'Simpan Transaksi'}
					</button>
				</div>
			</form>
		</div>
	</div>
{/if}
