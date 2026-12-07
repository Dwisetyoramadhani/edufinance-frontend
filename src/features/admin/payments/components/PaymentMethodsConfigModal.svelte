<script lang="ts">
	import { Building2, QrCode, Save, X } from 'lucide-svelte';
	import { apiGet, apiSend } from '$shared/lib/api-client';
	import { resolveQrisImageUrl } from '$shared/utils/payment-helpers';
	import type { StudentPaymentMethod } from '$shared/types/bill.type';

	interface Props {
		open: boolean;
		onClose: () => void;
		onSaved?: (message: string) => void;
	}

	let { open, onClose, onSaved }: Props = $props();

	interface BackendPaymentMethod {
		channel_id: number;
		method: string;
		label: string;
		bank_name: string | null;
		account_number: string | null;
		account_holder: string | null;
		qris_image_url: string | null;
		instructions: string | null;
		is_active: boolean;
	}

	let activeMethod = $state<StudentPaymentMethod>('qris');
	let methodsMap = $state<Record<StudentPaymentMethod, BackendPaymentMethod | null>>({
		qris: null,
		bank_transfer: null
	});
	let isLoading = $state(false);
	let isSaving = $state(false);
	let errorMsg = $state<string | null>(null);
	let successMsg = $state<string | null>(null);

	let label = $state('');
	let bankName = $state('');
	let accountNumber = $state('');
	let accountHolder = $state('');
	let qrisImageUrl = $state('');
	let instructions = $state('');
	let isActive = $state(true);

	function hydrateForm(method: StudentPaymentMethod) {
		const data = methodsMap[method];
		label = data?.label ?? (method === 'qris' ? 'QRIS Sekolah' : 'Transfer Rekening Sekolah');
		bankName = data?.bank_name ?? '';
		accountNumber = data?.account_number ?? '';
		accountHolder = data?.account_holder ?? '';
		qrisImageUrl = data?.qris_image_url ?? '';
		instructions = data?.instructions ?? '';
		isActive = data?.is_active ?? true;
		errorMsg = null;
		successMsg = null;
	}

	async function loadChannels() {
		isLoading = true;
		errorMsg = null;
		try {
			const res = await apiGet<BackendPaymentMethod[]>('/api/payment-methods');
			const nextMap: Record<StudentPaymentMethod, BackendPaymentMethod | null> = {
				qris: null,
				bank_transfer: null
			};
			for (const item of res) {
				if (item.method === 'qris') nextMap.qris = item;
				if (item.method === 'bank_transfer') nextMap.bank_transfer = item;
			}
			methodsMap = nextMap;
			hydrateForm(activeMethod);
		} catch (error) {
			errorMsg = error instanceof Error ? error.message : 'Gagal memuat pengaturan metode pembayaran.';
		} finally {
			isLoading = false;
		}
	}

	$effect(() => {
		if (open) {
			void loadChannels();
		}
	});

	function switchTab(method: StudentPaymentMethod) {
		activeMethod = method;
		hydrateForm(method);
	}

	async function handleSave(e: SubmitEvent) {
		e.preventDefault();
		if (isSaving) return;

		if (!label.trim()) {
			errorMsg = 'Label metode pembayaran wajib diisi.';
			return;
		}

		isSaving = true;
		errorMsg = null;
		successMsg = null;
		try {
			const payload =
				activeMethod === 'qris'
					? {
							label: label.trim(),
							account_holder: accountHolder.trim() || null,
							qris_image_url: qrisImageUrl.trim() || null,
							instructions: instructions.trim() || null,
							is_active: isActive
						}
					: {
							label: label.trim(),
							bank_name: bankName.trim() || null,
							account_number: accountNumber.trim() || null,
							account_holder: accountHolder.trim() || null,
							instructions: instructions.trim() || null,
							is_active: isActive
						};

			const updated = await apiSend<BackendPaymentMethod>(
				'PATCH',
				`/api/payment-methods/${activeMethod}`,
				payload
			);
			methodsMap = {
				...methodsMap,
				[activeMethod]: updated
			};
			const msg = `Pengaturan ${activeMethod === 'qris' ? 'QRIS Sekolah' : 'Rekening Sekolah'} berhasil disimpan.`;
			successMsg = msg;
			onSaved?.(msg);
		} catch (error) {
			errorMsg = error instanceof Error ? error.message : 'Gagal menyimpan pengaturan metode pembayaran.';
		} finally {
			isSaving = false;
		}
	}

	let qrisPreviewSrc = $derived(resolveQrisImageUrl(qrisImageUrl));
</script>

{#if open}
	<div
		class="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/50 p-4 backdrop-blur-[1px]"
		role="dialog"
		aria-modal="true"
		aria-labelledby="payment-methods-config-title"
	>
		<div
			class="flex max-h-[90vh] w-full max-w-lg flex-col overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-xl"
		>
			<div class="flex items-start justify-between gap-3 border-b border-slate-200/80 px-6 py-4">
				<div>
					<h2 id="payment-methods-config-title" class="text-base font-bold text-slate-900">
						Pengaturan QRIS &amp; Rekening Sekolah
					</h2>
					<p class="mt-0.5 text-xs text-slate-500">
						Informasi ini ditampilkan pada halaman pembayaran siswa
					</p>
				</div>

				<button
					type="button"
					onclick={onClose}
					aria-label="Tutup pengaturan"
					class="rounded-lg p-1.5 text-slate-400 transition-colors hover:bg-slate-100 hover:text-slate-700"
				>
					<X class="h-4 w-4" />
				</button>
			</div>

			<div class="border-b border-slate-200/80 bg-slate-50/70 px-6 py-3">
				<div class="grid grid-cols-2 gap-2">
					<button
						type="button"
						onclick={() => switchTab('qris')}
						class="inline-flex items-center justify-center gap-2 rounded-xl px-3 py-2 text-xs font-semibold transition-colors {activeMethod ===
						'qris'
							? 'bg-[#1456d6] text-white shadow-xs'
							: 'border border-slate-200 bg-white text-slate-700 hover:bg-slate-50'}"
					>
						<QrCode class="h-3.5 w-3.5" />
						<span>QRIS Sekolah</span>
					</button>

					<button
						type="button"
						onclick={() => switchTab('bank_transfer')}
						class="inline-flex items-center justify-center gap-2 rounded-xl px-3 py-2 text-xs font-semibold transition-colors {activeMethod ===
						'bank_transfer'
							? 'bg-[#1456d6] text-white shadow-xs'
							: 'border border-slate-200 bg-white text-slate-700 hover:bg-slate-50'}"
					>
						<Building2 class="h-3.5 w-3.5" />
						<span>Rekening Sekolah</span>
					</button>
				</div>
			</div>

			<div class="flex-1 overflow-y-auto p-6">
				{#if isLoading}
					<div class="py-10 text-center text-xs text-slate-500">
						Memuat pengaturan metode pembayaran…
					</div>
				{:else}
					<form id="payment-method-config-form" onsubmit={handleSave} class="space-y-4">
						<div>
							<label for="pm-label" class="block text-xs font-semibold text-slate-700">
								Label Tampilan
							</label>
							<input
								id="pm-label"
								type="text"
								bind:value={label}
								required
								class="mt-1 block w-full rounded-xl border-slate-200 text-sm focus:border-[#1456d6] focus:ring-[#1456d6]"
							/>
						</div>

						{#if activeMethod === 'bank_transfer'}
							<div class="grid grid-cols-1 gap-3 sm:grid-cols-2">
								<div>
									<label for="pm-bank-name" class="block text-xs font-semibold text-slate-700">
										Nama Bank
									</label>
									<input
										id="pm-bank-name"
										type="text"
										bind:value={bankName}
										placeholder="Contoh: Bank Jatim"
										class="mt-1 block w-full rounded-xl border-slate-200 text-sm focus:border-[#1456d6] focus:ring-[#1456d6]"
									/>
								</div>

								<div>
									<label for="pm-account-number" class="block text-xs font-semibold text-slate-700">
										Nomor Rekening
									</label>
									<input
										id="pm-account-number"
										type="text"
										bind:value={accountNumber}
										placeholder="Contoh: 004123456789"
										class="mt-1 block w-full rounded-xl border-slate-200 text-sm tabular-nums focus:border-[#1456d6] focus:ring-[#1456d6]"
									/>
								</div>
							</div>
						{/if}

						<div>
							<label for="pm-holder" class="block text-xs font-semibold text-slate-700">
								{activeMethod === 'qris' ? 'Nama Merchant / Penerima' : 'Atas Nama Rekening'}
							</label>
							<input
								id="pm-holder"
								type="text"
								bind:value={accountHolder}
								placeholder="Contoh: Bendahara SMKN 4 Bojonegoro"
								class="mt-1 block w-full rounded-xl border-slate-200 text-sm focus:border-[#1456d6] focus:ring-[#1456d6]"
							/>
						</div>

						{#if activeMethod === 'qris'}
							<div>
								<label for="pm-qris-url" class="block text-xs font-semibold text-slate-700">
									URL Gambar QRIS
								</label>
								<input
									id="pm-qris-url"
									type="text"
									bind:value={qrisImageUrl}
									placeholder="/images/qris-sekolah.png atau https://..."
									class="mt-1 block w-full rounded-xl border-slate-200 text-sm focus:border-[#1456d6] focus:ring-[#1456d6]"
								/>
								{#if qrisPreviewSrc}
									<div class="mt-2 flex justify-center rounded-xl border border-slate-200 bg-slate-50 p-3">
										<img
											src={qrisPreviewSrc}
											alt="Pratinjau QRIS"
											class="max-h-40 rounded-lg object-contain"
										/>
									</div>
								{/if}
							</div>
						{/if}

						<div>
							<label for="pm-instructions" class="block text-xs font-semibold text-slate-700">
								Instruksi Pembayaran
							</label>
							<textarea
								id="pm-instructions"
								rows="3"
								bind:value={instructions}
								placeholder="Petunjuk singkat untuk siswa..."
								class="mt-1 block w-full rounded-xl border-slate-200 text-xs focus:border-[#1456d6] focus:ring-[#1456d6]"
							></textarea>
						</div>

						<label class="flex items-center gap-2.5 text-xs font-medium text-slate-700">
							<input
								type="checkbox"
								bind:checked={isActive}
								class="rounded border-slate-300 text-[#1456d6] focus:ring-[#1456d6]"
							/>
							<span>Aktifkan metode pembayaran ini untuk siswa</span>
						</label>

						{#if errorMsg}
							<p role="alert" class="rounded-xl bg-rose-50 px-3 py-2 text-xs font-medium text-rose-700">
								{errorMsg}
							</p>
						{/if}

						{#if successMsg}
							<p class="rounded-xl bg-emerald-50 px-3 py-2 text-xs font-medium text-emerald-700">
								{successMsg}
							</p>
						{/if}
					</form>
				{/if}
			</div>

			<div
				class="flex items-center justify-end gap-2.5 border-t border-slate-200/80 bg-slate-50/70 px-6 py-4"
			>
				<button
					type="button"
					onclick={onClose}
					class="rounded-xl border border-slate-200 bg-white px-4 py-2 text-xs font-semibold text-slate-700 transition-colors hover:bg-slate-50"
				>
					Tutup
				</button>
				<button
					type="submit"
					form="payment-method-config-form"
					disabled={isLoading || isSaving}
					class="inline-flex items-center gap-1.5 rounded-xl bg-[#1456d6] px-4 py-2 text-xs font-semibold text-white shadow-xs transition-colors hover:bg-[#0f46b3] disabled:opacity-50"
				>
					<Save class="h-3.5 w-3.5" />
					<span>{isSaving ? 'Menyimpan…' : 'Simpan Perubahan'}</span>
				</button>
			</div>
		</div>
	</div>
{/if}
