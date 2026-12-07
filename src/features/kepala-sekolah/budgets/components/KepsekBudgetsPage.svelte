<script lang="ts">
	import { onMount } from 'svelte';
	import { invalidateAll } from '$app/navigation';
	import { apiGet, apiSend } from '$shared/lib/api-client';
	import { formatCurrency } from '$shared/utils/format-currency';
	import { formatFullDate } from '$shared/utils/format-date';
	import { getCurrentPeriod } from '$shared/utils/period-options';
	import BudgetApprovalList from './BudgetApprovalList.svelte';
	import BudgetDetailView from './BudgetDetailView.svelte';
	import type { ApprovalProposal, ApprovalStatus } from '../types/approval-decision.type';

	interface Props {
		initialSelectedId?: number | null;
	}

	let { initialSelectedId = null }: Props = $props();

	let proposals = $state<ApprovalProposal[]>([]);
	let availableCashBalance = $state(0);
	let units = $state<string[]>([]);
	let isLoading = $state(true);
	let loadError = $state<string | null>(null);

	let filterStatus = $state<'all' | ApprovalStatus>('all');
	let filterUnit = $state<string>('all');
	let selectedId = $state<number | null>(null);
	let toastMessage = $state<string | null>(null);

	const asNumber = (value: number | string) => Number(value) || 0;

	interface BackendBudget {
		budget_id: number;
		unit_name: string;
		activity_name: string;
		period: string;
		proposed_amount: number | string;
		realized_amount: number | string;
		realization_pct: number | string;
		status: string;
		proposer_name: string;
		approved_by: string | null;
		approved_at: string | null;
		approval_notes: string | null;
		details: Array<{
			detail_id: number;
			description: string;
			allocated_amount: number | string;
			spent_amount: number | string;
			remaining_amount: number | string;
		}>;
	}

	function mapBudget(item: BackendBudget): ApprovalProposal {
		const status: ApprovalStatus =
			item.status === 'approved'
				? 'approved'
				: item.status === 'rejected'
					? 'rejected'
					: 'pending';
		const pct = Math.round(asNumber(item.realization_pct));
		return {
			id: item.budget_id,
			activityName: item.activity_name,
			unitShort: item.unit_name,
			unitName: item.unit_name,
			proposerName: item.proposer_name,
			proposedDateShort: `Periode ${item.period}`,
			proposedAmount: asNumber(item.proposed_amount),
			status,
			decisionDate: item.approved_at ? formatFullDate(item.approved_at) : undefined,
			realizationNote: status === 'approved' ? `Realisasi ${pct}%` : undefined,
			decisionNote: item.approval_notes ?? undefined,
			items: item.details.map((detail) => ({
				id: detail.detail_id,
				name: detail.description,
				description:
					status === 'approved'
						? `Realisasi: ${formatCurrency(asNumber(detail.spent_amount))} • Sisa: ${formatCurrency(asNumber(detail.remaining_amount))}`
						: 'Alokasi usulan pos kegiatan',
				allocatedAmount: asNumber(detail.allocated_amount)
			}))
		};
	}

	async function loadBudgets() {
		isLoading = true;
		loadError = null;
		try {
			const [budgetList, summary] = await Promise.all([
				apiGet<BackendBudget[]>('/api/budgets'),
				apiGet<{ cash_balance: number | string }>(
					`/api/dashboard/summary?period=${getCurrentPeriod()}`
				)
			]);
			proposals = budgetList.map(mapBudget);
			availableCashBalance = asNumber(summary.cash_balance);
			units = [...new Set(proposals.map((p) => p.unitShort).filter(Boolean))].sort();

			if (initialSelectedId && proposals.some((p) => p.id === initialSelectedId)) {
				selectedId = initialSelectedId;
			} else if (!selectedId || !proposals.some((p) => p.id === selectedId)) {
				selectedId =
					proposals.find((p) => p.status === 'pending')?.id ?? proposals[0]?.id ?? null;
			}
		} catch (error) {
			loadError =
				error instanceof Error ? error.message : 'Gagal mengambil daftar pengajuan anggaran.';
		} finally {
			isLoading = false;
		}
	}

	onMount(() => void loadBudgets());

	$effect(() => {
		if (initialSelectedId && proposals.some((p) => p.id === initialSelectedId)) {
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

	async function handleDecide(id: number, decision: 'approved' | 'rejected', note: string) {
		const target = proposals.find((p) => p.id === id);
		if (!target) return;

		await apiSend('POST', `/api/budgets/${id}/approve`, {
			decision,
			notes: note.trim() || null
		});
		await Promise.all([loadBudgets(), invalidateAll()]);

		showToast(
			decision === 'approved'
				? `Anggaran "${target.activityName}" resmi disetujui dan dicatat ke audit log.`
				: `Anggaran "${target.activityName}" ditolak / dikembalikan untuk revisi.`
		);
	}
</script>

<div class="space-y-5">
	{#if loadError}
		<div
			role="alert"
			class="flex items-center justify-between gap-3 rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-800"
		>
			<span>{loadError}</span>
			<button type="button" onclick={() => void loadBudgets()} class="shrink-0 font-bold underline">
				Coba lagi
			</button>
		</div>
	{/if}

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
					<option value="all">Semua Status ({proposals.length})</option>
					<option value="pending">Menunggu Persetujuan ({pendingCount})</option>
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
					{#each units as unit (unit)}
						<option value={unit}>{unit}</option>
					{/each}
				</select>
			</div>
		</div>

		<p class="mt-3 text-xs text-slate-500">
			Hanya Kepala Sekolah yang dapat mengesahkan ajuan anggaran.
		</p>
	</section>

	{#if isLoading && proposals.length === 0}
		<div class="rounded-2xl border border-slate-200 bg-white p-8 text-center text-sm text-slate-500">
			Memuat daftar pengajuan anggaran…
		</div>
	{:else}
		<!-- Row 2: 2-Column Split -->
		<section class="grid grid-cols-1 items-start gap-5 lg:grid-cols-12">
			<div class="lg:col-span-5">
				<BudgetApprovalList
					proposals={filteredProposals}
					{selectedId}
					onSelect={(p: ApprovalProposal) => (selectedId = p.id)}
				/>
			</div>

			<div class="lg:col-span-7">
				<BudgetDetailView
					proposal={selectedProposal}
					{availableCashBalance}
					onDecide={handleDecide}
				/>
			</div>
		</section>
	{/if}
</div>
