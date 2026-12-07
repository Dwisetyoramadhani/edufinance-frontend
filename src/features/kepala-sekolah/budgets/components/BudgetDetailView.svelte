<script lang="ts">
	import { X, CheckCircle2 } from 'lucide-svelte';
	import StatusBadge from '$shared/components/ui/StatusBadge.svelte';
	import { formatCurrency } from '$shared/utils/format-currency';
	import type { ApprovalProposal, ApprovalStatus } from '../types/approval-decision.type';

	interface Props {
		proposal: ApprovalProposal | null;
		availableCashBalance: number;
		onDecide: (id: number, decision: 'approved' | 'rejected', note: string) => Promise<void>;
	}

	let { proposal, availableCashBalance, onDecide }: Props = $props();

	let decisionNote = $state('');
	let isSubmitting = $state(false);
	let errorMsg = $state<string | null>(null);

	$effect(() => {
		if (proposal) {
			decisionNote = '';
			errorMsg = null;
		}
	});

	let isCashSufficient = $derived(
		proposal ? availableCashBalance >= proposal.proposedAmount : true
	);

	const statusBadge: Record<
		ApprovalStatus,
		{ label: string; variant: 'warning' | 'success' | 'danger' }
	> = {
		pending: { label: 'Menunggu Persetujuan', variant: 'warning' },
		approved: { label: 'Disetujui', variant: 'success' },
		rejected: { label: 'Ditolak / Revisi', variant: 'danger' }
	};

	async function submitDecision(decision: 'approved' | 'rejected') {
		if (!proposal || isSubmitting) return;
		isSubmitting = true;
		errorMsg = null;
		try {
			await onDecide(proposal.id, decision, decisionNote);
		} catch (error) {
			errorMsg = error instanceof Error ? error.message : 'Gagal menyimpan keputusan anggaran.';
		} finally {
			isSubmitting = false;
		}
	}
</script>

<div class="flex flex-col rounded-2xl border border-slate-200/90 bg-white p-6 shadow-xs">
	{#if !proposal}
		<div class="flex flex-1 flex-col items-center justify-center py-16 text-center">
			<p class="text-sm font-semibold text-slate-700">Belum Ada Ajuan Dipilih</p>
			<p class="mt-1 text-xs text-slate-500">
				Pilih salah satu ajuan anggaran di sebelah kiri untuk meninjau rincian dan memberikan
				keputusan.
			</p>
		</div>
	{:else}
		{@const badge = statusBadge[proposal.status]}

		<!-- Header -->
		<div>
			<div class="flex flex-wrap items-center gap-2.5">
				<h2 class="text-lg font-bold tracking-tight text-slate-900">{proposal.activityName}</h2>
				<StatusBadge variant={badge.variant}>{badge.label}</StatusBadge>
			</div>

			<p class="mt-1 text-xs text-slate-500">
				Diajukan oleh Admin: {proposal.proposerName} &bull; Unit Pengusul: {proposal.unitName}
			</p>

			<div class="mt-4">
				<p class="text-[11.5px] font-medium text-slate-500">Total Usulan</p>
				<p class="mt-0.5 text-2xl font-extrabold tracking-tight text-[#1456d6] tabular-nums">
					{formatCurrency(proposal.proposedAmount)}
				</p>
			</div>
		</div>

		<!-- Rincian Kebutuhan Table -->
		<div class="mt-5 overflow-hidden rounded-xl border border-slate-200/90">
			<div class="overflow-x-auto">
				<table class="min-w-full divide-y divide-slate-200/80 text-left">
					<thead class="bg-slate-50/90">
						<tr>
							<th class="px-4 py-3 text-[11.5px] font-semibold text-slate-600">
								Rincian Kebutuhan
							</th>
							<th class="px-4 py-3 text-[11.5px] font-semibold text-slate-600">Keterangan</th>
							<th class="px-4 py-3 text-right text-[11.5px] font-semibold text-slate-600">
								Alokasi Usulan
							</th>
						</tr>
					</thead>
					<tbody class="divide-y divide-slate-100 bg-white text-[13px]">
						{#each proposal.items as item (item.id)}
							<tr class="hover:bg-slate-50/60">
								<td class="px-4 py-3.5 font-semibold text-slate-900">{item.name}</td>
								<td class="px-4 py-3.5 text-xs text-slate-500">{item.description}</td>
								<td
									class="px-4 py-3.5 text-right font-semibold whitespace-nowrap text-slate-800 tabular-nums"
								>
									{formatCurrency(item.allocatedAmount)}
								</td>
							</tr>
						{/each}
					</tbody>
					<tfoot class="border-t border-slate-200/90 bg-slate-50/70 text-[13px] font-bold">
						<tr>
							<td colspan="2" class="px-4 py-3.5 text-slate-900">Total Pengajuan Anggaran</td>
							<td class="px-4 py-3.5 text-right whitespace-nowrap text-[#1456d6] tabular-nums">
								{formatCurrency(proposal.proposedAmount)}
							</td>
						</tr>
					</tfoot>
				</table>
			</div>
		</div>

		<!-- Decision Area -->
		{#if proposal.status === 'pending'}
			<div class="mt-5">
				<label for="kepsek-decision-note" class="block text-xs font-bold text-slate-800">
					Catatan Keputusan Kepala Sekolah (Opsional)
				</label>
				<textarea
					id="kepsek-decision-note"
					rows="3"
					bind:value={decisionNote}
					placeholder="Tambahkan arahan atau alasan apabila meminta revisi..."
					class="mt-1.5 block w-full rounded-xl border-slate-200 bg-white px-3.5 py-2.5 text-xs text-slate-800 placeholder:text-slate-400 focus:border-[#1456d6] focus:ring-[#1456d6]"
				></textarea>

				<p
					class="mt-3 text-xs font-medium {isCashSufficient
						? 'text-slate-600'
						: 'text-rose-600'}"
				>
					Saldo kas tersedia: <strong class="text-slate-900 tabular-nums"
						>{formatCurrency(availableCashBalance)}</strong
					>
					({isCashSufficient ? 'mencukupi' : 'tidak mencukupi'}).
				</p>

				{#if errorMsg}
					<p class="mt-2.5 rounded-xl bg-rose-50 px-3 py-2 text-xs font-medium text-rose-700">
						{errorMsg}
					</p>
				{/if}

				<div class="mt-3.5 flex flex-wrap items-center gap-3">
					<button
						type="button"
						disabled={isSubmitting}
						onclick={() => void submitDecision('rejected')}
						class="inline-flex items-center justify-center gap-1.5 rounded-xl bg-rose-100/90 px-4 py-2.5 text-[13px] font-semibold text-rose-700 transition-colors hover:bg-rose-200/80 disabled:opacity-50"
					>
						<X class="h-4 w-4 shrink-0" />
						<span>{isSubmitting ? 'Memproses…' : 'Tolak / Revisi'}</span>
					</button>

					<button
						type="button"
						disabled={isSubmitting}
						onclick={() => void submitDecision('approved')}
						class="inline-flex items-center justify-center gap-2 rounded-xl bg-[#1456d6] px-5 py-2.5 text-[13px] font-semibold text-white shadow-xs transition-colors hover:bg-[#0f46b3] disabled:opacity-50"
					>
						<CheckCircle2 class="h-4 w-4 shrink-0" />
						<span>{isSubmitting ? 'Memproses…' : 'Setujui Anggaran'}</span>
					</button>
				</div>
			</div>
		{:else}
			<div
				class="mt-5 rounded-xl border p-4 text-xs {proposal.status === 'approved'
					? 'border-emerald-200 bg-emerald-50/70 text-emerald-900'
					: 'border-rose-200 bg-rose-50/70 text-rose-900'}"
			>
				<p class="font-bold">
					{proposal.status === 'approved'
						? `Anggaran Disetujui${proposal.decisionDate ? ` pada ${proposal.decisionDate}` : ''}`
						: `Anggaran Ditolak / Perlu Revisi${proposal.decisionDate ? ` (${proposal.decisionDate})` : ''}`}
				</p>
				{#if proposal.decisionNote}
					<p class="mt-1 leading-relaxed opacity-90">Catatan: {proposal.decisionNote}</p>
				{/if}
			</div>
		{/if}
	{/if}
</div>
