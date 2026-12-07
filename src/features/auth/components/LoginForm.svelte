<script lang="ts">
	import { goto } from '$app/navigation';
	import { IdCard, Lock, Eye, EyeOff, LogIn } from 'lucide-svelte';

	let identifier = $state('');
	let password = $state('');
	let rememberMe = $state(true);
	let showPassword = $state(false);

	let fieldErrors = $state<{ identifier?: string; password?: string }>({});
	let formNotice = $state<string | null>(null);
	let isSubmitting = $state(false);

	function resolveTargetRoute(usernameOrNisn: string): string {
		const lower = usernameOrNisn.trim().toLowerCase();
		if (/^\d+$/.test(lower) || lower.includes('siswa')) {
			return '/siswa/bills';
		}
		if (lower.includes('kepsek') || lower.includes('supriyadi') || lower.includes('kepala')) {
			return '/kepala-sekolah/dashboard';
		}
		return '/admin/dashboard';
	}

	async function handleSubmit(e: SubmitEvent) {
		e.preventDefault();
		formNotice = null;

		const errors: { identifier?: string; password?: string } = {};
		if (!identifier.trim()) {
			errors.identifier = 'Username atau NISN wajib diisi.';
		}
		if (!password.trim()) {
			errors.password = 'Kata sandi wajib diisi.';
		} else if (password.length < 4) {
			errors.password = 'Kata sandi minimal 4 karakter.';
		}

		fieldErrors = errors;
		if (Object.keys(errors).length > 0) return;

		isSubmitting = true;
		try {
			const target = resolveTargetRoute(identifier);
			await goto(target);
		} finally {
			isSubmitting = false;
		}
	}

	function handleForgotPassword() {
		formNotice =
			'Untuk reset kata sandi, silakan hubungi Admin Tata Usaha (TU) SMKN 4 Bojonegoro.';
	}
</script>

<form onsubmit={handleSubmit} class="mt-8 space-y-5" novalidate>
	<!-- Username / NISN -->
	<div>
		<label for="login-identifier" class="block text-xs font-bold text-slate-800">
			Username / NISN
		</label>
		<div class="relative mt-2">
			<IdCard
				class="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-[#1d63eb]"
			/>
			<input
				id="login-identifier"
				type="text"
				autocomplete="username"
				bind:value={identifier}
				oninput={() => {
					if (fieldErrors.identifier) fieldErrors = { ...fieldErrors, identifier: undefined };
				}}
				placeholder="Contoh: bendahara.siti"
				class="block w-full rounded-xl border-slate-200 bg-slate-50/70 py-3 pr-3.5 pl-10 text-sm text-slate-900 placeholder:text-slate-400 focus:border-[#1456d6] focus:bg-white focus:ring-[#1456d6]"
			/>
		</div>
		{#if fieldErrors.identifier}
			<p class="mt-1.5 text-[11.5px] font-medium text-rose-600">{fieldErrors.identifier}</p>
		{/if}
	</div>

	<!-- Kata Sandi -->
	<div>
		<label for="login-password" class="block text-xs font-bold text-slate-800"> Kata Sandi </label>
		<div class="relative mt-2">
			<Lock
				class="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-[#1d63eb]"
			/>
			<input
				id="login-password"
				type={showPassword ? 'text' : 'password'}
				autocomplete="current-password"
				bind:value={password}
				oninput={() => {
					if (fieldErrors.password) fieldErrors = { ...fieldErrors, password: undefined };
				}}
				placeholder="Masukkan kata sandi akun"
				class="block w-full rounded-xl border-slate-200 bg-slate-50/70 py-3 pr-11 pl-10 text-sm text-slate-900 placeholder:text-slate-400 focus:border-[#1456d6] focus:bg-white focus:ring-[#1456d6]"
			/>
			<button
				type="button"
				onclick={() => (showPassword = !showPassword)}
				aria-label={showPassword ? 'Sembunyikan kata sandi' : 'Tampilkan kata sandi'}
				class="absolute top-1/2 right-3 -translate-y-1/2 cursor-pointer rounded-lg p-1 text-slate-500 transition-colors hover:text-slate-800"
			>
				{#if showPassword}
					<EyeOff class="h-4 w-4" />
				{:else}
					<Eye class="h-4 w-4" />
				{/if}
			</button>
		</div>
		{#if fieldErrors.password}
			<p class="mt-1.5 text-[11.5px] font-medium text-rose-600">{fieldErrors.password}</p>
		{/if}
	</div>

	<!-- Ingat Sesi & Lupa Sandi -->
	<div class="flex items-center justify-between gap-2 pt-0.5">
		<label class="inline-flex cursor-pointer items-center gap-2 text-xs text-slate-600">
			<input
				type="checkbox"
				bind:checked={rememberMe}
				class="h-4 w-4 cursor-pointer rounded border-slate-300 text-[#0d52d6] focus:ring-[#0d52d6]"
			/>
			<span>Ingat sesi login</span>
		</label>

		<button
			type="button"
			onclick={handleForgotPassword}
			class="cursor-pointer text-xs font-semibold text-[#1456d6] transition-colors hover:text-[#0f46b3]"
		>
			Lupa sandi?
		</button>
	</div>

	{#if formNotice}
		<div class="rounded-xl border border-blue-100 bg-blue-50/70 px-3.5 py-2.5 text-xs text-[#1456d6]">
			{formNotice}
		</div>
	{/if}

	<!-- Submit Button -->
	<button
		type="submit"
		disabled={isSubmitting}
		class="inline-flex w-full cursor-pointer items-center justify-center gap-2 rounded-xl bg-[#0d52d6] px-4 py-3 text-sm font-semibold text-white shadow-sm shadow-blue-900/15 transition-colors hover:bg-[#0a43b3] disabled:cursor-not-allowed disabled:opacity-60"
	>
		<LogIn class="h-4 w-4 shrink-0" />
		<span>{isSubmitting ? 'Memproses...' : 'Masuk'}</span>
	</button>
</form>
