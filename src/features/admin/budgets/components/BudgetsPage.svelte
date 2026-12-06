<script lang="ts">
	import { FilePlus2 } from 'lucide-svelte';
	import { formatCurrency } from '$shared/utils/format-currency';
	import { canProposeBudget } from '$shared/utils/permissions';
	import type { UserRole } from '$shared/types/role.type';
	import type { BudgetProposal, BudgetStatus } from '$shared/types/budget.type';
	import BudgetList from './BudgetList.svelte';
	import BudgetDetailPanel from './BudgetDetailPanel.svelte';
	import BudgetProposalModal from './BudgetProposalModal.svelte';
	import RealizationModal from './RealizationModal.svelte';
	import { BUDGET_PROPOSALS_MOCK, BUDGET_UNITS } from '../services/budget.mock';

	interface Props {
		role: UserRole;
	}

	let { role }: Props = $props();

	let budgets = $state<BudgetProposal[]>(structuredClone(BUDGET_PROPOSALS_MOCK));
	let selectedUnit = $state<string>('all');
	let selectedStatus = $state<'all' | BudgetStatus>('all');
	let selectedBudgetId = $state<number | null>(103);

	let proposalModalOpen = $state(false);
	let realizationModalOpen = $state(false);
	let toastMessage = $state<string | null>(null);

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

	function handleCreateProposal(payload: {
		activityName: string;
		unitName: string;
		items: { description: string; allocatedAmount: number }[];
	}) {
		const nextId = Math.max(100, ...budgets.map((b) => b.id)) + 1;
		const totalAmount = payload.items.reduce((s, i) => s + i.allocatedAmount, 0);

		const newProposal: BudgetProposal = {
			id: nextId,
			activityName: payload.activityName,
			unitName: payload.unitName,
			proposedDate: '12 Mei 2026',
			proposedAmount: totalAmount,
			status: 'pending',
			details: payload.items.map((item, idx) => ({
				id: nextId * 100 + idx + 1,
				description: item.description,
				allocatedAmount: item.allocatedAmount,
				realizedAmount: 0
			}))
		};

		budgets = [newProposal, ...budgets];
		selectedBudgetId = newProposal.id;
		showToast(`Pengajuan anggaran "${payload.activityName}" berhasil dikirim ke Kepala Sekolah.`);
	}

	function handleRecordRealization(payload: {
		budgetId: number;
		detailId: number;
		amount: number;
		expenseDate: string;
		proofFileName: string;
	}) {
		const bIndex = budgets.findIndex((b) => b.id === payload.budgetId);
		if (bIndex === -1) return;

		const target = budgets[bIndex];
		const updatedDetails = target.details.map((d) =>
			d.id === payload.detailId ? { ...d, realizedAmount: d.realizedAmount + payload.amount } : d
		);

		budgets[bIndex] = { ...target, details: updatedDetails };
		showToast(`Realisasi sebesar ${formatCurrency(payload.amount)} berhasil dicatat.`);
	}

	function handlePrintLpj(budget: BudgetProposal) {
		showToast(`Menyiapkan LPJ PDF untuk "${budget.activityName}"...`);
		window.print();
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
						{#each BUDGET_UNITS as unit (unit)}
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
				onSelectBudget={(b) => (selectedBudgetId = b.id)}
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
	onClose={() => (proposalModalOpen = false)}
	onSubmitProposal={handleCreateProposal}
/>

<RealizationModal
	open={realizationModalOpen}
	budget={selectedBudget}
	onClose={() => (realizationModalOpen = false)}
	onSubmitRealization={handleRecordRealization}
/>
