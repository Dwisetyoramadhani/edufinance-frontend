<script lang="ts">
	import { page } from '$app/state';
	import {
		LayoutGrid,
		CreditCard,
		UserCog,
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
		users: UserCog,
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
		class="fixed inset-0 z-40 bg-slate-950/60 backdrop-blur-[1px] xl:hidden"
		onclick={onCloseMobile}
	></button>
{/if}

<aside
	class="app-sidebar fixed inset-y-0 left-0 z-50 flex h-full w-[260px] shrink-0 flex-col border-r border-white/10 bg-[#1a2538] text-slate-200 transition-transform duration-200 ease-out xl:static xl:translate-x-0 {mobileOpen
		? 'translate-x-0 shadow-2xl'
		: '-translate-x-full'}"
>
	<!-- Brand Header -->
	<div class="flex items-center justify-between border-b border-white/10 px-4 pt-5 pb-5">
		<a href={homeHref} class="flex items-center gap-3 focus:outline-none">
			<div
				class="flex h-11 w-11 shrink-0 items-center justify-center overflow-hidden rounded-2xl bg-white p-1 shadow-lg shadow-blue-950/25 ring-1 ring-white/30"
			>
				<img
					src="/images/logo-edufinance.png"
					alt="Logo EduFinance"
					class="h-full w-full object-contain"
				/>
			</div>
			<div class="min-w-0">
				<div class="text-[15px] leading-tight font-bold tracking-tight text-white">EduFinance</div>
				<div class="mt-1 truncate text-[10px] font-semibold tracking-[0.12em] text-blue-200/80 uppercase">
					SMKN 4 Bojonegoro
				</div>
			</div>
		</a>

		<button
			type="button"
			onclick={onCloseMobile}
			aria-label="Tutup sidebar"
			class="rounded-lg p-1.5 text-blue-100/70 transition-colors hover:bg-white/10 hover:text-white xl:hidden"
		>
			<X class="h-4 w-4" />
		</button>
	</div>

	<!-- Navigation Links -->
	<nav aria-label="Menu utama" class="flex-1 overflow-y-auto px-3 py-5">
		<p class="mb-3 px-3.5 text-[10px] font-bold tracking-[0.18em] text-blue-200/60 uppercase">
			Menu utama
		</p>
		<ul class="space-y-1.5">
			{#each navItems as item (item.href)}
				{@const Icon = iconMap[item.icon]}
				{@const active = isActive(item.href)}
				{@const badgeCount = item.badgeKey === 'pendingBudgets' ? pendingBudgetCount : 0}
				<li>
					<a
						href={item.href}
						onclick={onCloseMobile}
						class="group flex items-center justify-between gap-2.5 rounded-xl border px-3.5 py-3 text-[13px] font-medium transition-all {active
							? 'border-white/15 bg-gradient-to-r from-[#3478f6] to-[#215ed0] text-white shadow-lg shadow-blue-950/25'
							: 'border-transparent text-blue-50/75 hover:border-white/10 hover:bg-white/[0.07] hover:text-white'}"
					>
						<span class="flex min-w-0 items-center gap-3">
							<Icon
								class="h-[18px] w-[18px] shrink-0 {active
									? 'text-white'
									: 'text-blue-100/55 group-hover:text-blue-50'}"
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
			class="mt-6 rounded-xl border border-white/10 bg-white/[0.06] p-3.5 text-[11.5px] leading-relaxed text-blue-100/65"
			>
				<div class="flex items-center gap-1.5 font-semibold text-white">
					<Lock class="h-3.5 w-3.5 text-blue-200" />
					<span>Akses Pribadi</span>
				</div>
				<p class="mt-1.5">
					Anda hanya dapat melihat tagihan dan kuitansi milik Anda sendiri.
				</p>
			</div>
		{:else if user.role === 'kepala_sekolah'}
			<div
			class="mt-6 rounded-xl border border-white/10 bg-white/[0.06] p-3.5 text-[11.5px] leading-relaxed text-blue-100/65"
			>
				<div class="flex items-center gap-1.5 font-semibold text-white">
					<ShieldCheck class="h-3.5 w-3.5 text-blue-200" />
					<span>Otoritas Pengesahan</span>
				</div>
				<p class="mt-1.5">
					Pantau kas, cetak laporan resmi, dan sahkan ajuan anggaran dari Admin.
				</p>
			</div>
		{/if}
	</nav>

	<!-- Sidebar Footer -->
	<div class="mt-auto border-t border-white/10 bg-slate-950/10 px-3 pt-3 pb-4">

		<!-- User Profile -->
		<button
			type="button"
			aria-expanded={profileOpen}
			aria-label={profileOpen ? 'Tutup profil pengguna' : 'Buka profil pengguna'}
			onclick={() => (profileOpen = !profileOpen)}
			class="flex w-full items-center gap-2.5 rounded-xl border border-white/10 bg-white/[0.06] px-2 py-2 text-left transition-colors hover:bg-white/[0.1] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-300"
		>
			<div
				class="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-gradient-to-br from-sky-300 to-blue-500 text-xs font-bold text-[#102b4d] shadow-sm ring-2 ring-white/15"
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
