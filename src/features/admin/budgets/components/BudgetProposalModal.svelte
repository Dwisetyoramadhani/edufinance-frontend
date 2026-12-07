<script lang="ts">
	import { X, ClipboardPlus, Plus, Trash2 } from 'lucide-svelte';
	import { formatCurrency } from '$shared/utils/format-currency';

	interface Props {
		open: boolean;
		units: string[];
		onClose: () => void;
		onSubmitProposal: (payload: {
			activityName: string;
			unitName: string;
			items: { description: string; allocatedAmount: number }[];
		}) => Promise<void>;
	}

	let { open, units, onClose, onSubmitProposal }: Props = $props();

	let activityName = $state('');
	let unitName = $state<string>('');
	let items = $state<{ description: string; allocatedAmount: number }[]>([
		{ description: '', allocatedAmount: 0 }
	]);
	let errorMsg = $state('');
	let isSubmitting = $state(false);

	let totalProposed = $derived(
		items.reduce((sum, item) => sum + (Number(item.allocatedAmount) || 0), 0)
	);
	$effect(() => {
		if (!unitName && units.length) unitName = units[0];
	});

	function addItemRow() {
		items = [...items, { description: '', allocatedAmount: 0 }];
	}

	function removeItemRow(index: number) {
		if (items.length <= 1) return;
		items = items.filter((_, i) => i !== index);
	}

	async function handleSubmit(e: SubmitEvent) {
		e.preventDefault();
		if (isSubmitting) return;
		if (!activityName.trim()) {
			errorMsg = 'Nama kegiatan wajib diisi.';
			return;
		}
		const validItems = items.filter((i) => i.description.trim() && i.allocatedAmount > 0);
		if (validItems.length === 0) {
			errorMsg = 'Minimal 1 pos anggaran dengan nominal > Rp 0 harus diisi.';
			return;
		}

		errorMsg = '';
		isSubmitting = true;
		try {
			await onSubmitProposal({
				activityName: activityName.trim(),
				unitName,
				items: validItems.map((i) => ({
					description: i.description.trim(),
					allocatedAmount: Number(i.allocatedAmount)
				}))
			});
			activityName = '';
			items = [{ description: '', allocatedAmount: 0 }];
			onClose();
		} catch (error) {
			errorMsg = error instanceof Error ? error.message : 'Gagal mengirim pengajuan anggaran.';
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
		aria-labelledby="proposal-modal-title"
	>
		<div class="w-full max-w-lg rounded-2xl border border-slate-200 bg-white p-6 shadow-xl">
			<div class="flex items-start justify-between gap-3">
				<div class="flex items-center gap-2.5">
					<div
						class="flex h-9 w-9 items-center justify-center rounded-xl bg-blue-50 text-[#1456d6]"
					>
						<ClipboardPlus class="h-4.5 w-4.5" />
					</div>
					<div>
						<h2 id="proposal-modal-title" class="text-base font-bold text-slate-900">
							Ajukan Anggaran Baru
						</h2>
						<p class="text-xs text-slate-500">
							Pengajuan akan dikirim ke Kepala Sekolah untuk persetujuan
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
				<div class="grid grid-cols-1 gap-3 sm:grid-cols-2">
					<div>
						<label for="prop-activity" class="block text-xs font-semibold text-slate-700">
							Nama Kegiatan
						</label>
						<input
							id="prop-activity"
							type="text"
							bind:value={activityName}
							placeholder="Contoh: Lomba LKS SMK"
							class="mt-1 block w-full rounded-xl border-slate-200 text-sm focus:border-[#1456d6] focus:ring-[#1456d6]"
						/>
					</div>

					<div>
						<label for="prop-unit" class="block text-xs font-semibold text-slate-700">
							Unit Pengusul
						</label>
						<select
							id="prop-unit"
							bind:value={unitName}
							class="mt-1 block w-full rounded-xl border-slate-200 text-sm focus:border-[#1456d6] focus:ring-[#1456d6]"
						>
							{#each units as unit (unit)}
								<option value={unit}>{unit}</option>
							{/each}
						</select>
					</div>
				</div>

				<div>
					<div class="flex items-center justify-between">
						<span class="text-xs font-semibold text-slate-700">Rincian Pos Anggaran</span>
						<button
							type="button"
							onclick={addItemRow}
							class="inline-flex items-center gap-1 text-xs font-semibold text-[#1456d6] hover:text-[#0f46b3]"
						>
							<Plus class="h-3.5 w-3.5" />
							Tambah Pos
						</button>
					</div>

					<div class="mt-2 max-h-48 space-y-2 overflow-y-auto pr-1">
						{#each items as item, idx (idx)}
							<div class="flex items-center gap-2">
								<input
									type="text"
									bind:value={item.description}
									placeholder="Nama pos (mis. Konsumsi)"
									class="min-w-0 flex-1 rounded-xl border-slate-200 text-xs focus:border-[#1456d6] focus:ring-[#1456d6]"
								/>
								<input
									type="number"
									min="0"
									step="1"
									bind:value={item.allocatedAmount}
									placeholder="Alokasi (Rp)"
									class="w-32 rounded-xl border-slate-200 text-xs tabular-nums focus:border-[#1456d6] focus:ring-[#1456d6]"
								/>
								{#if items.length > 1}
									<button
										type="button"
										onclick={() => removeItemRow(idx)}
										aria-label="Hapus baris"
										class="rounded-lg p-1.5 text-slate-400 hover:bg-rose-50 hover:text-rose-600"
									>
										<Trash2 class="h-3.5 w-3.5" />
									</button>
								{/if}
							</div>
						{/each}
					</div>
				</div>

				<div
					class="flex items-center justify-between rounded-xl bg-slate-50 px-3.5 py-2.5 text-xs"
				>
					<span class="font-medium text-slate-600">Total Usulan Anggaran</span>
					<span class="text-sm font-extrabold text-[#1456d6] tabular-nums">
						{formatCurrency(totalProposed)}
					</span>
				</div>

				{#if errorMsg}
					<p class="text-xs font-medium text-rose-600">{errorMsg}</p>
				{/if}

				<div class="flex items-center justify-end gap-2.5 pt-1">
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
						{isSubmitting ? 'Mengirim…' : 'Kirim Pengajuan'}
					</button>
				</div>
			</form>
		</div>
	</div>
{/if}
