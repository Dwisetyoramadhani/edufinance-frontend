<script lang="ts">
	import { onMount } from 'svelte';
	import { resolve } from '$app/paths';
	import { apiGet, apiUpload } from '$shared/lib/api-client';
	import {
		ArrowLeft,
		Building2,
		Check,
		Clock,
		Copy,
		Eye,
		FileText,
		Image as ImageIcon,
		QrCode,
		RefreshCw,
		Upload,
		X
	} from 'lucide-svelte';
	import StatusBadge from '$shared/components/ui/StatusBadge.svelte';
	import PaymentProofModal from '$shared/components/ui/PaymentProofModal.svelte';
	import { formatCurrency } from '$shared/utils/format-currency';
	import { formatFullDate } from '$shared/utils/format-date';
	import {
		buildPaymentProofFileUrl,
		formatFileSize,
		formatPaymentMethod,
		getPaymentStatusConfig,
		normalizePaymentStatus,
		resolveQrisImageUrl,
		validateProofFile
	} from '$shared/utils/payment-helpers';
	import type { AuthUser } from '$shared/types/role.type';
	import type {
		BillPaymentHistoryItem,
		PaymentMethodChannel,
		StudentPaymentMethod
	} from '$shared/types/bill.type';
	import PaymentConfirmationModal from './PaymentConfirmationModal.svelte';

	interface Props {
		billId: number;
		user: AuthUser;
	}

	let { billId, user }: Props = $props();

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

	interface BackendBillDetail {
		bill_id: number;
		nisn: string;
		student_name: string;
		class_name: string;
		bill_type: string;
		period?: string;
		total_amount: number | string;
		paid_amount: number | string;
		pending_amount?: number | string;
		remaining_amount: number | string;
		status: string;
		payment_history: Array<{
			payment_id: number;
			receipt_code?: string | null;
			amount: number | string;
			payment_method?: string;
			payment_date: string;
			status?: string;
			note: string | null;
			proof_url?: string | null;
			has_proof?: boolean;
			verified_by_name?: string | null;
			verified_at?: string | null;
		}>;
	}

	interface BackendSubmitPaymentResponse {
		payment_id: number;
		bill_id: number;
		amount: number | string;
		payment_method: string;
		status: string;
		proof_url: string | null;
		proof_mime_type?: string | null;
		note: string | null;
		remaining_amount: number | string;
		payment_date: string;
	}

	let paymentMethods = $state<PaymentMethodChannel[]>([]);
	let selectedMethod = $state<StudentPaymentMethod>('qris');
	let isLoading = $state(true);
	let loadError = $state<string | null>(null);
	let qrisImgError = $state(false);
	let copiedAccount = $state(false);

	let amountInput = $state('');
	let noteInput = $state('');
	let selectedFile = $state<File | null>(null);
	let fileInputEl = $state<HTMLInputElement | null>(null);
	let filePreviewUrl = $state<string | null>(null);
	let formError = $state<string | null>(null);
	let isSubmitting = $state(false);

	let replacingPaymentId = $state<number | null>(null);
	let replaceMessage = $state<string | null>(null);

	let confirmModalData = $state<{
		open: boolean;
		amount: number;
		methodLabel: string;
		paymentDate: string | null;
		note: string | null;
		proofFileUrl: string | null;
	}>({
		open: false,
		amount: 0,
		methodLabel: 'QRIS',
		paymentDate: null,
		note: null,
		proofFileUrl: null
	});

	let proofPreviewTarget = $state<{
		paymentId: number;
		proofUrl: string | null;
		title: string;
		subtitle: string;
		amount: number;
		paymentMethod?: string;
		status?: BillPaymentHistoryItem['status'];
		note?: string | null;
	} | null>(null);

	let billDetail = $state<{
		id: number;
		nisn: string;
		studentName: string;
		className: string;
		billType: string;
		period?: string;
		totalAmount: number;
		paidAmount: number;
		pendingAmount: number;
		remainingAmount: number;
		status: string;
		paymentHistory: BillPaymentHistoryItem[];
	} | null>(null);

	const asNumber = (value: number | string | null | undefined) => Number(value) || 0;
	let requestId = 0;

	$effect(() => {
		if (!selectedFile || !selectedFile.type.startsWith('image/')) {
			filePreviewUrl = null;
			return;
		}
		const objectUrl = URL.createObjectURL(selectedFile);
		filePreviewUrl = objectUrl;
		return () => {
			URL.revokeObjectURL(objectUrl);
		};
	});

	function mapChannel(item: BackendPaymentMethod): PaymentMethodChannel {
		const normalizedMethod: StudentPaymentMethod =
			item.method === 'qris' ? 'qris' : 'bank_transfer';
		return {
			channelId: item.channel_id,
			method: normalizedMethod,
			label: item.label,
			bankName: item.bank_name,
			accountNumber: item.account_number,
			accountHolder: item.account_holder,
			qrisImageUrl: item.qris_image_url,
			instructions: item.instructions,
			isActive: item.is_active
		};
	}

	async function loadPaymentMethods() {
		try {
			const res = await apiGet<BackendPaymentMethod[]>('/api/payment-methods');
			const mapped = res.map(mapChannel);
			paymentMethods = mapped;
			const activeMethods = mapped.filter((m) => m.isActive);
			if (activeMethods.length > 0 && !activeMethods.some((m) => m.method === selectedMethod)) {
				selectedMethod = activeMethods[0].method;
			}
		} catch {
			if (paymentMethods.length === 0) {
				paymentMethods = [
					{
						channelId: 1,
						method: 'qris',
						label: 'QRIS Sekolah',
						bankName: null,
						accountNumber: null,
						accountHolder: 'SMKN 4 Bojonegoro',
						qrisImageUrl: '/images/qris-sekolah.png',
						instructions: 'Scan QRIS lalu unggah bukti pembayaran untuk diverifikasi admin.',
						isActive: true
					},
					{
						channelId: 2,
						method: 'bank_transfer',
						label: 'Transfer Rekening Sekolah',
						bankName: 'Bank Jatim',
						accountNumber: '-',
						accountHolder: 'Bendahara SMKN 4 Bojonegoro',
						qrisImageUrl: null,
						instructions: 'Transfer ke rekening resmi sekolah lalu unggah bukti transfer.',
						isActive: true
					}
				];
			}
		}
	}

	async function loadBill(id: number) {
		const currentRequest = ++requestId;
		if (!id || id <= 0) {
			billDetail = null;
			loadError = 'ID tagihan tidak valid.';
			isLoading = false;
			return;
		}
		isLoading = true;
		loadError = null;
		try {
			const res = await apiGet<BackendBillDetail>(`/api/bills/${id}`);
			if (currentRequest !== requestId) return;
			const remaining = Math.max(0, asNumber(res.remaining_amount));
			const pending = Math.max(0, asNumber(res.pending_amount));
			billDetail = {
				id: res.bill_id,
				nisn: res.nisn,
				studentName: res.student_name,
				className: res.class_name,
				billType: res.bill_type,
				period: res.period,
				totalAmount: asNumber(res.total_amount),
				paidAmount: asNumber(res.paid_amount),
				pendingAmount: pending,
				remainingAmount: remaining,
				status: res.status,
				paymentHistory: res.payment_history.map((item) => ({
					paymentId: item.payment_id,
					receiptCode: item.receipt_code ?? null,
					amount: asNumber(item.amount),
					paymentMethod: item.payment_method,
					paymentDate: item.payment_date,
					status: normalizePaymentStatus(item.status),
					note: item.note,
					proofUrl: item.proof_url ?? null,
					hasProof: Boolean(item.has_proof ?? item.proof_url),
					verifiedByName: item.verified_by_name ?? null,
					verifiedAt: item.verified_at ?? null
				}))
			};
			const available = Math.max(0, remaining - pending);
			amountInput = available > 0 ? String(available) : '';
		} catch (error) {
			if (currentRequest === requestId) {
				billDetail = null;
				loadError = error instanceof Error ? error.message : 'Gagal mengambil detail tagihan.';
			}
		} finally {
			if (currentRequest === requestId) {
				isLoading = false;
			}
		}
	}

	onMount(() => {
		void loadPaymentMethods();
		void loadBill(billId);
	});

	$effect(() => {
		if (billId) {
			void loadBill(billId);
		}
	});

	let studentNis = $derived(billDetail?.nisn || user.nis || '-');
	let studentName = $derived(billDetail?.studentName || user.fullName);
	let availableRemaining = $derived(
		billDetail ? Math.max(0, billDetail.remainingAmount - billDetail.pendingAmount) : 0
	);
	let activeChannel = $derived(
		paymentMethods.find((m) => m.method === selectedMethod) ?? paymentMethods[0] ?? null
	);
	let qrisChannel = $derived(paymentMethods.find((m) => m.method === 'qris') ?? null);
	let bankChannel = $derived(paymentMethods.find((m) => m.method === 'bank_transfer') ?? null);
	let qrisImgSrc = $derived(resolveQrisImageUrl(activeChannel?.qrisImageUrl));
	let methodLabel = $derived(
		activeChannel?.label || (selectedMethod === 'qris' ? 'QRIS Sekolah' : 'Transfer Rekening Sekolah')
	);
	let pendingPayments = $derived(
		(billDetail?.paymentHistory ?? []).filter((item) => item.status === 'pending')
	);

	function selectMethod(method: StudentPaymentMethod) {
		selectedMethod = method;
		qrisImgError = false;
	}

	async function copyAccountNumber(accountNumber: string) {
		try {
			await navigator.clipboard.writeText(accountNumber);
			copiedAccount = true;
			setTimeout(() => {
				copiedAccount = false;
			}, 2000);
		} catch {
			// Ignore clipboard errors in non-secure contexts
		}
	}

	function handleFileChange(event: Event) {
		const target = event.currentTarget as HTMLInputElement;
		const file = target.files?.[0] ?? null;
		if (!file) {
			selectedFile = null;
			return;
		}
		const err = validateProofFile(file);
		if (err) {
			formError = err;
			selectedFile = null;
			target.value = '';
			return;
		}
		formError = null;
		selectedFile = file;
	}

	function clearSelectedFile() {
		selectedFile = null;
		if (fileInputEl) fileInputEl.value = '';
	}

	async function handleSubmit(e: SubmitEvent) {
		e.preventDefault();
		if (!billDetail || isSubmitting) return;

		if (availableRemaining <= 0) {
			formError = 'Tidak ada sisa tagihan yang dapat dibayarkan saat ini.';
			return;
		}

		if (activeChannel && !activeChannel.isActive) {
			formError = 'Metode pembayaran yang dipilih sedang tidak aktif.';
			return;
		}

		const numericAmount = Number(amountInput);
		if (Number.isNaN(numericAmount) || numericAmount <= 0) {
			formError = 'Nominal pembayaran harus lebih besar dari Rp 0.';
			return;
		}
		if (numericAmount > availableRemaining) {
			formError = `Nominal melebihi sisa tagihan yang tersedia (${formatCurrency(availableRemaining)}).`;
			return;
		}

		const fileErr = validateProofFile(selectedFile);
		if (fileErr || !selectedFile) {
			formError = fileErr ?? 'Bukti pembayaran wajib diunggah.';
			return;
		}

		const trimmedNote = noteInput.trim();
		if (trimmedNote.length > 255) {
			formError = 'Catatan maksimal 255 karakter.';
			return;
		}

		formError = null;
		isSubmitting = true;
		try {
			const formData = new FormData();
			formData.append('bill_id', String(billDetail.id));
			formData.append('amount', String(numericAmount));
			formData.append('payment_method', selectedMethod);
			if (trimmedNote) formData.append('note', trimmedNote);
			formData.append('proof', selectedFile);

			const res = await apiUpload<BackendSubmitPaymentResponse>('/api/siswa/payments', formData);

			confirmModalData = {
				open: true,
				amount: asNumber(res.amount) || numericAmount,
				methodLabel: formatPaymentMethod(res.payment_method || selectedMethod),
				paymentDate: res.payment_date || null,
				note: res.note ?? (trimmedNote || null),
				proofFileUrl: res.proof_url
					? buildPaymentProofFileUrl(res.payment_id, res.proof_url)
					: buildPaymentProofFileUrl(res.payment_id)
			};

			clearSelectedFile();
			noteInput = '';
			await loadBill(billDetail.id);
		} catch (error) {
			formError = error instanceof Error ? error.message : 'Gagal mengirim bukti pembayaran.';
		} finally {
			isSubmitting = false;
		}
	}

	async function handleReplaceProof(paymentId: number, event: Event) {
		const input = event.currentTarget as HTMLInputElement;
		const file = input.files?.[0] ?? null;
		input.value = '';
		if (!file || !billDetail) return;

		const err = validateProofFile(file);
		if (err) {
			formError = err;
			return;
		}

		formError = null;
		replaceMessage = null;
		replacingPaymentId = paymentId;
		try {
			const formData = new FormData();
			formData.append('proof', file);
			await apiUpload(`/api/payments/${paymentId}/proof`, formData);
			replaceMessage = `Bukti pembayaran #${paymentId} berhasil diperbarui.`;
			await loadBill(billDetail.id);
		} catch (error) {
			formError = error instanceof Error ? error.message : 'Gagal mengganti bukti pembayaran.';
		} finally {
			replacingPaymentId = null;
		}
	}

	function openProofModal(item: BillPaymentHistoryItem) {
		if (!billDetail) return;
		proofPreviewTarget = {
			paymentId: item.paymentId,
			proofUrl: item.proofUrl ?? null,
			title: `Bukti Pembayaran #${item.paymentId}`,
			subtitle: `${billDetail.billType} • ${formatFullDate(item.paymentDate)}`,
			amount: item.amount,
			paymentMethod: item.paymentMethod,
			status: item.status,
			note: item.note
		};
	}
</script>

<div class="space-y-4">
	<div>
		<a
			href={resolve('/(app)/siswa/bills')}
			class="inline-flex items-center gap-1.5 text-xs font-semibold text-[#1456d6] transition-colors hover:text-[#0f46b3]"
		>
			<ArrowLeft class="h-3.5 w-3.5" />
			<span>Kembali ke tagihan</span>
		</a>
	</div>

	{#if isLoading && !billDetail}
		<div class="rounded-2xl border border-slate-200 bg-white p-8 text-center text-sm text-slate-500">
			Memuat rincian tagihan &amp; metode pembayaran…
		</div>
	{:else if loadError || !billDetail}
		<div
			role="alert"
			class="flex items-center justify-between gap-3 rounded-2xl border border-rose-200 bg-rose-50 p-5 text-sm text-rose-800"
		>
			<span>{loadError ?? 'Tagihan tidak ditemukan.'}</span>
			{#if billId > 0}
				<button
					type="button"
					onclick={() => void loadBill(billId)}
					class="shrink-0 font-bold underline"
				>
					Coba lagi
				</button>
			{/if}
		</div>
	{:else}
		<div>
			<h2 class="text-2xl font-extrabold tracking-tight text-slate-900">Pembayaran tagihan</h2>
			<p class="mt-1 text-xs text-slate-500">
				Tagihan Saya / {billDetail.billType}{billDetail.period ? ` (${billDetail.period})` : ''} /
				Pembayaran
			</p>

			<div class="mt-3 flex flex-wrap items-center gap-2 text-xs font-bold text-[#1456d6]">
				<span>01 Pilih metode</span>
				<span class="text-slate-400">&rarr;</span>
				<span>02 Bayar &amp; unggah bukti</span>
				<span class="text-slate-400">&rarr;</span>
				<span>03 Verifikasi admin</span>
			</div>
		</div>

		{#if billDetail.pendingAmount > 0}
			<div
				class="flex flex-col gap-3 rounded-2xl border border-amber-200 bg-amber-50/80 p-4 text-xs text-amber-900 sm:flex-row sm:items-center sm:justify-between"
			>
				<div class="flex items-start gap-3">
					<div
						class="flex h-8 w-8 shrink-0 items-center justify-center rounded-xl bg-amber-100 text-amber-700"
					>
						<Clock class="h-4 w-4" />
					</div>
					<div>
						<p class="font-bold">Menunggu Verifikasi Admin</p>
						<p class="mt-0.5 leading-relaxed text-amber-800">
							Terdapat pengajuan pembayaran sebesar
							<strong class="tabular-nums">{formatCurrency(billDetail.pendingAmount)}</strong>
							yang sedang diverifikasi Bendahara/Admin.
							{#if availableRemaining > 0}
								Sisa yang masih dapat diajukan saat ini:
								<strong class="tabular-nums">{formatCurrency(availableRemaining)}</strong>.
							{:else}
								Seluruh sisa tagihan sudah tercakup dalam pengajuan pending.
							{/if}
						</p>
					</div>
				</div>

				{#if pendingPayments[0]}
					<button
						type="button"
						onclick={() => openProofModal(pendingPayments[0])}
						class="inline-flex shrink-0 items-center gap-1.5 rounded-xl border border-amber-300 bg-white px-3.5 py-2 font-semibold text-amber-900 transition-colors hover:bg-amber-100/60"
					>
						<Eye class="h-3.5 w-3.5" />
						<span>Lihat Bukti</span>
					</button>
				{/if}
			</div>
		{/if}

		{#if replaceMessage}
			<div
				class="rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-xs font-semibold text-emerald-800"
			>
				{replaceMessage}
			</div>
		{/if}

		<section class="rounded-2xl border border-slate-200/90 bg-white p-6 shadow-xs">
			<div class="flex flex-wrap items-start justify-between gap-3">
				<div>
					<h3 class="text-base font-bold text-slate-900">Bayar Tagihan Sekolah</h3>
					<p class="mt-0.5 text-xs text-slate-500">
						Pilih QRIS atau transfer ke rekening resmi sekolah, lalu unggah bukti pembayaran Anda.
					</p>
				</div>

				<span
					class="inline-flex items-center rounded-lg bg-blue-50 px-3 py-1.5 text-[10.5px] font-bold tracking-wider text-[#1456d6] uppercase"
				>
					VERIFIKASI BENDAHARA
				</span>
			</div>

			<div class="mt-6 grid grid-cols-1 gap-6 lg:grid-cols-12">
				<!-- Left Column: Method Selector + Channel Details + History -->
				<div class="space-y-5 lg:col-span-7">
					<div>
						<h4 class="text-xs font-bold text-slate-900">1. Pilih metode pembayaran</h4>

						<div class="mt-3 grid grid-cols-1 gap-3 sm:grid-cols-2">
							<button
								type="button"
								disabled={qrisChannel ? !qrisChannel.isActive : false}
								onclick={() => selectMethod('qris')}
								class="flex w-full items-start justify-between gap-3 rounded-2xl bg-white p-4 text-left transition-all disabled:cursor-not-allowed disabled:opacity-50 {selectedMethod ===
								'qris'
									? 'border-2 border-[#1d63eb] bg-blue-50/20 shadow-xs'
									: 'border border-slate-200 hover:border-blue-200'}"
							>
								<div class="flex items-start gap-3">
									<div
										class="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl {selectedMethod ===
										'qris'
											? 'bg-[#1456d6] text-white'
											: 'bg-blue-50 text-[#1456d6]'}"
									>
										<QrCode class="h-4.5 w-4.5" />
									</div>
									<div>
										<p class="text-sm font-bold text-slate-900">
											{qrisChannel?.label ?? 'QRIS Sekolah'}
										</p>
										<p class="mt-0.5 text-xs text-slate-500">
											Scan QRIS via m-banking atau e-wallet.
										</p>
									</div>
								</div>

								<span class="shrink-0 text-xs font-bold text-[#1456d6]">
									{#if qrisChannel && !qrisChannel.isActive}
										Nonaktif
									{:else}
										{selectedMethod === 'qris' ? 'Dipilih' : 'Pilih'}
									{/if}
								</span>
							</button>

							<button
								type="button"
								disabled={bankChannel ? !bankChannel.isActive : false}
								onclick={() => selectMethod('bank_transfer')}
								class="flex w-full items-start justify-between gap-3 rounded-2xl bg-white p-4 text-left transition-all disabled:cursor-not-allowed disabled:opacity-50 {selectedMethod ===
								'bank_transfer'
									? 'border-2 border-[#1d63eb] bg-blue-50/20 shadow-xs'
									: 'border border-slate-200 hover:border-blue-200'}"
							>
								<div class="flex items-start gap-3">
									<div
										class="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl {selectedMethod ===
										'bank_transfer'
											? 'bg-[#1456d6] text-white'
											: 'bg-blue-50 text-[#1456d6]'}"
									>
										<Building2 class="h-4.5 w-4.5" />
									</div>
									<div>
										<p class="text-sm font-bold text-slate-900">
											{bankChannel?.label ?? 'Transfer Rekening Sekolah'}
										</p>
										<p class="mt-0.5 text-xs text-slate-500">
											Transfer via ATM, mobile banking, atau teller.
										</p>
									</div>
								</div>

								<span class="shrink-0 text-xs font-bold text-[#1456d6]">
									{#if bankChannel && !bankChannel.isActive}
										Nonaktif
									{:else}
										{selectedMethod === 'bank_transfer' ? 'Dipilih' : 'Pilih'}
									{/if}
								</span>
							</button>
						</div>
					</div>

					<!-- Selected Method Payment Destination Details -->
					{#if activeChannel}
						<div class="rounded-2xl border border-blue-200/80 bg-blue-50/40 p-5">
							<h4 class="text-xs font-bold text-[#1456d6]">
								2. Informasi Tujuan Pembayaran ({activeChannel.label})
							</h4>

							{#if activeChannel.method === 'qris'}
								<div class="mt-4 flex flex-col items-center gap-4 sm:flex-row sm:items-start">
									<div
										class="flex h-52 w-52 shrink-0 items-center justify-center overflow-hidden rounded-2xl border border-slate-200 bg-white p-2.5 shadow-2xs"
									>
										{#if qrisImgSrc && !qrisImgError}
											<img
												src={qrisImgSrc}
												alt="QRIS {activeChannel.accountHolder ?? 'Sekolah'}"
												onerror={() => (qrisImgError = true)}
												class="h-full w-full object-contain"
											/>
										{:else}
											<div class="flex flex-col items-center justify-center p-3 text-center">
												<QrCode class="h-12 w-12 text-slate-300" />
												<p class="mt-2 text-[11px] font-medium text-slate-500">
													Gambar QRIS belum tersedia. Hubungi bendahara sekolah.
												</p>
											</div>
										{/if}
									</div>

									<div class="flex-1 space-y-2.5 text-xs">
										<div>
											<p class="text-slate-500">Nama Penerima / Merchant</p>
											<p class="mt-0.5 text-sm font-bold text-slate-900">
												{activeChannel.accountHolder || 'SMKN 4 Bojonegoro'}
											</p>
										</div>

										{#if activeChannel.instructions}
											<div class="rounded-xl border border-slate-200/80 bg-white/90 p-3 text-slate-600">
												<p class="font-semibold text-slate-800">Petunjuk Pembayaran:</p>
												<p class="mt-1 leading-relaxed whitespace-pre-line">
													{activeChannel.instructions}
												</p>
											</div>
										{/if}
									</div>
								</div>
							{:else}
								<div class="mt-4 space-y-3 text-xs">
									<div class="rounded-xl border border-slate-200/80 bg-white p-4">
										<div class="flex flex-wrap items-center justify-between gap-2">
											<div>
												<p class="text-[11px] font-semibold text-slate-500">Bank Tujuan</p>
												<p class="mt-0.5 text-sm font-bold text-slate-900">
													{activeChannel.bankName || '-'}
												</p>
											</div>
											<span
												class="rounded-lg bg-slate-100 px-2.5 py-1 text-[11px] font-semibold text-slate-700"
											>
												Transfer Bank
											</span>
										</div>

										<div
											class="mt-3 flex flex-wrap items-center justify-between gap-2 rounded-xl bg-slate-50 px-3.5 py-2.5"
										>
											<div>
												<p class="text-[11px] text-slate-500">Nomor Rekening</p>
												<p class="mt-0.5 text-base font-extrabold tracking-wide text-[#1456d6] tabular-nums">
													{activeChannel.accountNumber || '-'}
												</p>
											</div>

											{#if activeChannel.accountNumber}
												<button
													type="button"
													onclick={() => copyAccountNumber(activeChannel.accountNumber ?? '')}
													class="inline-flex items-center gap-1.5 rounded-lg border border-blue-200 bg-white px-3 py-1.5 text-xs font-semibold text-[#1456d6] transition-colors hover:bg-blue-50"
												>
													{#if copiedAccount}
														<Check class="h-3.5 w-3.5 text-emerald-600" />
														<span class="text-emerald-700">Tersalin</span>
													{:else}
														<Copy class="h-3.5 w-3.5" />
														<span>Salin</span>
													{/if}
												</button>
											{/if}
										</div>

										<div class="mt-3">
											<p class="text-[11px] text-slate-500">Atas Nama</p>
											<p class="mt-0.5 font-bold text-slate-900">
												{activeChannel.accountHolder || 'Bendahara SMKN 4 Bojonegoro'}
											</p>
										</div>
									</div>

									{#if activeChannel.instructions}
										<div class="rounded-xl border border-slate-200/80 bg-white/90 p-3 text-slate-600">
											<p class="font-semibold text-slate-800">Petunjuk Transfer:</p>
											<p class="mt-1 leading-relaxed whitespace-pre-line">
												{activeChannel.instructions}
											</p>
										</div>
									{/if}
								</div>
							{/if}
						</div>
					{/if}

					<!-- Bill Payment History -->
					{#if billDetail.paymentHistory.length > 0}
						<div class="rounded-2xl border border-slate-200/80 bg-slate-50/70 p-4">
							<h5 class="text-xs font-bold text-slate-800">Riwayat Pembayaran Tagihan Ini</h5>
							<ul class="mt-3 space-y-2.5">
								{#each billDetail.paymentHistory as item (item.paymentId)}
									{@const statusCfg = getPaymentStatusConfig(item.status)}
									<li
										class="rounded-xl border border-slate-200/80 bg-white p-3.5 text-xs shadow-2xs"
									>
										<div class="flex flex-wrap items-start justify-between gap-2">
											<div class="space-y-1">
												<div class="flex flex-wrap items-center gap-2">
													<StatusBadge variant={statusCfg.variant}>{statusCfg.label}</StatusBadge>
													<span
														class="rounded-md bg-slate-100 px-2 py-0.5 text-[11px] font-semibold text-slate-700"
													>
														{formatPaymentMethod(item.paymentMethod)}
													</span>
													{#if item.receiptCode}
														<span class="font-semibold text-[#1456d6] tabular-nums">
															{item.receiptCode}
														</span>
													{/if}
												</div>
												<p class="text-slate-600">
													{formatFullDate(item.paymentDate)}
													{#if item.verifiedByName}
														&bull; Verifikator: {item.verifiedByName}
													{/if}
												</p>
												{#if item.note}
													<p class="text-[11.5px] text-slate-500">Catatan: {item.note}</p>
												{/if}
											</div>

											<div class="flex flex-col items-end gap-2">
												<span
													class="text-sm font-extrabold tabular-nums {item.status === 'rejected'
														? 'text-rose-600 line-through'
														: item.status === 'pending'
															? 'text-amber-700'
															: 'text-emerald-700'}"
												>
													{formatCurrency(item.amount)}
												</span>

												<div class="flex flex-wrap items-center gap-1.5">
													{#if item.hasProof || item.proofUrl}
														<button
															type="button"
															onclick={() => openProofModal(item)}
															class="inline-flex items-center gap-1 rounded-lg border border-blue-200 bg-blue-50/70 px-2.5 py-1 text-[11px] font-semibold text-[#1456d6] transition-colors hover:bg-blue-100/70"
														>
															<Eye class="h-3 w-3" />
															<span>Lihat Bukti</span>
														</button>
													{/if}

													{#if item.status === 'pending'}
														<label
															class="inline-flex cursor-pointer items-center gap-1 rounded-lg border border-slate-200 bg-white px-2.5 py-1 text-[11px] font-semibold text-slate-700 transition-colors hover:bg-slate-50"
														>
															<RefreshCw
																class="h-3 w-3 {replacingPaymentId === item.paymentId
																	? 'animate-spin'
																	: ''}"
															/>
															<span>
																{replacingPaymentId === item.paymentId
																	? 'Mengunggah…'
																	: 'Ganti Bukti'}
															</span>
															<input
																type="file"
																accept="image/jpeg,image/png,image/webp,application/pdf"
																disabled={replacingPaymentId === item.paymentId}
																onchange={(e) => void handleReplaceProof(item.paymentId, e)}
																class="sr-only"
															/>
														</label>
													{/if}
												</div>
											</div>
										</div>
									</li>
								{/each}
							</ul>
						</div>
					{/if}
				</div>

				<!-- Right Column: Summary & Upload Proof Form -->
				<div class="lg:col-span-5">
					<div class="rounded-2xl border border-slate-200/80 bg-slate-50/80 p-5">
						<h4 class="text-xs font-bold text-slate-900">3. Unggah Bukti Pembayaran</h4>

						<div class="mt-3">
							<p class="text-[15px] font-bold text-slate-900">
								{billDetail.billType}{billDetail.period ? ` (${billDetail.period})` : ''}
							</p>
							<p class="mt-0.5 text-xs text-slate-500">
								{studentName} &bull; NISN {studentNis}
							</p>
						</div>

						<div class="mt-4 space-y-2 border-b border-slate-200/80 pb-3.5 text-xs">
							<div class="flex items-center justify-between gap-2">
								<span class="text-slate-500">Total tagihan</span>
								<span class="font-semibold text-slate-800 tabular-nums">
									{formatCurrency(billDetail.totalAmount)}
								</span>
							</div>
							<div class="flex items-center justify-between gap-2">
								<span class="text-slate-500">Sudah terverifikasi</span>
								<span class="font-semibold text-emerald-700 tabular-nums">
									{formatCurrency(billDetail.paidAmount)}
								</span>
							</div>
							{#if billDetail.pendingAmount > 0}
								<div class="flex items-center justify-between gap-2">
									<span class="text-amber-700">Menunggu verifikasi</span>
									<span class="font-semibold text-amber-700 tabular-nums">
										{formatCurrency(billDetail.pendingAmount)}
									</span>
								</div>
							{/if}
						</div>

						<div class="mt-3.5 flex items-center justify-between gap-2">
							<span class="text-xs font-bold text-[#1456d6]">Sisa dapat dibayar</span>
							<span class="text-lg font-extrabold text-[#1456d6] tabular-nums">
								{formatCurrency(availableRemaining)}
							</span>
						</div>

						<div class="mt-2.5 flex items-center justify-between gap-2 text-xs">
							<span class="text-slate-500">Metode dipilih</span>
							<span class="font-bold text-[#1456d6]">{methodLabel}</span>
						</div>

						{#if billDetail.remainingAmount <= 0}
							<div
								class="mt-5 rounded-xl border border-emerald-200 bg-emerald-50 p-4 text-xs font-medium text-emerald-800"
							>
								Tagihan ini sudah <strong>Lunas</strong> sepenuhnya. Anda dapat melihat dan mengunduh
								kuitansi pada halaman Tagihan Saya atau Riwayat Pembayaran.
							</div>
						{:else if availableRemaining <= 0}
							<div
								class="mt-5 rounded-xl border border-amber-200 bg-amber-50 p-4 text-xs text-amber-900"
							>
								<p class="font-bold">Seluruh Sisa Sedang Diverifikasi</p>
								<p class="mt-1 leading-relaxed text-amber-800">
									Pembayaran Anda sedang menunggu persetujuan Bendahara/Admin. Jika perlu memperbaiki
									bukti pembayaran, gunakan tombol <strong>Ganti Bukti</strong> pada riwayat di
									samping.
								</p>
							</div>
						{:else}
							<form onsubmit={handleSubmit} class="mt-5 space-y-4">
								<div>
									<label for="siswa-payment-amount" class="block text-xs font-bold text-slate-800">
										Nominal Pembayaran (Rp)
									</label>
									<input
										id="siswa-payment-amount"
										type="number"
										min="1"
										max={availableRemaining}
										step="1"
										bind:value={amountInput}
										required
										class="mt-1.5 block w-full rounded-xl border-slate-200 bg-white px-3.5 py-2.5 text-sm font-semibold text-slate-900 tabular-nums shadow-2xs focus:border-[#1456d6] focus:ring-[#1456d6]"
									/>
									<p class="mt-1 text-[11px] text-slate-500">
										Maksimal {formatCurrency(availableRemaining)} (boleh cicilan).
									</p>
								</div>

								<div>
									<label for="siswa-payment-proof" class="block text-xs font-bold text-slate-800">
										Bukti Pembayaran <span class="text-rose-600">*</span>
									</label>

									{#if !selectedFile}
										<label
											for="siswa-payment-proof"
											class="mt-1.5 flex cursor-pointer flex-col items-center justify-center rounded-xl border-2 border-dashed border-slate-300 bg-white px-4 py-5 text-center transition-colors hover:border-[#1456d6] hover:bg-blue-50/30"
										>
											<Upload class="h-6 w-6 text-[#1456d6]" />
											<span class="mt-2 text-xs font-semibold text-slate-800">
												Pilih file bukti transfer / QRIS
											</span>
											<span class="mt-0.5 text-[11px] text-slate-500">
												JPG, PNG, WEBP, atau PDF (Maks. 5 MB)
											</span>
										</label>
									{:else}
										<div class="mt-1.5 rounded-xl border border-slate-200 bg-white p-3">
											{#if filePreviewUrl}
												<img
													src={filePreviewUrl}
													alt="Pratinjau bukti pembayaran"
													class="mb-2.5 max-h-44 w-full rounded-lg bg-slate-100 object-contain"
												/>
											{/if}
											<div class="flex items-center justify-between gap-2">
												<div class="flex min-w-0 items-center gap-2">
													{#if selectedFile.type === 'application/pdf'}
														<FileText class="h-4 w-4 shrink-0 text-rose-600" />
													{:else}
														<ImageIcon class="h-4 w-4 shrink-0 text-[#1456d6]" />
													{/if}
													<div class="min-w-0">
														<p class="truncate text-xs font-semibold text-slate-800">
															{selectedFile.name}
														</p>
														<p class="text-[11px] text-slate-500">
															{formatFileSize(selectedFile.size)}
														</p>
													</div>
												</div>

												<button
													type="button"
													onclick={clearSelectedFile}
													aria-label="Hapus file terpilih"
													class="rounded-lg p-1 text-slate-400 transition-colors hover:bg-slate-100 hover:text-rose-600"
												>
													<X class="h-4 w-4" />
												</button>
											</div>
										</div>
									{/if}

									<input
										bind:this={fileInputEl}
										id="siswa-payment-proof"
										type="file"
										accept="image/jpeg,image/png,image/webp,application/pdf"
										onchange={handleFileChange}
										class="sr-only"
									/>
								</div>

								<div>
									<label for="siswa-payment-note" class="block text-xs font-bold text-slate-800">
										Catatan (Opsional)
									</label>
									<textarea
										id="siswa-payment-note"
										rows="2"
										maxlength="255"
										bind:value={noteInput}
										placeholder="Contoh: Transfer via m-banking BCA a.n. Orang Tua"
										class="mt-1.5 block w-full rounded-xl border-slate-200 bg-white px-3.5 py-2 text-xs text-slate-900 placeholder:text-slate-400 focus:border-[#1456d6] focus:ring-[#1456d6]"
									></textarea>
								</div>

								{#if formError}
									<div
										role="alert"
										class="rounded-xl border border-rose-200 bg-rose-50 px-3.5 py-2.5 text-xs font-medium text-rose-700"
									>
										{formError}
									</div>
								{/if}

								<button
									type="submit"
									disabled={isSubmitting || (activeChannel ? !activeChannel.isActive : false)}
									class="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-[#1456d6] px-4 py-3 text-[13px] font-semibold text-white shadow-xs transition-colors hover:bg-[#0f46b3] disabled:cursor-not-allowed disabled:opacity-50"
								>
									<Upload class="h-4 w-4" />
									<span>{isSubmitting ? 'Mengirim Bukti…' : 'Kirim Bukti Pembayaran'}</span>
								</button>
							</form>
						{/if}
					</div>
				</div>
			</div>

			<div class="mt-6 rounded-xl bg-slate-50 px-4 py-3 text-xs text-slate-500">
				Pastikan nominal transfer sesuai dan bukti pembayaran terbaca jelas. Status tagihan akan
				berubah otomatis setelah disetujui oleh Bendahara/Admin sekolah.
			</div>
		</section>
	{/if}
</div>

{#if billDetail}
	<PaymentConfirmationModal
		open={confirmModalData.open}
		billType={billDetail.billType}
		{studentName}
		nis={studentNis}
		amount={confirmModalData.amount}
		paymentMethodLabel={confirmModalData.methodLabel}
		paymentDate={confirmModalData.paymentDate}
		note={confirmModalData.note}
		proofFileUrl={confirmModalData.proofFileUrl}
		onClose={() => (confirmModalData = { ...confirmModalData, open: false })}
	/>
{/if}

<PaymentProofModal
	open={Boolean(proofPreviewTarget)}
	paymentId={proofPreviewTarget?.paymentId ?? null}
	proofUrl={proofPreviewTarget?.proofUrl ?? null}
	title={proofPreviewTarget?.title}
	subtitle={proofPreviewTarget?.subtitle}
	amount={proofPreviewTarget?.amount}
	paymentMethod={proofPreviewTarget?.paymentMethod}
	status={proofPreviewTarget?.status}
	note={proofPreviewTarget?.note}
	onClose={() => (proofPreviewTarget = null)}
/>
