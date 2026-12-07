<script lang="ts">
	import { X, GraduationCap, User, Hash, Lock, UserPlus } from 'lucide-svelte';
	import { MAJOR_OPTIONS, STUDENT_GRADES } from '../api/users.mock';
	import type {
		AccountStatus,
		MajorCode,
		StudentAccount,
		StudentAccountPayload,
		StudentGrade
	} from '../types/user.type';

	interface Props {
		open: boolean;
		editingStudent?: StudentAccount | null;
		onClose: () => void;
		onSave: (payload: StudentAccountPayload, editingId?: number) => void;
	}

	let { open, editingStudent = null, onClose, onSave }: Props = $props();

	let fullName = $state('');
	let nisn = $state('');
	let grade = $state<StudentGrade>('Kelas XI');
	let majorCode = $state<MajorCode>('TKJ');
	let initialPassword = $state('EduFinance2026');
	let status = $state<AccountStatus>('active');
	let errorMsg = $state('');

	$effect(() => {
		if (open) {
			if (editingStudent) {
				fullName = editingStudent.fullName;
				nisn = editingStudent.nisn;
				grade = editingStudent.grade;
				majorCode = editingStudent.majorCode;
				initialPassword = 'EduFinance2026';
				status = editingStudent.status;
			} else {
				fullName = '';
				nisn = '';
				grade = 'Kelas XI';
				majorCode = 'TKJ';
				initialPassword = 'EduFinance2026';
				status = 'active';
			}
			errorMsg = '';
		}
	});

	function handleSubmit(e: SubmitEvent) {
		e.preventDefault();
		if (!fullName.trim()) {
			errorMsg = 'Nama lengkap siswa wajib diisi.';
			return;
		}
		if (!nisn.trim()) {
			errorMsg = 'NISN siswa wajib diisi.';
			return;
		}
		if (!editingStudent && initialPassword.trim().length < 6) {
			errorMsg = 'Kata sandi awal minimal 6 karakter.';
			return;
		}

		errorMsg = '';
		onSave(
			{
				fullName: fullName.trim(),
				nisn: nisn.trim(),
				grade,
				majorCode,
				initialPassword: initialPassword.trim(),
				status
			},
			editingStudent?.id
		);
		onClose();
	}
</script>

{#if open}
	<div
		class="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/50 p-4 backdrop-blur-[1px]"
		role="dialog"
		aria-modal="true"
		aria-labelledby="student-modal-title"
	>
		<div class="w-full max-w-[540px] rounded-2xl border border-slate-200 bg-white p-6 shadow-2xl">
			<!-- Header -->
			<div class="flex items-start justify-between gap-3">
				<div class="flex items-center gap-3.5">
					<div
						class="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-[#1456d6] text-white shadow-xs"
					>
						<GraduationCap class="h-5 w-5" />
					</div>
					<div>
						<p class="text-[11px] font-bold tracking-wider text-[#1456d6] uppercase">
							DATA AKUN SISWA
						</p>
						<h2 id="student-modal-title" class="mt-0.5 text-lg font-bold text-slate-900">
							{editingStudent ? 'Edit Akun Siswa' : 'Tambah Akun Siswa'}
						</h2>
					</div>
				</div>

				<button
					type="button"
					onclick={onClose}
					aria-label="Tutup modal"
					class="flex h-8 w-8 cursor-pointer items-center justify-center rounded-full bg-slate-100 text-slate-500 transition-colors hover:bg-slate-200 hover:text-slate-800"
				>
					<X class="h-4 w-4" />
				</button>
			</div>

			<!-- Form -->
			<form onsubmit={handleSubmit} class="mt-6 space-y-4">
				<div>
					<label for="student-fullname" class="block text-xs font-bold text-slate-800">
						Nama Lengkap Siswa
					</label>
					<div class="relative mt-1.5">
						<User
							class="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-[#1d63eb]"
						/>
						<input
							id="student-fullname"
							type="text"
							bind:value={fullName}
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
								class="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-[#1d63eb]"
							/>
							<input
								id="student-nisn"
								type="text"
								bind:value={nisn}
								placeholder="0074829104"
								class="block w-full rounded-xl border-slate-200 bg-white py-2.5 pr-3.5 pl-10 text-sm text-slate-900 tabular-nums placeholder:text-slate-400 focus:border-[#1456d6] focus:ring-[#1456d6]"
							/>
						</div>
					</div>

					<div>
						<label for="student-grade" class="block text-xs font-bold text-slate-800">Kelas</label>
						<select
							id="student-grade"
							bind:value={grade}
							class="mt-1.5 block w-full cursor-pointer rounded-xl border-slate-200 bg-white py-2.5 pr-9 pl-3.5 text-sm text-slate-800 focus:border-[#1456d6] focus:ring-[#1456d6]"
						>
							{#each STUDENT_GRADES as g (g)}
								<option value={g}>{g}</option>
							{/each}
						</select>
					</div>
				</div>

				<div>
					<label for="student-major" class="block text-xs font-bold text-slate-800">Jurusan</label>
					<select
						id="student-major"
						bind:value={majorCode}
						class="mt-1.5 block w-full cursor-pointer rounded-xl border-slate-200 bg-white py-2.5 pr-9 pl-3.5 text-sm text-slate-800 focus:border-[#1456d6] focus:ring-[#1456d6]"
					>
						{#each MAJOR_OPTIONS as major (major.code)}
							<option value={major.code}>{major.code} — {major.name}</option>
						{/each}
					</select>
				</div>

				<div class="grid grid-cols-1 gap-4 sm:grid-cols-2">
					<div>
						<label for="student-password" class="block text-xs font-bold text-slate-800">
							Kata Sandi Awal
						</label>
						<div class="relative mt-1.5">
							<Lock
								class="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-[#1d63eb]"
							/>
							<input
								id="student-password"
								type="text"
								bind:value={initialPassword}
								placeholder="EduFinance2026"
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
							bind:value={status}
							class="mt-1.5 block w-full cursor-pointer rounded-xl border-slate-200 bg-white py-2.5 pr-9 pl-3.5 text-sm text-slate-800 focus:border-[#1456d6] focus:ring-[#1456d6]"
						>
							<option value="active">Aktif</option>
							<option value="inactive">Nonaktif</option>
						</select>
					</div>
				</div>

				{#if errorMsg}
					<p class="rounded-xl bg-rose-50 px-3.5 py-2 text-xs font-medium text-rose-700">
						{errorMsg}
					</p>
				{/if}

				<div class="flex items-center justify-end gap-2.5 border-t border-slate-200/80 pt-5">
					<button
						type="button"
						onclick={onClose}
						class="cursor-pointer rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-xs font-semibold text-slate-700 transition-colors hover:bg-slate-50"
					>
						Batal
					</button>
					<button
						type="submit"
						class="inline-flex cursor-pointer items-center gap-2 rounded-xl bg-[#0d52d6] px-5 py-2.5 text-xs font-semibold text-white shadow-xs transition-colors hover:bg-[#0a43b3]"
					>
						<UserPlus class="h-4 w-4 shrink-0" />
						<span>{editingStudent ? 'Simpan Perubahan' : 'Simpan Akun Siswa'}</span>
					</button>
				</div>
			</form>
		</div>
	</div>
{/if}
