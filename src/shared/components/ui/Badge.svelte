<script lang="ts">
	import type { Snippet } from 'svelte';

	type BadgeVariant = 'info' | 'warning' | 'success' | 'danger' | 'neutral';

	interface Props {
		variant?: BadgeVariant;
		class?: string;
		children: Snippet;
	}

	let { variant = 'neutral', class: className = '', children }: Props = $props();

	const variantClasses: Record<BadgeVariant, string> = {
		info: 'bg-blue-50 text-[#1d63eb]',
		warning: 'bg-amber-100/90 text-amber-800',
		success: 'bg-emerald-100 text-emerald-700',
		danger: 'bg-rose-100 text-rose-700',
		neutral: 'bg-slate-100 text-slate-700'
	};
</script>

<span
	class="inline-flex items-center rounded-full px-2.5 py-0.5 text-[11px] font-semibold whitespace-nowrap {variantClasses[
		variant
	]} {className}"
>
	{@render children()}
</span>
