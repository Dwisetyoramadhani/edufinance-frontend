<script lang="ts">
	import { X, Layers } from 'lucide-svelte';
	import { formatCurrency } from '$shared/utils/format-currency';
	import {
		getCurrentDateInput,
		getCurrentPeriod,
		getRecentPeriodOptions
	} from '$shared/utils/period-options';

	interface Props {
		open: boolean;
		availableClasses?: string[];
		onClose: () => void;
		onCreateMassBill: (payload: {
			billType: string;
			targetClass: string | null;
			period: string;
			amount: number;
			dueDate: string;
		}) => Promise<void>;
	}

	let { open, availableClasses = [], onClose, onCreateMassBill }: Props = $props();

	const periodOptions = getRecentPeriodOptions(12);
	let billType = $state('SPP');
	let targetClass = $state('__all__');
	let customClass = $state('');
	let period = $state(getCurrentPeriod());
	let amount = $state(250_000);
	let dueDate = $state(getCurrentDateInput());
	let errorMsg = $state('');
	let isSubmitting = $state(false);

	let resolvedTargetClass = $derived(
		targetClass === '__all__'
			? null
			: targetClass === '__custom__'
				? customClass.trim() || null
				: targetClass
	);

	async function handleSubmit(e: SubmitEvent) {
		e.preventDefault();
		if (isSubmitting) return;
		if (!billType.trim()) {
			errorMsg = 'Jenis tagihan wajib diisi.';
			return;
		}
		if (targetClass === '__custom__' && !customClass.trim()) {
			errorMsg = 'Nama kelas target wajib diisi.';
			return;
		}
		if (!amount || amount <= 0) {
			errorMsg = 'Nominal tagihan harus lebih besar dari Rp 0.';
			return;
		}
		if (!dueDate) {
			errorMsg = 'Tanggal jatuh tempo wajib diisi.';
			return;
		}

		errorMsg = '';
		isSubmitting = true;
		try {
			await onCreateMassBill({
				billType: billType.trim(),
				targetClass: resolvedTargetClass,
				period,
				amount: Number(amount),
				dueDate
			});
			onClose();
		} catch (error) {
			errorMsg = error instanceof Error ? error.message : 'Gagal menerbitkan tagihan massal.';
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
		aria-labelledby="mass-bill-title"
	>
		<div class="w-full max-w-md rounded-2xl border border-slate-200 bg-white p-6 shadow-xl">
			<div class="flex items-start justify-between gap-3">
				<div class="flex items-center gap-2.5">
					<div
						class="flex h-9 w-9 items-center justify-center rounded-xl bg-blue-50 text-[#1456d6]"
					>
						<Layers class="h-4.5 w-4.5" />
					</div>
					<div>
						<h2 id="mass-bill-title" class="text-base font-bold text-slate-900">
							Buat Tagihan Massal
						</h2>
						<p class="text-xs text-slate-500">Generate tagihan otomatis per kelas atau semua siswa</p>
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
					<label for="mass-bill-type" class="block text-xs font-semibold text-slate-700">
						Jenis Tagihan
					</label>
					<input
						id="mass-bill-type"
						type="text"
						bind:value={billType}
						placeholder="Contoh: SPP atau Praktikum"
						class="mt-1 block w-full rounded-xl border-slate-200 text-sm focus:border-[#1456d6] focus:ring-[#1456d6]"
					/>
				</div>

				<div class="grid grid-cols-1 gap-3 sm:grid-cols-2">
					<div>
						<label for="mass-bill-class" class="block text-xs font-semibold text-slate-700">
							Target Kelas
						</label>
						<select
							id="mass-bill-class"
							bind:value={targetClass}
							class="mt-1 block w-full rounded-xl border-slate-200 text-sm focus:border-[#1456d6] focus:ring-[#1456d6]"
						>
							<option value="__all__">Semua Kelas</option>
							{#each availableClasses as cls (cls)}
								<option value={cls}>{cls}</option>
							{/each}
							<option value="__custom__">Kelas Spesifik…</option>
						</select>
					</div>

					<div>
						<label for="mass-bill-period" class="block text-xs font-semibold text-slate-700">
							Periode Tagihan
						</label>
						<select
							id="mass-bill-period"
							bind:value={period}
							class="mt-1 block w-full rounded-xl border-slate-200 text-sm focus:border-[#1456d6] focus:ring-[#1456d6]"
						>
							{#each periodOptions as opt (opt.value)}
								<option value={opt.value}>{opt.label}</option>
							{/each}
						</select>
					</div>
				</div>

				{#if targetClass === '__custom__'}
					<div>
						<label for="mass-bill-custom-class" class="block text-xs font-semibold text-slate-700">
							Nama Kelas Target (sesuai data siswa)
						</label>
						<input
							id="mass-bill-custom-class"
							type="text"
							bind:value={customClass}
							placeholder="Contoh: XII RPL 1"
							class="mt-1 block w-full rounded-xl border-slate-200 text-sm focus:border-[#1456d6] focus:ring-[#1456d6]"
						/>
					</div>
				{/if}

				<div class="grid grid-cols-1 gap-3 sm:grid-cols-2">
					<div>
						<label for="mass-bill-amount" class="block text-xs font-semibold text-slate-700">
							Nominal (Rp)
						</label>
						<input
							id="mass-bill-amount"
							type="number"
							min="1"
							step="1"
							bind:value={amount}
							class="mt-1 block w-full rounded-xl border-slate-200 text-sm tabular-nums focus:border-[#1456d6] focus:ring-[#1456d6]"
						/>
					</div>

					<div>
						<label for="mass-bill-due" class="block text-xs font-semibold text-slate-700">
							Jatuh Tempo
						</label>
						<input
							id="mass-bill-due"
							type="date"
							bind:value={dueDate}
							class="mt-1 block w-full rounded-xl border-slate-200 text-sm focus:border-[#1456d6] focus:ring-[#1456d6]"
						/>
					</div>
				</div>

				{#if errorMsg}
					<p class="rounded-xl bg-rose-50 px-3 py-2 text-xs font-medium text-rose-700">{errorMsg}</p>
				{:else}
					<p class="rounded-xl bg-slate-50 px-3 py-2 text-[11.5px] text-slate-600">
						Tagihan sebesar <strong class="text-slate-900">{formatCurrency(amount || 0)}</strong>
						akan dibuat untuk <strong>{resolvedTargetClass ?? 'Semua Kelas'}</strong> ({period}).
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
						{isSubmitting ? 'Menerbitkan…' : 'Terbitkan Tagihan'}
					</button>
				</div>
			</form>
		</div>
	</div>
{/if}
