<script lang="ts">
	import { page } from '$app/state';
	import {
		LayoutGrid,
		CreditCard,
		Wallet,
		ClipboardList,
		FileText,
		Receipt,
		Lock,
		ShieldCheck,
	X,
	LogOut
	} from 'lucide-svelte';
	import { getRoleLabel, type AuthUser } from '$shared/types/role.type';
	import { getNavItemsForRole, type NavIconName } from '$shared/constants/navigation';
	import { getDefaultDashboardRoute } from '$shared/constants/routes';

	interface Props {
		user: AuthUser;
		pendingBudgetCount?: number;
		mobileOpen?: boolean;
		onCloseMobile?: () => void;
	}

	let {
		user,
		pendingBudgetCount = 0,
		mobileOpen = false,
		onCloseMobile = () => {}
	}: Props = $props();

	let navItems = $derived(getNavItemsForRole(user.role));
	let homeHref = $derived(getDefaultDashboardRoute(user.role));
	let profileOpen = $state(false);

	function isActive(href: string): boolean {
		if (href.includes('#')) return false;
		const pathname = page.url.pathname;
		return pathname === href || pathname.startsWith(`${href}/`);
	}

	const iconMap: Record<NavIconName, typeof LayoutGrid> = {
		dashboard: LayoutGrid,
		payments: CreditCard,
		cash: Wallet,
		budgets: ClipboardList,
		reports: FileText,
		'my-bills': Receipt
	};
</script>

<!-- Mobile Backdrop -->
{#if mobileOpen}
	<button
		type="button"
		aria-label="Tutup menu navigasi"
		class="fixed inset-0 z-40 bg-slate-950/60 backdrop-blur-[1px] lg:hidden"
		onclick={onCloseMobile}
	></button>
{/if}

<aside
	class="fixed inset-y-0 left-0 z-50 flex h-full w-[236px] shrink-0 flex-col bg-[#1a2538] text-slate-300 transition-transform duration-200 ease-out lg:static lg:translate-x-0 {mobileOpen
		? 'translate-x-0 shadow-2xl'
		: '-translate-x-full'}"
>
	<!-- Brand Header -->
	<div class="flex items-center justify-between px-4 pt-5 pb-6">
		<a href={homeHref} class="flex items-center gap-3 focus:outline-none">
			<div
				class="flex h-10 w-10 shrink-0 items-center justify-center overflow-hidden rounded-full bg-white p-1 shadow-sm"
			>
				<img
					src="/images/logo-edufinance.png"
					alt="Logo EduFinance"
					class="h-full w-full object-contain"
				/>
			</div>
			<div class="min-w-0">
				<div class="text-[15px] leading-tight font-bold tracking-tight text-white">EduFinance</div>
				<div class="truncate text-[11px] font-medium text-slate-400">SMKN 4 Bojonegoro</div>
			</div>
		</a>

		<button
			type="button"
			onclick={onCloseMobile}
			aria-label="Tutup sidebar"
			class="rounded-lg p-1.5 text-slate-400 transition-colors hover:bg-white/10 hover:text-white lg:hidden"
		>
			<X class="h-4 w-4" />
		</button>
	</div>

	<!-- Navigation Links -->
	<nav aria-label="Menu utama" class="flex-1 overflow-y-auto px-3 pb-4">
		<ul class="space-y-1">
			{#each navItems as item (item.href)}
				{@const Icon = iconMap[item.icon]}
				{@const active = isActive(item.href)}
				{@const badgeCount = item.badgeKey === 'pendingBudgets' ? pendingBudgetCount : 0}
				<li>
					<a
						href={item.href}
						onclick={onCloseMobile}
						class="group flex items-center justify-between gap-2.5 rounded-xl px-3.5 py-2.5 text-[13px] font-medium transition-colors {active
							? 'bg-[#1d63eb] text-white shadow-sm shadow-blue-950/30'
							: 'text-slate-300 hover:bg-white/[0.07] hover:text-white'}"
					>
						<span class="flex min-w-0 items-center gap-3">
							<Icon
								class="h-[18px] w-[18px] shrink-0 {active
									? 'text-white'
									: 'text-slate-400 group-hover:text-slate-200'}"
							/>
							<span class="leading-snug">{item.label}</span>
						</span>

						{#if badgeCount > 0}
							<span
								class="flex h-5 min-w-5 shrink-0 items-center justify-center rounded-full bg-[#38bdf8] px-1.5 text-[11px] font-bold text-[#0f172a]"
							>
								{badgeCount}
							</span>
						{/if}
					</a>
				</li>
			{/each}
		</ul>

		{#if user.role === 'siswa'}
			<div
				class="mt-5 rounded-xl border border-white/10 bg-white/[0.04] p-3.5 text-[11.5px] leading-relaxed text-slate-400"
			>
				<div class="flex items-center gap-1.5 font-semibold text-slate-200">
					<Lock class="h-3.5 w-3.5 text-slate-300" />
					<span>Akses Pribadi</span>
				</div>
				<p class="mt-1.5">
					Anda hanya dapat melihat tagihan dan kuitansi milik Anda sendiri.
				</p>
			</div>
		{:else if user.role === 'kepala_sekolah'}
			<div
				class="mt-5 rounded-xl border border-white/10 bg-white/[0.04] p-3.5 text-[11.5px] leading-relaxed text-slate-400"
			>
				<div class="flex items-center gap-1.5 font-semibold text-slate-200">
					<ShieldCheck class="h-3.5 w-3.5 text-slate-300" />
					<span>Otoritas Pengesahan</span>
				</div>
				<p class="mt-1.5">
					Pantau kas, cetak laporan resmi, dan sahkan ajuan anggaran dari Admin.
				</p>
			</div>
		{/if}
	</nav>

	<!-- Sidebar Footer -->
	<div class="mt-auto border-t border-white/10 px-3 pt-3 pb-4">
		<!-- Connection & RBAC Status -->
		<div
			class="mb-3 flex items-center gap-2 rounded-lg border border-white/10 bg-white/[0.05] px-3 py-2 text-[11px] font-medium text-slate-300"
		>
			<span class="relative flex h-2 w-2 shrink-0">
				<span
					class="absolute inline-flex h-full w-full animate-ping rounded-full bg-emerald-400 opacity-60"
				></span>
				<span class="relative inline-flex h-2 w-2 rounded-full bg-emerald-400"></span>
			</span>
			{#if user.role === 'siswa'}
				<span class="truncate">NIS {user.nis ?? '241104'} &bull; Aktif</span>
			{:else if user.role === 'kepala_sekolah'}
				<span class="truncate">Audit Log Aktif &bull; RBAC</span>
			{:else}
				<span class="truncate">MySQL Terhubung &bull; RBAC</span>
			{/if}
		</div>

		<!-- User Profile -->
		<button
			type="button"
			aria-expanded={profileOpen}
			aria-label="Buka profil pengguna"
			onclick={() => (profileOpen = !profileOpen)}
			class="flex w-full items-center gap-2.5 rounded-lg px-1 py-1 text-left transition-colors hover:bg-white/[0.06] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-300"
		>
			<div
				class="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-[#1d63eb] text-xs font-bold text-white shadow-sm"
			>
				{user.initials}
			</div>
			<div class="min-w-0 flex-1">
				<div class="truncate text-[12.5px] font-semibold text-white">{user.fullName}</div>
				<div class="truncate text-[11px] text-slate-400">
					{#if user.role === 'siswa' && user.className}
						Siswa &bull; {user.className}
					{:else}
						{getRoleLabel(user.role)}
					{/if}
				</div>
			</div>
		</button>

		{#if profileOpen}
			<form method="POST" action="/logout" class="mt-2">
				<button
					type="submit"
					class="flex w-full items-center gap-2.5 rounded-lg px-2.5 py-2 text-left text-xs font-semibold text-slate-300 transition-colors hover:bg-rose-500/10 hover:text-rose-300 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-rose-300"
				>
					<LogOut class="h-4 w-4" />
					<span>Keluar</span>
				</button>
			</form>
		{/if}
	</div>
</aside>
