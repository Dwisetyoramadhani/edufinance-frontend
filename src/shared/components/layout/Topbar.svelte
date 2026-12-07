<script lang="ts">
	import { Menu, ShieldCheck } from 'lucide-svelte';
	import { getRoleLabel, type AuthUser } from '$shared/types/role.type';

	interface Props {
		title?: string;
		academicPeriod?: string;
		user: AuthUser;
		onOpenMobile?: () => void;
	}

	let {
		title = 'Dashboard Keuangan',
		academicPeriod = 'TA 2025/2026 • Semester Genap',
		user,
		onOpenMobile = () => {}
	}: Props = $props();
</script>

<header
	class="app-topbar sticky top-0 z-30 flex h-16 shrink-0 items-center justify-between gap-3 border-b border-slate-200/80 bg-white px-4 sm:px-6"
>
	<!-- Left: Mobile Toggle + Title + Period Pill -->
	<div class="flex min-w-0 items-center gap-3">
		<button
			type="button"
			onclick={onOpenMobile}
			aria-label="Buka menu navigasi"
			class="inline-flex items-center justify-center rounded-lg border border-slate-200 p-2 text-slate-600 transition-colors hover:bg-slate-50 hover:text-slate-900 xl:hidden"
		>
			<Menu class="h-4 w-4" />
		</button>

		<h1 class="truncate text-[15px] font-bold tracking-tight text-slate-900 sm:text-[19px]">
			{title}
		</h1>

		{#if academicPeriod}
			<span
				class="hidden items-center rounded-full bg-blue-50 px-3 py-1 text-[11.5px] font-semibold whitespace-nowrap text-[#1d63eb] sm:inline-flex"
			>
				{academicPeriod}
			</span>
		{/if}
	</div>

	<!-- Right: Role Access Pill -->
	<div
		class="inline-flex max-w-[42vw] shrink-0 items-center gap-1.5 rounded-full border border-slate-200/90 bg-slate-50/90 px-2.5 py-1.5 text-[10px] font-semibold text-slate-700 sm:max-w-none sm:px-3.5 sm:text-xs"
	>
		<ShieldCheck class="h-4 w-4 shrink-0 text-[#1d63eb]" />
		<span class="hidden sm:inline">Hak Akses:</span>
		<span class="truncate text-slate-900">{getRoleLabel(user.role)}</span>
	</div>
</header>
