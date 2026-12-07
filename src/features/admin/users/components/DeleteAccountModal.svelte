<script lang="ts">
	import { Trash2, X } from 'lucide-svelte';

	interface DeleteTarget {
		kind: 'staff' | 'student';
		id: number;
		name: string;
		subtitle: string;
	}

	interface Props {
		target: DeleteTarget | null;
		onClose: () => void;
		onConfirm: (target: DeleteTarget) => Promise<void>;
	}

	let { target, onClose, onConfirm }: Props = $props();

	let isSubmitting = $state(false);
	let errorMsg = $state<string | null>(null);

	$effect(() => {
		if (target) {
			isSubmitting = false;
			errorMsg = null;
		}
	});

	async function handleConfirm() {
		if (!target || isSubmitting) return;
		isSubmitting = true;
		errorMsg = null;
		try {
			await onConfirm(target);
			onClose();
		} catch (error) {
			errorMsg = error instanceof Error ? error.message : 'Gagal menghapus akun.';
		} finally {
			isSubmitting = false;
		}
	}
</script>

{#if target}
	<div
		class="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/55 p-4 backdrop-blur-[1px]"
		role="dialog"
		aria-modal="true"
		aria-labelledby="delete-account-modal-title"
	>
		<div class="w-full max-w-md rounded-2xl border border-slate-200 bg-white p-6 shadow-xl">
			<div class="flex items-start justify-between gap-3">
				<div class="flex items-center gap-3">
					<div
						class="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-rose-50 text-rose-600"
					>
						<Trash2 class="h-5 w-5" />
					</div>
					<div>
						<h2 id="delete-account-modal-title" class="text-base font-bold text-slate-900">
							Hapus Akun {target.kind === 'staff' ? 'Staff' : 'Siswa'}?
						</h2>
						<p class="mt-0.5 text-xs text-slate-500">{target.name} &bull; {target.subtitle}</p>
					</div>
				</div>

				<button
					type="button"
					onclick={onClose}
					aria-label="Tutup konfirmasi hapus"
					class="rounded-lg p-1.5 text-slate-400 transition-colors hover:bg-slate-100 hover:text-slate-700"
				>
					<X class="h-4 w-4" />
				</button>
			</div>

			<p class="mt-4 text-xs leading-relaxed text-slate-600">
				Akun <strong>{target.name}</strong> akan dihapus permanen jika belum memiliki riwayat
				{target.kind === 'staff' ? 'transaksi keuangan' : 'tagihan atau pembayaran'}. Apabila sudah
				memiliki riwayat transaksi, sistem akan menonaktifkan akun secara otomatis demi menjaga
				jejak audit.
			</p>

			{#if errorMsg}
				<p role="alert" class="mt-3 rounded-xl bg-rose-50 px-3 py-2 text-xs font-medium text-rose-700">
					{errorMsg}
				</p>
			{/if}

			<div class="mt-5 flex items-center justify-end gap-2.5">
				<button
					type="button"
					onclick={onClose}
					class="rounded-xl border border-slate-200 px-4 py-2 text-xs font-semibold text-slate-700 transition-colors hover:bg-slate-50"
				>
					Batal
				</button>
				<button
					type="button"
					disabled={isSubmitting}
					onclick={() => void handleConfirm()}
					class="inline-flex items-center gap-1.5 rounded-xl bg-rose-600 px-4 py-2 text-xs font-semibold text-white shadow-xs transition-colors hover:bg-rose-700 disabled:opacity-50"
				>
					<Trash2 class="h-3.5 w-3.5" />
					<span>{isSubmitting ? 'Memproses…' : 'Ya, Hapus Akun'}</span>
				</button>
			</div>
		</div>
	</div>
{/if}
