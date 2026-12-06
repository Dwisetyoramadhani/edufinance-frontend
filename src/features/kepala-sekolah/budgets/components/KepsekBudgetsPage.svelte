<script lang="ts">
	import BudgetApprovalList from './BudgetApprovalList.svelte';
	import BudgetDetailView from './BudgetDetailView.svelte';
	import {
		AVAILABLE_CASH_BALANCE,
		KEPSEK_APPROVAL_UNITS,
		KEPSEK_PROPOSALS_MOCK
	} from '../api/getPendingBudgets.mock';
	import type { ApprovalProposal, ApprovalStatus } from '../types/approval-decision.type';

	interface Props {
		initialSelectedId?: number | null;
	}

	let { initialSelectedId = null }: Props = $props();

	let proposals = $state<ApprovalProposal[]>(structuredClone(KEPSEK_PROPOSALS_MOCK));
	let filterStatus = $state<'all' | ApprovalStatus>('all');
	let filterUnit = $state<string>('all');
	let selectedId = $state<number | null>(101);
	let toastMessage = $state<string | null>(null);

	$effect(() => {
		if (initialSelectedId) {
			selectedId = initialSelectedId;
		}
	});

	let pendingCount = $derived(proposals.filter((p) => p.status === 'pending').length);

	let filteredProposals = $derived.by(() => {
		return proposals.filter((p) => {
			const matchesStatus = filterStatus === 'all' || p.status === filterStatus;
			const matchesUnit = filterUnit === 'all' || p.unitShort === filterUnit;
			return matchesStatus && matchesUnit;
		});
	});

	let selectedProposal = $derived(proposals.find((p) => p.id === selectedId) ?? null);

	function showToast(msg: string) {
		toastMessage = msg;
		setTimeout(() => {
			if (toastMessage === msg) toastMessage = null;
		}, 3500);
	}

	function handleDecide(id: number, decision: 'approved' | 'rejected', note: string) {
		const idx = proposals.findIndex((p) => p.id === id);
		if (idx === -1) return;

		const target = proposals[idx];
		proposals[idx] = {
			...target,
			status: decision,
			decisionDate: '12 Mei 2026',
			decisionNote: note.trim() || undefined
		};

		showToast(
			decision === 'approved'
				? `Anggaran "${target.activityName}" resmi disetujui dan dicatat ke audit log.`
				: `Anggaran "${target.activityName}" ditolak / dikembalikan untuk revisi.`
		);
	}
</script>

<div class="space-y-5">
	{#if toastMessage}
		<div
			class="rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-xs font-semibold text-emerald-800 shadow-2xs"
		>
			{toastMessage}
		</div>
	{/if}

	<!-- Row 1: Filter Bar -->
	<section class="rounded-2xl border border-slate-200/90 bg-white p-5 shadow-xs">
		<div class="flex flex-wrap items-center gap-4">
			<div class="flex items-center gap-2.5">
				<label for="kepsek-status-filter" class="text-xs font-bold text-slate-800">
					Filter Status:
				</label>
				<select
					id="kepsek-status-filter"
					bind:value={filterStatus}
					class="rounded-full border-slate-200 bg-white py-2 pr-9 pl-4 text-xs font-medium text-slate-800 focus:border-[#1456d6] focus:ring-[#1456d6]"
				>
					<option value="all">Menunggu Persetujuan ({pendingCount})</option>
					<option value="pending">Hanya Menunggu ({pendingCount})</option>
					<option value="approved">Disetujui</option>
					<option value="rejected">Ditolak / Revisi</option>
				</select>
			</div>

			<div class="flex items-center gap-2.5">
				<label for="kepsek-unit-filter" class="text-xs font-bold text-slate-800">
					Unit Pengusul:
				</label>
				<select
					id="kepsek-unit-filter"
					bind:value={filterUnit}
					class="rounded-full border-slate-200 bg-white py-2 pr-9 pl-4 text-xs font-medium text-slate-800 focus:border-[#1456d6] focus:ring-[#1456d6]"
				>
					<option value="all">Semua Unit</option>
					{#each KEPSEK_APPROVAL_UNITS as unit (unit)}
						<option value={unit}>{unit}</option>
					{/each}
				</select>
			</div>
		</div>

		<p class="mt-3 text-xs text-slate-500">
			Hanya Kepala Sekolah yang dapat mengesahkan ajuan anggaran.
		</p>
	</section>

	<!-- Row 2: 2-Column Split -->
	<section class="grid grid-cols-1 items-start gap-5 lg:grid-cols-12">
		<div class="lg:col-span-5">
			<BudgetApprovalList
				proposals={filteredProposals}
				{selectedId}
				onSelect={(p) => (selectedId = p.id)}
			/>
		</div>

		<div class="lg:col-span-7">
			<BudgetDetailView
				proposal={selectedProposal}
				availableCashBalance={AVAILABLE_CASH_BALANCE}
				onDecide={handleDecide}
			/>
		</div>
	</section>
</div>
