<script lang="ts">
	import { Briefcase, IdCard, Lock, User, UserPlus, X } from 'lucide-svelte';
	import {
		DEFAULT_STAFF_POSITIONS,
		type StaffAccount
	} from '../types/user-management.type';

	interface StaffCreatePayload {
		full_name: string;
		username?: string;
		role: 'admin' | 'kepala_sekolah';
		position?: string;
		nip?: string;
		password: string;
		is_active: boolean;
	}

	interface StaffUpdatePayload {
		full_name?: string;
		username?: string;
		role?: 'admin' | 'kepala_sekolah';
		position?: string;
		nip?: string;
		password?: string;
		is_active?: boolean;
	}

	interface Props {
		open: boolean;
		editingStaff: StaffAccount | null;
		currentUserId: number;
		availablePositions?: string[];
		onClose: () => void;
		onCreate: (payload: StaffCreatePayload) => Promise<void>;
		onUpdate: (userId: number, payload: StaffUpdatePayload) => Promise<void>;
	}

	let {
		open,
		editingStaff,
		currentUserId,
		availablePositions = [],
		onClose,
		onCreate,
		onUpdate
	}: Props = $props();

	let fullName = $state('');
	let positionSelect = $state('Bendahara Sekolah');
	let customPosition = $state('');
	let nip = $state('');
	let username = $state('');
	let role = $state<'admin' | 'kepala_sekolah'>('admin');
	let password = $state('');
	let isActive = $state(true);
	let errorMsg = $state<string | null>(null);
	let isSubmitting = $state(false);

	let isEditMode = $derived(Boolean(editingStaff));
	let isEditingSelf = $derived(Boolean(editingStaff && editingStaff.userId === currentUserId));
	let isEditingRoot = $derived(Boolean(editingStaff?.isRootAdmin));

	let positionOptions = $derived(
		[...new Set([...DEFAULT_STAFF_POSITIONS, ...availablePositions])].filter(Boolean)
	);

	let resolvedPosition = $derived(
		positionSelect === '__custom__' ? customPosition.trim() : positionSelect
	);

	$effect(() => {
		if (open) {
			if (editingStaff) {
				fullName = editingStaff.fullName ?? editingStaff.username;
				const currentPos = editingStaff.position?.trim() ?? '';
				if (!currentPos) {
					positionSelect =
						editingStaff.role === 'kepala_sekolah' ? 'Kepala Sekolah' : 'Bendahara Sekolah';
					customPosition = '';
				} else if (positionOptions.includes(currentPos)) {
					positionSelect = currentPos;
					customPosition = '';
				} else {
					positionSelect = '__custom__';
					customPosition = currentPos;
				}
				nip = editingStaff.nip ?? '';
				username = editingStaff.username;
				role = editingStaff.role;
				password = '';
				isActive = editingStaff.isActive;
			} else {
				fullName = '';
				positionSelect = 'Bendahara Sekolah';
				customPosition = '';
				nip = '';
				username = '';
				role = 'admin';
				password = '';
				isActive = true;
			}
			errorMsg = null;
			isSubmitting = false;
		}
	});

	function handlePositionChange(value: string) {
		positionSelect = value;
		if (!isEditingRoot) {
			if (value.toLowerCase() === 'kepala sekolah') {
				role = 'kepala_sekolah';
			} else if (value !== '__custom__') {
				role = 'admin';
			}
		}
	}

	async function handleSubmit(e: SubmitEvent) {
		e.preventDefault();
		if (isSubmitting) return;

		const trimmedName = fullName.trim();
		const trimmedNip = nip.trim();
		const trimmedUsername = username.trim();

		if (!trimmedName || trimmedName.length > 150) {
			errorMsg = 'Nama lengkap staff wajib diisi (1–150 karakter).';
			return;
		}
		if (positionSelect === '__custom__' && !customPosition.trim()) {
			errorMsg = 'Nama jabatan wajib diisi.';
			return;
		}
		if (trimmedNip.length > 50) {
			errorMsg = 'NIP maksimal 50 karakter.';
			return;
		}
		if (trimmedUsername.length > 100) {
			errorMsg = 'Username maksimal 100 karakter.';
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
			if (editingStaff) {
				const payload: StaffUpdatePayload = {};
				if (trimmedName !== (editingStaff.fullName ?? '')) payload.full_name = trimmedName;
				if (trimmedUsername && trimmedUsername !== editingStaff.username) {
					payload.username = trimmedUsername;
				}
				if (!isEditingRoot && role !== editingStaff.role) payload.role = role;
				if (resolvedPosition !== (editingStaff.position ?? '')) {
					payload.position = resolvedPosition;
				}
				if (trimmedNip !== (editingStaff.nip ?? '')) payload.nip = trimmedNip;
				if (password.length > 0) payload.password = password;
				if (!isEditingSelf && isActive !== editingStaff.isActive) payload.is_active = isActive;

				if (Object.keys(payload).length === 0) {
					onClose();
					return;
				}
				await onUpdate(editingStaff.userId, payload);
			} else {
				await onCreate({
					full_name: trimmedName,
					...(trimmedUsername ? { username: trimmedUsername } : {}),
					role,
					...(resolvedPosition ? { position: resolvedPosition } : {}),
					...(trimmedNip ? { nip: trimmedNip } : {}),
					password,
					is_active: isActive
				});
			}
			onClose();
		} catch (error) {
			errorMsg = error instanceof Error ? error.message : 'Gagal menyimpan akun staff.';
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
		aria-labelledby="staff-modal-title"
	>
		<div
			class="max-h-[92vh] w-full max-w-lg overflow-y-auto rounded-2xl border border-slate-200 bg-white p-6 shadow-2xl"
		>
			<div class="flex items-start justify-between gap-3">
				<div class="flex items-center gap-3">
					<div
						class="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-[#1456d6] text-white shadow-xs"
					>
						<Briefcase class="h-5 w-5" />
					</div>
					<div>
						<p class="text-[11px] font-bold tracking-wider text-[#1456d6] uppercase">
							DATA AKUN STAFF
						</p>
						<h2 id="staff-modal-title" class="text-lg font-extrabold text-slate-900">
							{isEditMode ? 'Edit Akun Staff' : 'Tambah Akun Staff'}
						</h2>
					</div>
				</div>

				<button
					type="button"
					onclick={onClose}
					aria-label="Tutup modal akun staff"
					class="rounded-full bg-slate-100 p-2 text-slate-500 transition-colors hover:bg-slate-200 hover:text-slate-700"
				>
					<X class="h-4 w-4" />
				</button>
			</div>

			<form onsubmit={handleSubmit} class="mt-6 space-y-4">
				<div>
					<label for="staff-fullname" class="block text-xs font-bold text-slate-800">
						Nama Lengkap Staff
					</label>
					<div class="relative mt-1.5">
						<User
							class="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-[#1456d6]"
						/>
						<input
							id="staff-fullname"
							type="text"
							bind:value={fullName}
							required
							maxlength="150"
							placeholder="Contoh: Siti Rahmawati, S.E."
							class="block w-full rounded-xl border-slate-200 bg-white py-2.5 pr-3.5 pl-10 text-sm text-slate-900 placeholder:text-slate-400 focus:border-[#1456d6] focus:ring-[#1456d6]"
						/>
					</div>
				</div>

				<div class="grid grid-cols-1 gap-4 sm:grid-cols-2">
					<div>
						<label for="staff-position" class="block text-xs font-bold text-slate-800">
							Jabatan
						</label>
						<select
							id="staff-position"
							value={positionSelect}
							onchange={(e) => handlePositionChange(e.currentTarget.value)}
							class="mt-1.5 block w-full rounded-xl border-slate-200 bg-white py-2.5 pr-8 pl-3.5 text-sm text-slate-800 focus:border-[#1456d6] focus:ring-[#1456d6]"
						>
							{#each positionOptions as pos (pos)}
								<option value={pos}>{pos}</option>
							{/each}
							<option value="__custom__">Jabatan Lainnya…</option>
						</select>
					</div>

					<div>
						<label for="staff-nip" class="block text-xs font-bold text-slate-800">NIP</label>
						<div class="relative mt-1.5">
							<IdCard
								class="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-[#1456d6]"
							/>
							<input
								id="staff-nip"
								type="text"
								bind:value={nip}
								maxlength="50"
								placeholder="Contoh: 198405122010012014"
								class="block w-full rounded-xl border-slate-200 bg-white py-2.5 pr-3.5 pl-10 text-sm text-slate-900 tabular-nums placeholder:text-slate-400 focus:border-[#1456d6] focus:ring-[#1456d6]"
							/>
						</div>
					</div>
				</div>

				{#if positionSelect === '__custom__'}
					<div>
						<label for="staff-custom-position" class="block text-xs font-bold text-slate-800">
							Nama Jabatan
						</label>
						<input
							id="staff-custom-position"
							type="text"
							bind:value={customPosition}
							maxlength="100"
							placeholder="Contoh: Koordinator Sarpras"
							class="mt-1.5 block w-full rounded-xl border-slate-200 bg-white px-3.5 py-2.5 text-sm text-slate-900 placeholder:text-slate-400 focus:border-[#1456d6] focus:ring-[#1456d6]"
						/>
					</div>
				{/if}

				<div class="grid grid-cols-1 gap-4 sm:grid-cols-2">
					<div>
						<label for="staff-role" class="block text-xs font-bold text-slate-800">
							Hak Akses Portal
						</label>
						<select
							id="staff-role"
							bind:value={role}
							disabled={isEditingRoot}
							class="mt-1.5 block w-full rounded-xl border-slate-200 bg-white py-2.5 pr-8 pl-3.5 text-sm text-slate-800 focus:border-[#1456d6] focus:ring-[#1456d6] disabled:bg-slate-50 disabled:text-slate-500"
						>
							<option value="admin">Admin / Bendahara</option>
							<option value="kepala_sekolah">Kepala Sekolah</option>
						</select>
					</div>

					<div>
						<label for="staff-username" class="block text-xs font-bold text-slate-800">
							Username Login {isEditMode ? '' : '(Opsional)'}
						</label>
						<input
							id="staff-username"
							type="text"
							bind:value={username}
							maxlength="100"
							placeholder="Otomatis dari NIP / nama"
							class="mt-1.5 block w-full rounded-xl border-slate-200 bg-white px-3.5 py-2.5 text-sm text-slate-900 placeholder:text-slate-400 focus:border-[#1456d6] focus:ring-[#1456d6]"
						/>
					</div>
				</div>

				<div class="grid grid-cols-1 gap-4 sm:grid-cols-2">
					<div>
						<label for="staff-password" class="block text-xs font-bold text-slate-800">
							{isEditMode ? 'Kata Sandi Baru (Opsional)' : 'Kata Sandi Awal'}
						</label>
						<div class="relative mt-1.5">
							<Lock
								class="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-[#1456d6]"
							/>
							<input
								id="staff-password"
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
						<label for="staff-status" class="block text-xs font-bold text-slate-800">
							Status Akun
						</label>
						<select
							id="staff-status"
							disabled={isEditingSelf}
							value={isActive ? 'active' : 'inactive'}
							onchange={(e) => (isActive = e.currentTarget.value === 'active')}
							class="mt-1.5 block w-full rounded-xl border-slate-200 bg-white py-2.5 pr-8 pl-3.5 text-sm text-slate-800 focus:border-[#1456d6] focus:ring-[#1456d6] disabled:bg-slate-50 disabled:text-slate-500"
						>
							<option value="active">Aktif</option>
							<option value="inactive">Nonaktif</option>
						</select>
					</div>
				</div>

				<p class="text-[11px] text-slate-500">
					Staff dapat login menggunakan <strong>Username</strong> maupun <strong>NIP</strong>.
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
								Simpan Akun Staff
							{/if}
						</span>
					</button>
				</div>
			</form>
		</div>
	</div>
{/if}
