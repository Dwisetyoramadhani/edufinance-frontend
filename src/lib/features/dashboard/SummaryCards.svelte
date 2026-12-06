<script lang="ts">
	import { Lock, CreditCard } from 'lucide-svelte';
	import { formatCurrency } from '#lib/utils/format-currency.ts';
	import { canExportReports, canRecordPayment } from '#lib/utils/permissions.ts';
	import type { UserRole } from '#lib/types/role.types.ts';
	import type { BudgetRealizationSummary, DashboardSummary } from './dashboard.types';

	interface Props {
		summary: DashboardSummary;
		budgetRealization: BudgetRealizationSummary;
		role: UserRole;
	}

	let { summary, budgetRealization, role }: Props = $props();

	let clampedPercentage = $derived(Math.min(100, Math.max(0, budgetRealization.percentage)));
</script>

<section class="grid grid-cols-1 gap-5 lg:grid-cols-12">
	<!-- Hero Card: Saldo Kas Sekolah Terpusat -->
	<div
		class="relative overflow-hidden rounded-2xl bg-gradient-to-br from-[#0f56d9] via-[#0b4cd1] to-[#083fb3] p-6 text-white shadow-sm shadow-blue-900/15 lg:col-span-7"
	>
		<!-- Subtle decorative glow -->
		<div
			class="pointer-events-none absolute -top-16 -right-16 h-48 w-48 rounded-full bg-white/[0.06] blur-2xl"
		></div>

		<div class="relative flex flex-wrap items-center justify-between gap-2">
			<p class="text-[13px] font-medium text-blue-100">Saldo Kas Sekolah Terpusat</p>

			{#if summary.auditTrailActive}
				<span
					class="inline-flex items-center gap-1.5 rounded-full border border-white/15 bg-white/15 px-3 py-1 text-[11.5px] font-medium text-white backdrop-blur-xs"
				>
					<Lock class="h-3.5 w-3.5 text-blue-100" />
					Audit Trail Aktif
				</span>
			{/if}
		</div>

		<div class="relative mt-2.5 text-3xl font-extrabold tracking-tight tabular-nums sm:text-[36px]">
			{formatCurrency(summary.totalBalance)}
		</div>

		<div class="relative mt-6 grid grid-cols-1 gap-4 border-t border-white/15 pt-5 sm:grid-cols-3">
			<div>
				<p class="text-xs font-medium text-blue-100/90">Pemasukan {summary.periodLabel}</p>
				<p class="mt-1 text-lg font-bold tracking-tight tabular-nums xl:text-[19px]">
					{formatCurrency(summary.monthlyIncome)}
				</p>
			</div>

			<div>
				<p class="text-xs font-medium text-blue-100/90">Pengeluaran {summary.periodLabel}</p>
				<p class="mt-1 text-lg font-bold tracking-tight tabular-nums xl:text-[19px]">
					{formatCurrency(summary.monthlyExpense)}
				</p>
			</div>

			<div>
				<p class="text-xs font-medium text-blue-100/90">Tunggakan Siswa Aktif</p>
				<p class="mt-1 text-lg font-bold tracking-tight tabular-nums xl:text-[19px]">
					{formatCurrency(summary.activeArrears)}
				</p>
			</div>
		</div>
	</div>

	<!-- Right Card: Realisasi Anggaran Berjalan -->
	<div
		class="flex flex-col justify-between rounded-2xl border border-slate-200/90 bg-white p-6 shadow-xs lg:col-span-5"
	>
		<div>
			<div class="flex items-start justify-between gap-4">
				<div>
					<h2 class="text-[15px] font-bold text-slate-900">Realisasi Anggaran Berjalan</h2>
					<p class="mt-1 text-xs leading-relaxed text-slate-500">
						Total terserap dari anggaran disetujui Kepala Sekolah
					</p>
				</div>

				<div class="shrink-0 text-2xl font-extrabold tracking-tight text-[#1456d6] tabular-nums">
					{clampedPercentage}%
				</div>
			</div>

			<!-- Progress Bar -->
			<div class="mt-5">
				<div
					class="h-2.5 w-full overflow-hidden rounded-full bg-slate-100"
					role="progressbar"
					aria-valuenow={clampedPercentage}
					aria-valuemin={0}
					aria-valuemax={100}
					aria-label="Persentase realisasi anggaran berjalan"
				>
					<div
						class="h-full rounded-full bg-[#1d63eb] transition-all duration-500"
						style="width: {clampedPercentage}%"
					></div>
				</div>

				<div class="mt-2.5 flex flex-wrap items-center justify-between gap-2 text-xs text-slate-500">
					<span class="tabular-nums">
						Terpakai: <strong class="font-semibold text-slate-700"
							>{formatCurrency(budgetRealization.usedAmount)}</strong
						>
					</span>
					<span class="tabular-nums">
						Pagu: <strong class="font-semibold text-slate-700"
							>{formatCurrency(budgetRealization.allocatedAmount)}</strong
						>
					</span>
				</div>
			</div>
		</div>

		<!-- Action Buttons -->
		<div class="mt-6 flex flex-wrap items-center gap-2.5">
			{#if canRecordPayment(role)}
				<a
					href="/payments"
					class="inline-flex flex-1 items-center justify-center gap-2 rounded-xl bg-[#1456d6] px-4 py-2.5 text-[13px] font-semibold text-white shadow-xs transition-colors hover:bg-[#0f46b3]"
				>
					<CreditCard class="h-4 w-4 shrink-0" />
					<span>Catat Pembayaran</span>
				</a>
			{/if}

			{#if canExportReports(role)}
				<a
					href="/reports"
					class="inline-flex flex-1 items-center justify-center rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-[13px] font-semibold text-[#1456d6] transition-colors hover:border-blue-200 hover:bg-blue-50/60"
				>
					Cetak Laporan PDF
				</a>
			{/if}
		</div>
	</div>
</section>
