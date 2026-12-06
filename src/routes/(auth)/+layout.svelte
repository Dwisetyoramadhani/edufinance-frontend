<script lang="ts">
	import type { LayoutProps } from './$types';

	let { children }: LayoutProps = $props();
</script>

<div class="min-h-screen bg-[#f4f6fa] text-slate-900">
	{@render children()}
</div>
