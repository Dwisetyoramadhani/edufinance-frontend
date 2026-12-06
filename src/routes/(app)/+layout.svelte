<script lang="ts">
	import { page } from '$app/state';
	import Sidebar from '#lib/components/layout/Sidebar.svelte';
	import Topbar from '#lib/components/layout/Topbar.svelte';
	import type { LayoutProps } from './$types';

	let { data, children }: LayoutProps = $props();

	let mobileSidebarOpen = $state(false);

	const ROUTE_TITLES: Record<string, string> = {
		'/dashboard': 'Dashboard Keuangan',
		'/payments': 'Pembayaran Siswa',
		'/cash': 'Kas Sekolah',
		'/budgets': 'Manajemen Anggaran',
		'/reports': 'Laporan Keuangan',
		'/my-bills': 'Tagihan Saya',
		'/master/students': 'Master Data Siswa',
		'/master/categories': 'Master Kategori Kas',
		'/master/users': 'Manajemen Akun Pengguna',
		'/audit-logs': 'Audit Log Sistem'
	};

	let pageTitle = $derived.by(() => {
		const pathname = page.url.pathname;
		if (ROUTE_TITLES[pathname]) return ROUTE_TITLES[pathname];
		const matchedKey = Object.keys(ROUTE_TITLES).find((key) => pathname.startsWith(`${key}/`));
		return matchedKey ? ROUTE_TITLES[matchedKey] : 'Dashboard Keuangan';
	});
</script>

<div class="flex h-screen overflow-hidden bg-[#f4f6fa] text-slate-900">
	<Sidebar
		user={data.user}
		pendingBudgetCount={data.pendingBudgetCount}
		mobileOpen={mobileSidebarOpen}
		onCloseMobile={() => (mobileSidebarOpen = false)}
	/>

	<div class="flex min-w-0 flex-1 flex-col overflow-hidden">
		<Topbar
			title={pageTitle}
			academicPeriod={data.academicPeriod}
			user={data.user}
			onOpenMobile={() => (mobileSidebarOpen = true)}
		/>

		<main class="flex-1 overflow-y-auto p-4 sm:p-6">
			<div class="mx-auto w-full max-w-[1360px]">
				{@render children()}
			</div>
		</main>
	</div>
</div>
