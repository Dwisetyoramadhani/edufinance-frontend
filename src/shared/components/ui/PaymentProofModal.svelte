<script lang="ts">
	import type { Snippet } from 'svelte';
	import { X, ExternalLink, Download, FileText, Image as ImageIcon } from 'lucide-svelte';
	import { apiGet } from '$shared/lib/api-client';
	import StatusBadge from '$shared/components/ui/StatusBadge.svelte';
	import { formatCurrency } from '$shared/utils/format-currency';
	import {
		buildPaymentProofFileUrl,
		formatPaymentMethod,
		getPaymentStatusConfig
	} from '$shared/utils/payment-helpers';
	import type { PaymentVerificationStatus } from '$shared/types/bill.type';

	interface Props {
		open: boolean;
		paymentId: number | null;
		proofUrl?: string | null;
		title?: string;
		subtitle?: string;
		amount?: number;
		paymentMethod?: string;
		status?: PaymentVerificationStatus;
		note?: string | null;
		onClose: () => void;
		footerActions?: Snippet;
	}

	let {
		open,
		paymentId,
		proofUrl = null,
		title = 'Bukti Pembayaran',
		subtitle = '',
		amount,
		paymentMethod,
		status,
		note = null,
		onClose,
		footerActions
	}: Props = $props();

	interface BackendProofMeta {
		payment_id?: number;
		proof_url?: string | null;
		proof_mime_type?: string | null;
		mime_type?: string | null;
		file_name?: string | null;
		original_name?: string | null;
		note?: string | null;
	}

	let meta = $state<BackendProofMeta | null>(null);
	let loadingMeta = $state(false);
	let imageLoadFailed = $state(false);
	let requestCounter = 0;

	$effect(() => {
		if (!open || !paymentId) {
			meta = null;
			loadingMeta = false;
			imageLoadFailed = false;
			return;
		}
		const reqId = ++requestCounter;
		loadingMeta = true;
		imageLoadFailed = false;
		void apiGet<BackendProofMeta>(`/api/payments/${paymentId}/proof`)
			.then((res) => {
				if (reqId === requestCounter) {
					meta = res;
				}
			})
			.catch(() => {
				if (reqId === requestCounter) {
					meta = null;
				}
			})
			.finally(() => {
				if (reqId === requestCounter) {
					loadingMeta = false;
				}
			});
	});

	let resolvedFileUrl = $derived(
		paymentId ? buildPaymentProofFileUrl(paymentId, meta?.proof_url ?? proofUrl) : ''
	);

	let mimeType = $derived((meta?.proof_mime_type ?? meta?.mime_type ?? '').toLowerCase());
	let isPdf = $derived(
		mimeType === 'application/pdf' ||
			(meta?.file_name ?? meta?.original_name ?? '').toLowerCase().endsWith('.pdf') ||
			resolvedFileUrl.toLowerCase().endsWith('.pdf')
	);
	let statusCfg = $derived(status ? getPaymentStatusConfig(status) : null);
	let displayNote = $derived(note ?? meta?.note ?? null);
</script>

{#if open && paymentId}
	<div
		class="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/60 p-4 backdrop-blur-[1px]"
		role="dialog"
		aria-modal="true"
		aria-labelledby="payment-proof-modal-title"
	>
		<div
			class="flex max-h-[90vh] w-full max-w-2xl flex-col overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-xl"
		>
			<div class="flex items-start justify-between gap-3 border-b border-slate-200/80 px-6 py-4">
				<div class="flex items-start gap-3">
					<div
						class="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-blue-50 text-[#1456d6]"
					>
						{#if isPdf}
							<FileText class="h-4.5 w-4.5" />
						{:else}
							<ImageIcon class="h-4.5 w-4.5" />
						{/if}
					</div>
					<div>
						<div class="flex flex-wrap items-center gap-2">
							<h2 id="payment-proof-modal-title" class="text-base font-bold text-slate-900">
								{title}
							</h2>
							{#if statusCfg}
								<StatusBadge variant={statusCfg.variant}>{statusCfg.label}</StatusBadge>
							{/if}
						</div>
						{#if subtitle}
							<p class="mt-0.5 text-xs text-slate-500">{subtitle}</p>
						{/if}
					</div>
				</div>

				<button
					type="button"
					onclick={onClose}
					aria-label="Tutup pratinjau bukti pembayaran"
					class="rounded-lg p-1.5 text-slate-400 transition-colors hover:bg-slate-100 hover:text-slate-700"
				>
					<X class="h-4 w-4" />
				</button>
			</div>

			<div class="flex-1 space-y-4 overflow-y-auto p-6">
				{#if amount !== undefined || paymentMethod || displayNote}
					<div
						class="grid grid-cols-1 gap-3 rounded-xl border border-slate-200/80 bg-slate-50/80 p-3.5 text-xs sm:grid-cols-3"
					>
						{#if amount !== undefined}
							<div>
								<p class="text-slate-500">Nominal Pembayaran</p>
								<p class="mt-0.5 text-sm font-extrabold text-[#1456d6] tabular-nums">
									{formatCurrency(amount)}
								</p>
							</div>
						{/if}
						{#if paymentMethod}
							<div>
								<p class="text-slate-500">Metode Pembayaran</p>
								<p class="mt-0.5 font-semibold text-slate-900">
									{formatPaymentMethod(paymentMethod)}
								</p>
							</div>
						{/if}
						{#if displayNote}
							<div class="sm:col-span-3">
								<p class="text-slate-500">Catatan</p>
								<p class="mt-0.5 font-medium text-slate-800">{displayNote}</p>
							</div>
						{/if}
					</div>
				{/if}

				<div class="overflow-hidden rounded-xl border border-slate-200 bg-slate-50">
					{#if loadingMeta}
						<div class="flex h-64 items-center justify-center text-xs text-slate-500">
							Memuat pratinjau bukti pembayaran…
						</div>
					{:else if isPdf || imageLoadFailed}
						<div class="flex flex-col">
							<iframe
								src={resolvedFileUrl}
								title="Pratinjau dokumen bukti pembayaran"
								class="h-[420px] w-full bg-white"
							></iframe>
							<div
								class="flex items-center justify-between border-t border-slate-200 bg-slate-50 px-4 py-2 text-[11.5px] text-slate-500"
							>
								<span>Jika pratinjau tidak tampil, buka file di tab baru.</span>
								<!-- eslint-disable-next-line svelte/no-navigation-without-resolve -->
								<a
									href={resolvedFileUrl}
									target="_blank"
									rel="external noopener noreferrer"
									class="inline-flex items-center gap-1 font-semibold text-[#1456d6] hover:underline"
								>
									<span>Buka PDF</span>
									<ExternalLink class="h-3.5 w-3.5" />
								</a>
							</div>
						</div>
					{:else}
						<div class="flex max-h-[460px] items-center justify-center bg-slate-100/80 p-3">
							<img
								src={resolvedFileUrl}
								alt="Bukti pembayaran"
								onerror={() => (imageLoadFailed = true)}
								class="max-h-[430px] w-auto rounded-lg object-contain shadow-xs"
							/>
						</div>
					{/if}
				</div>
			</div>

			<div
				class="flex flex-wrap items-center justify-between gap-2.5 border-t border-slate-200/80 bg-slate-50/70 px-6 py-4"
			>
				<!-- eslint-disable-next-line svelte/no-navigation-without-resolve -->
				<a
					href={resolvedFileUrl}
					target="_blank"
					rel="external noopener noreferrer"
					class="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3.5 py-2 text-xs font-semibold text-slate-700 transition-colors hover:bg-slate-50"
				>
					<Download class="h-3.5 w-3.5" />
					<span>Buka / Unduh File</span>
				</a>

				<div class="flex items-center gap-2">
					{#if footerActions}
						{@render footerActions()}
					{/if}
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
	</div>
{/if}
