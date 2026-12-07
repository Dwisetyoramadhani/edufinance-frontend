<script lang="ts">
	import { GraduationCap, Hash, Lock, User, UserPlus, X } from 'lucide-svelte';
	import {
		DEFAULT_MAJOR_OPTIONS,
		MAJOR_LABELS,
		type StudentAccount
	} from '../types/user-management.type';

	interface StudentCreatePayload {
		name: string;
		nisn: string;
		class_name: string;
		major?: string;
		password: string;
		is_active: boolean;
	}

	interface StudentUpdatePayload {
		name?: string;
		nisn?: string;
		class_name?: string;
		major?: string;
		password?: string;
		is_active?: boolean;
	}

	interface Props {
		open: boolean;
		editingStudent: StudentAccount | null;
		availableClasses?: string[];
		availableMajors?: string[];
		onClose: () => void;
		onCreate: (payload: StudentCreatePayload) => Promise<void>;
		onUpdate: (studentId: number, payload: StudentUpdatePayload) => Promise<void>;
	}

	let {
		open,
		editingStudent,
		availableClasses = [],
		availableMajors = [],
		onClose,
		onCreate,
		onUpdate
	}: Props = $props();

	let name = $state('');
	let nisn = $state('');
	let className = $state('Kelas XI');
	let majorSelect = $state('TKJ');
	let customMajor = $state('');
	let password = $state('');
	let isActive = $state(true);
	let errorMsg = $state<string | null>(null);
	let isSubmitting = $state(false);

	let isEditMode = $derived(Boolean(editingStudent));

	let classSuggestions = $derived(
		[...new Set(['Kelas X', 'Kelas XI', 'Kelas XII', ...availableClasses])].filter(Boolean)
	);

	let majorOptions = $derived.by(() => {
		const map: Record<string, string> = {};
		for (const def of DEFAULT_MAJOR_OPTIONS) {
			map[def.code] = `${def.code} — ${def.name}`;
		}
		for (const raw of availableMajors) {
			const trimmed = raw.trim();
			if (!trimmed) continue;
			const upper = trimmed.toUpperCase();
			if (MAJOR_LABELS[upper]) {
				map[upper] = `${upper} — ${MAJOR_LABELS[upper]}`;
			} else if (!map[trimmed]) {
				map[trimmed] = trimmed;
			}
		}
		return Object.entries(map).map(([value, label]) => ({ value, label }));
	});

	let resolvedMajor = $derived(majorSelect === '__custom__' ? customMajor.trim() : majorSelect);

	$effect(() => {
		if (open) {
			if (editingStudent) {
				name = editingStudent.name;
				nisn = editingStudent.nisn;
				className = editingStudent.className;
				const currentMajor = editingStudent.major?.trim() || editingStudent.majorCode;
				const matchedOpt = majorOptions.find(
					(opt) => opt.value.toLowerCase() === currentMajor.toLowerCase()
				);
				if (matchedOpt) {
					majorSelect = matchedOpt.value;
					customMajor = '';
				} else if (currentMajor && currentMajor !== '-') {
					majorSelect = '__custom__';
					customMajor = currentMajor;
				} else {
					majorSelect = 'TKJ';
					customMajor = '';
				}
				password = '';
				isActive = editingStudent.isActive;
			} else {
				name = '';
				nisn = '';
				className = availableClasses[0] ?? 'Kelas XI';
				majorSelect = majorOptions[0]?.value ?? 'TKJ';
				customMajor = '';
				password = '';
				isActive = true;
			}
			errorMsg = null;
			isSubmitting = false;
		}
	});

	async function handleSubmit(e: SubmitEvent) {
		e.preventDefault();
		if (isSubmitting) return;

		const trimmedName = name.trim();
		const trimmedNisn = nisn.trim();
		const trimmedClass = className.trim();

		if (!trimmedName || trimmedName.length > 150) {
			errorMsg = 'Nama lengkap siswa wajib diisi (1–150 karakter).';
			return;
		}
		if (!trimmedNisn || trimmedNisn.length > 30) {
			errorMsg = 'NISN wajib diisi (1–30 karakter).';
			return;
		}
		if (!trimmedClass || trimmedClass.length > 50) {
			errorMsg = 'Kelas wajib diisi (1–50 karakter).';
			return;
		}
		if (majorSelect === '__custom__' && !customMajor.trim()) {
			errorMsg = 'Nama jurusan wajib diisi.';
			return;
		}
		if (resolvedMajor.length > 100) {
			errorMsg = 'Jurusan maksimal 100 karakter.';
			return;
		}
		if (!isEditMode && password.length < 8) {
			errorMsg = 'Kata sandi awal minimal 8 karakter.';
			return;
		}
		if (isEditMode && password.length > 0 && password.length < 8) {
			errorMsg = 'Kata sandi baru minimal 8 karakter (atau kosongkan jika tidak diubah).';
			return;
		}

		errorMsg = null;
		isSubmitting = true;
		try {
			if (editingStudent) {
				const payload: StudentUpdatePayload = {};
				if (trimmedName !== editingStudent.name) payload.name = trimmedName;
				if (trimmedNisn !== editingStudent.nisn) payload.nisn = trimmedNisn;
				if (trimmedClass !== editingStudent.className) payload.class_name = trimmedClass;
				if (resolvedMajor && resolvedMajor !== editingStudent.major) payload.major = resolvedMajor;
				if (password.length > 0) payload.password = password;
				if (isActive !== editingStudent.isActive) payload.is_active = isActive;

				if (Object.keys(payload).length === 0) {
					onClose();
					return;
				}
				await onUpdate(editingStudent.studentId, payload);
			} else {
				await onCreate({
					name: trimmedName,
					nisn: trimmedNisn,
					class_name: trimmedClass,
					...(resolvedMajor ? { major: resolvedMajor } : {}),
					password,
					is_active: isActive
				});
			}
			onClose();
		} catch (error) {
			errorMsg = error instanceof Error ? error.message : 'Gagal menyimpan akun siswa.';
		} finally {
			isSubmitting = false;
		}
	}
</script>

{#if open}
	<div
		class="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/55 p-4 backdrop-blur-[1px]"
		role="dialog"
		aria-modal="true"
		aria-labelledby="student-modal-title"
	>
		<div
			class="max-h-[92vh] w-full max-w-lg overflow-y-auto rounded-2xl border border-slate-200 bg-white p-6 shadow-2xl"
		>
			<div class="flex items-start justify-between gap-3">
				<div class="flex items-center gap-3">
					<div
						class="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-[#1456d6] text-white shadow-xs"
					>
						<GraduationCap class="h-5 w-5" />
					</div>
					<div>
						<p class="text-[11px] font-bold tracking-wider text-[#1456d6] uppercase">
							DATA AKUN SISWA
						</p>
						<h2 id="student-modal-title" class="text-lg font-extrabold text-slate-900">
							{isEditMode ? 'Edit Akun Siswa' : 'Tambah Akun Siswa'}
						</h2>
					</div>
				</div>

				<button
					type="button"
					onclick={onClose}
					aria-label="Tutup modal akun siswa"
					class="rounded-full bg-slate-100 p-2 text-slate-500 transition-colors hover:bg-slate-200 hover:text-slate-700"
				>
					<X class="h-4 w-4" />
				</button>
			</div>

			<form onsubmit={handleSubmit} class="mt-6 space-y-4">
				<div>
					<label for="student-fullname" class="block text-xs font-bold text-slate-800">
						Nama Lengkap Siswa
					</label>
					<div class="relative mt-1.5">
						<User
							class="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-[#1456d6]"
						/>
						<input
							id="student-fullname"
							type="text"
							bind:value={name}
							required
							maxlength="150"
							placeholder="Contoh: Nadia Putri Lestari"
							class="block w-full rounded-xl border-slate-200 bg-white py-2.5 pr-3.5 pl-10 text-sm text-slate-900 placeholder:text-slate-400 focus:border-[#1456d6] focus:ring-[#1456d6]"
						/>
					</div>
				</div>

				<div class="grid grid-cols-1 gap-4 sm:grid-cols-2">
					<div>
						<label for="student-nisn" class="block text-xs font-bold text-slate-800">NISN</label>
						<div class="relative mt-1.5">
							<Hash
								class="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-[#1456d6]"
							/>
							<input
								id="student-nisn"
								type="text"
								bind:value={nisn}
								required
								maxlength="30"
								placeholder="Contoh: 0074829104"
								class="block w-full rounded-xl border-slate-200 bg-white py-2.5 pr-3.5 pl-10 text-sm text-slate-900 tabular-nums placeholder:text-slate-400 focus:border-[#1456d6] focus:ring-[#1456d6]"
							/>
						</div>
					</div>

					<div>
						<label for="student-class" class="block text-xs font-bold text-slate-800">Kelas</label>
						<input
							id="student-class"
							type="text"
							list="student-class-suggestions"
							bind:value={className}
							required
							maxlength="50"
							placeholder="Contoh: XI TKJ 2 atau Kelas XI"
							class="mt-1.5 block w-full rounded-xl border-slate-200 bg-white px-3.5 py-2.5 text-sm text-slate-900 placeholder:text-slate-400 focus:border-[#1456d6] focus:ring-[#1456d6]"
						/>
						<datalist id="student-class-suggestions">
							{#each classSuggestions as cls (cls)}
								<option value={cls}></option>
							{/each}
						</datalist>
					</div>
				</div>

				<div>
					<label for="student-major" class="block text-xs font-bold text-slate-800">Jurusan</label>
					<select
						id="student-major"
						bind:value={majorSelect}
						class="mt-1.5 block w-full rounded-xl border-slate-200 bg-white py-2.5 pr-8 pl-3.5 text-sm text-slate-800 focus:border-[#1456d6] focus:ring-[#1456d6]"
					>
						{#each majorOptions as opt (opt.value)}
							<option value={opt.value}>{opt.label}</option>
						{/each}
						<option value="__custom__">Jurusan Lainnya…</option>
					</select>
				</div>

				{#if majorSelect === '__custom__'}
					<div>
						<label for="student-custom-major" class="block text-xs font-bold text-slate-800">
							Kode / Nama Jurusan
						</label>
						<input
							id="student-custom-major"
							type="text"
							bind:value={customMajor}
							maxlength="100"
							placeholder="Contoh: TJKT atau Geomatika"
							class="mt-1.5 block w-full rounded-xl border-slate-200 bg-white px-3.5 py-2.5 text-sm text-slate-900 placeholder:text-slate-400 focus:border-[#1456d6] focus:ring-[#1456d6]"
						/>
					</div>
				{/if}

				<div class="grid grid-cols-1 gap-4 sm:grid-cols-2">
					<div>
						<label for="student-password" class="block text-xs font-bold text-slate-800">
							{isEditMode ? 'Kata Sandi Baru (Opsional)' : 'Kata Sandi Awal'}
						</label>
						<div class="relative mt-1.5">
							<Lock
								class="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-[#1456d6]"
							/>
							<input
								id="student-password"
								type="password"
								bind:value={password}
								required={!isEditMode}
								minlength={isEditMode ? undefined : 8}
								placeholder={isEditMode ? 'Kosongkan jika tetap' : 'Min. 8 karakter'}
								class="block w-full rounded-xl border-slate-200 bg-white py-2.5 pr-3.5 pl-10 text-sm text-slate-900 placeholder:text-slate-400 focus:border-[#1456d6] focus:ring-[#1456d6]"
							/>
						</div>
					</div>

					<div>
						<label for="student-status" class="block text-xs font-bold text-slate-800">
							Status Akun
						</label>
						<select
							id="student-status"
							value={isActive ? 'active' : 'inactive'}
							onchange={(e) => (isActive = e.currentTarget.value === 'active')}
							class="mt-1.5 block w-full rounded-xl border-slate-200 bg-white py-2.5 pr-8 pl-3.5 text-sm text-slate-800 focus:border-[#1456d6] focus:ring-[#1456d6]"
						>
							<option value="active">Aktif</option>
							<option value="inactive">Nonaktif</option>
						</select>
					</div>
				</div>

				<p class="text-[11px] text-slate-500">
					Siswa login ke portal menggunakan <strong>NISN</strong> dan kata sandi yang diatur di sini.
				</p>

				{#if errorMsg}
					<div
						role="alert"
						class="rounded-xl border border-rose-200 bg-rose-50 px-3.5 py-2.5 text-xs font-medium text-rose-700"
					>
						{errorMsg}
					</div>
				{/if}

				<div class="flex items-center justify-end gap-2.5 border-t border-slate-100 pt-4">
					<button
						type="button"
						onclick={onClose}
						class="rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-xs font-semibold text-slate-700 transition-colors hover:bg-slate-50"
					>
						Batal
					</button>
					<button
						type="submit"
						disabled={isSubmitting}
						class="inline-flex items-center gap-1.5 rounded-xl bg-[#1456d6] px-5 py-2.5 text-xs font-semibold text-white shadow-xs transition-colors hover:bg-[#0f46b3] disabled:opacity-50"
					>
						<UserPlus class="h-4 w-4" />
						<span>
							{#if isSubmitting}
								Menyimpan…
							{:else if isEditMode}
								Simpan Perubahan
							{:else}
								Simpan Akun Siswa
							{/if}
						</span>
					</button>
				</div>
			</form>
		</div>
	</div>
{/if}
