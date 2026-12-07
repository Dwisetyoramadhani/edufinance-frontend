<script lang="ts">
	import { page } from '$app/state';
	import Sidebar from '$shared/components/layout/Sidebar.svelte';
	import Topbar from '$shared/components/layout/Topbar.svelte';
	import { ROUTE_TITLES } from '$shared/constants/routes';
	import type { LayoutProps } from './$types';

	let { data, children }: LayoutProps = $props();

	let mobileSidebarOpen = $state(false);

	let pageTitle = $derived.by(() => {
		const pathname = page.url.pathname;
		if (ROUTE_TITLES[pathname]) return ROUTE_TITLES[pathname];
		const matchedKey = Object.keys(ROUTE_TITLES).find((key) => pathname.startsWith(`${key}/`));
		return matchedKey ? ROUTE_TITLES[matchedKey] : 'Dashboard Keuangan';
	});
	let academicPeriod = $derived(
		page.url.pathname.startsWith('/admin/master/users')
			? 'TA 2025/2026 • Master Data Pengguna'
			: data.academicPeriod
	);
</script>

<div class="app-shell flex h-[100dvh] min-h-0 overflow-hidden bg-[#f4f6fa] text-slate-900">
	<Sidebar
		user={data.user}
		pendingBudgetCount={data.pendingBudgetCount}
		mobileOpen={mobileSidebarOpen}
		onCloseMobile={() => (mobileSidebarOpen = false)}
	/>

	<div class="app-content flex min-h-0 min-w-0 flex-1 flex-col overflow-hidden">
		<Topbar
			title={pageTitle}
			{academicPeriod}
			user={data.user}
			onOpenMobile={() => (mobileSidebarOpen = true)}
		/>

		<main class="app-main min-h-0 flex-1 overflow-y-auto p-3 sm:p-5 2xl:p-6">
			<div class="app-main-inner mx-auto w-full max-w-[1440px]">
				{@render children()}
			</div>
		</main>
	</div>
</div>
