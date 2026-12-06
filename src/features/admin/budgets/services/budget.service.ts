import type { BudgetCalculation, BudgetProposal } from '$shared/types/budget.type';

/**
 * Menghitung total alokasi, total realisasi, sisa anggaran, dan persentase realisasi (FR-BUD-04)
 */
export function calculateBudgetSummary(budget: BudgetProposal): BudgetCalculation {
	const totalAllocated = budget.details.reduce((sum, item) => sum + item.allocatedAmount, 0);
	const totalRealized = budget.details.reduce((sum, item) => sum + item.realizedAmount, 0);
	const remainingAmount = Math.max(0, totalAllocated - totalRealized);

	const realizationPercentage =
		totalAllocated > 0 ? Math.round((totalRealized / totalAllocated) * 100) : 0;
	const remainingPercentage = totalAllocated > 0 ? Math.max(0, 100 - realizationPercentage) : 0;

	return {
		totalAllocated,
		totalRealized,
		remainingAmount,
		realizationPercentage,
		remainingPercentage
	};
}
