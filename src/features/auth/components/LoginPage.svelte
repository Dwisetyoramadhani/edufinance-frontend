<script lang="ts">
	import LoginForm from './LoginForm.svelte';
</script>

<div class="flex min-h-screen w-full flex-col lg:flex-row">
	<!-- Left Panel: Navy Brand & Illustration -->
	<section
		class="relative flex flex-col justify-between bg-[#1d2b3e] px-8 py-12 text-center lg:w-[42%] lg:min-h-screen lg:px-12"
	>
		<div class="hidden lg:block"></div>

		<div class="mx-auto flex max-w-sm flex-col items-center justify-center py-6 lg:py-0">
			<img
				src="/images/icon-login.png"
				alt="Ilustrasi EduFinance"
				class="h-auto w-[220px] object-contain select-none sm:w-[250px]"
			/>

			<h1 class="mt-6 text-3xl font-extrabold tracking-tight text-white sm:text-[34px]">
				EduFinance
			</h1>
			<p class="mt-2 text-sm font-medium text-slate-400">Keuangan Sekolah Terpadu</p>
		</div>

		<div class="mx-auto mt-8 w-full max-w-md border-t border-white/10 lg:mt-0"></div>
	</section>

	<!-- Right Panel: Login Card -->
	<section
		class="flex flex-1 items-center justify-center bg-[#f7f9fc] px-4 py-10 sm:px-8 lg:px-12"
	>
		<div
			class="w-full max-w-[440px] rounded-3xl border border-slate-200/80 bg-white p-8 shadow-xl shadow-slate-900/[0.04] sm:p-10"
		>
			<!-- Brand Logo & School Name -->
			<div class="flex items-center justify-center gap-2">
				<img
					src="/images/logo-edufinance.png"
					alt="Logo EduFinance"
					class="flex h-14 w-14 shrink-0 items-center justify-center overflow-hidden rounded-full object-contain"
				/>
				<div class="text-left">
					<div class="text-xl leading-tight font-extrabold tracking-tight text-slate-900">
						EduFinance
					</div>
					<div class="text-xs font-semibold text-[#1d63eb]">SMKN 4 Bojonegoro</div>
				</div>
			</div>

			<!-- Login Form -->
			<LoginForm />

			<!-- Footer Help Text -->
			<p class="mt-7 text-center text-xs text-slate-400">
				Kendala login?
				<a
					href="mailto:tu@smkn4bojonegoro.sch.id?subject=Kendala%20Login%20EduFinance"
					class="cursor-pointer font-medium text-slate-500 transition-colors hover:text-[#1456d6] hover:underline"
				>
					Hubungi Admin TU.
				</a>
			</p>
		</div>
	</section>
</div>
