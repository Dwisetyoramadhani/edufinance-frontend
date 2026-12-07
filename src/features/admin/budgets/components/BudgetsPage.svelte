<script lang="ts">
	import { onMount } from 'svelte';
	import { apiGet, apiSend } from '$shared/lib/api-client';
	import { FilePlus2 } from 'lucide-svelte';
	import { formatCurrency } from '$shared/utils/format-currency';
	import { canProposeBudget } from '$shared/utils/permissions';
	import type { UserRole } from '$shared/types/role.type';
	import type { BudgetProposal, BudgetStatus } from '$shared/types/budget.type';
	import BudgetList from './BudgetList.svelte';
	import BudgetDetailPanel from './BudgetDetailPanel.svelte';
	import BudgetProposalModal from './BudgetProposalModal.svelte';
	import RealizationModal from './RealizationModal.svelte';
	import { BUDGET_UNITS } from '../services/budget.mock';

	interface Props {
		role: UserRole;
	}

	let { role }: Props = $props();

	let budgets = $state<BudgetProposal[]>([]);
	let units = $state<string[]>([...BUDGET_UNITS]);
	let isLoading = $state(true);
	let loadError = $state<string | null>(null);
	let selectedUnit = $state<string>('all');
	let selectedStatus = $state<'all' | BudgetStatus>('all');
	let selectedBudgetId = $state<number | null>(null);

	let proposalModalOpen = $state(false);
	let realizationModalOpen = $state(false);
	let toastMessage = $state<string | null>(null);
	const asNumber = (value: number | string) => Number(value) || 0;

	interface BackendBudget {
		budget_id: number;
		activity_name: string;
		unit_name: string;
		period: string;
		proposed_amount: number | string;
		realized_amount: number | string;
		status: string;
		details: Array<{
			detail_id: number;
			description: string;
			allocated_amount: number | string;
			spent_amount: number | string;
		}>;
	}

	function mapBudget(item: BackendBudget): BudgetProposal {
		return {
			id: item.budget_id,
			activityName: item.activity_name,
			unitName: item.unit_name,
			proposedDate: item.period,
			proposedAmount: asNumber(item.proposed_amount),
			status: item.status === 'approved' ? 'approved' : item.status === 'rejected' ? 'rejected' : 'pending',
			details: item.details.map((detail) => ({
				id: detail.detail_id,
				description: detail.description,
				allocatedAmount: asNumber(detail.allocated_amount),
				realizedAmount: asNumber(detail.spent_amount)
			}))
		};
	}

	async function loadBudgets() {
		isLoading = true;
		loadError = null;
		try {
			const response = await apiGet<BackendBudget[]>('/api/budgets');
			budgets = response.map(mapBudget);
			units = [...new Set([...BUDGET_UNITS, ...budgets.map((budget) => budget.unitName)])];
			if (!selectedBudgetId || !budgets.some((budget) => budget.id === selectedBudgetId)) {
				selectedBudgetId = budgets[0]?.id ?? null;
			}
		} catch (error) {
			loadError = error instanceof Error ? error.message : 'Gagal mengambil data anggaran.';
		} finally {
			isLoading = false;
		}
	}

	onMount(() => void loadBudgets());

	let filteredBudgets = $derived.by(() => {
		return budgets.filter((b) => {
			const matchesUnit = selectedUnit === 'all' || b.unitName === selectedUnit;
			const matchesStatus = selectedStatus === 'all' || b.status === selectedStatus;
			return matchesUnit && matchesStatus;
		});
	});

	let selectedBudget = $derived(budgets.find((b) => b.id === selectedBudgetId) ?? null);

	function showToast(msg: string) {
		toastMessage = msg;
		setTimeout(() => {
			if (toastMessage === msg) toastMessage = null;
		}, 3500);
	}

	async function handleCreateProposal(payload: {
		activityName: string;
		unitName: string;
		items: { description: string; allocatedAmount: number }[];
	}) {
		await apiSend('POST', '/api/budgets', {
			unit_name: payload.unitName,
			activity_name: payload.activityName,
			period: new Date().toISOString().slice(0, 7),
			details: payload.items.map((item) => ({
				description: item.description,
				allocated_amount: item.allocatedAmount
			}))
		});
		await loadBudgets();
		showToast(`Pengajuan anggaran "${payload.activityName}" berhasil dikirim ke Kepala Sekolah.`);
	}

	async function handleRecordRealization(payload: {
		budgetId: number;
		detailId: number;
		amount: number;
		expenseDate: string;
		proofFileName: string;
	}) {
		await apiSend('POST', `/api/budgets/${payload.budgetId}/expenses`, {
			detail_id: payload.detailId,
			amount: payload.amount,
			expense_date: `${payload.expenseDate}T00:00:00`,
			description: payload.proofFileName
				? `Realisasi (${payload.proofFileName})`
				: 'Realisasi pengeluaran anggaran',
			proof_url: payload.proofFileName || null
		});
		await loadBudgets();
		showToast(`Realisasi sebesar ${formatCurrency(payload.amount)} berhasil dicatat.`);
	}

	function handlePrintLpj(budget: BudgetProposal) {
		showToast(`Menyiapkan LPJ PDF untuk "${budget.activityName}"...`);
		window.print();
	}
</script>

<div class="space-y-5">
	{#if isLoading && budgets.length === 0}
		<div class="rounded-2xl border border-slate-200 bg-white p-8 text-center text-sm text-slate-500">Memuat data anggaran…</div>
	{:else if loadError}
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

	<section class="rounded-2xl border border-slate-200/90 bg-white p-5 shadow-xs">
		<div class="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
			<div class="flex flex-wrap items-end gap-3.5">
				<div>
					<label for="budget-unit-filter" class="block text-xs font-bold text-slate-800">
						Unit Pengusul
					</label>
					<select
						id="budget-unit-filter"
						bind:value={selectedUnit}
						class="mt-1.5 block rounded-full border-slate-200 bg-white py-2 pr-9 pl-4 text-[13px] text-slate-800 focus:border-[#1456d6] focus:ring-[#1456d6]"
					>
						<option value="all">Semua Unit</option>
				{#each units as unit (unit)}
							<option value={unit}>{unit}</option>
						{/each}
					</select>
				</div>

				<div>
					<label for="budget-status-filter" class="block text-xs font-bold text-slate-800">
						Status Persetujuan
					</label>
					<select
						id="budget-status-filter"
						bind:value={selectedStatus}
						class="mt-1.5 block rounded-full border-slate-200 bg-white py-2 pr-9 pl-4 text-[13px] text-slate-800 focus:border-[#1456d6] focus:ring-[#1456d6]"
					>
						<option value="all">Semua Status</option>
						<option value="approved">Disetujui</option>
						<option value="pending">Menunggu</option>
						<option value="rejected">Ditolak</option>
					</select>
				</div>
			</div>

			{#if canProposeBudget(role)}
				<button
					type="button"
					onclick={() => (proposalModalOpen = true)}
					class="inline-flex shrink-0 items-center justify-center gap-2 rounded-xl bg-[#1456d6] px-4 py-2.5 text-[13px] font-semibold text-white shadow-xs transition-colors hover:bg-[#0f46b3]"
				>
					<FilePlus2 class="h-4 w-4 shrink-0" />
					<span>Ajukan Anggaran Baru</span>
				</button>
			{/if}
		</div>
	</section>

	<section class="grid grid-cols-1 items-start gap-5 lg:grid-cols-12">
		<div class="lg:col-span-5">
			<BudgetList
				budgets={filteredBudgets}
				{selectedBudgetId}
				onSelectBudget={(b: BudgetProposal) => (selectedBudgetId = b.id)}
			/>
		</div>

		<div class="lg:col-span-7">
			<BudgetDetailPanel
				budget={selectedBudget}
				{role}
				onOpenRealization={() => (realizationModalOpen = true)}
				onPrintLpj={handlePrintLpj}
			/>
		</div>
	</section>
</div>

<BudgetProposalModal
	open={proposalModalOpen}
		units={units}
	onClose={() => (proposalModalOpen = false)}
	onSubmitProposal={handleCreateProposal}
/>

<RealizationModal
	open={realizationModalOpen}
	budget={selectedBudget}
	onClose={() => (realizationModalOpen = false)}
	onSubmitRealization={handleRecordRealization}
/>
