<script lang="ts">
	import { onMount } from 'svelte';
	import { SvelteURLSearchParams } from 'svelte/reactivity';
	import {
		Briefcase,
		ChevronLeft,
		ChevronRight,
		FilterX,
		GraduationCap,
		Pencil,
		Search,
		ShieldCheck,
		Trash2,
		UserPlus
	} from 'lucide-svelte';
	import { apiGet, apiSend } from '$shared/lib/api-client';
	import type { AuthUser } from '$shared/types/role.type';
	import {
		buildAvatarInitials,
		MAJOR_LABELS,
		resolveMajorDisplay,
		type StaffAccount,
		type StudentAccount,
		type UsersSummary
	} from '../types/user-management.type';
	import StaffAccountModal from './StaffAccountModal.svelte';
	import StudentAccountModal from './StudentAccountModal.svelte';
	import DeleteAccountModal from './DeleteAccountModal.svelte';

	interface Props {
		user: AuthUser;
	}

	let { user }: Props = $props();

	interface BackendUsersSummary {
		total_students: number;
		active_students: number;
		total_staff: number;
		active_staff: number;
		total_active_accounts: number;
	}

	interface BackendStaffAccount {
		user_id: number;
		username: string;
		full_name: string | null;
		role: string;
		position: string | null;
		nip: string | null;
		is_root_admin: boolean;
		is_active: boolean;
		created_at: string;
	}

	interface BackendStaffPage {
		items: BackendStaffAccount[];
		total: number;
		page: number;
		per_page: number;
	}

	interface BackendStudentItem {
		student_id: number;
		user_id: number;
		username: string;
		nisn: string;
		name: string;
		class_name: string;
		major: string;
		is_active: boolean;
		total_billed: number | string;
		total_paid: number | string;
		total_arrears: number | string;
	}

	interface BackendStudentPage {
		items: BackendStudentItem[];
		total: number;
		page: number;
		per_page: number;
	}

	interface BackendDeleteResponse {
		deleted: boolean;
		deactivated: boolean;
		message: string;
	}

	const asNumber = (value: number | string | null | undefined) => Number(value) || 0;
	const pageSize = 5;

	// KPI Summary state
	let summary = $state<UsersSummary>({
		totalStudents: 0,
		activeStudents: 0,
		totalStaff: 0,
		activeStaff: 0,
		totalActiveAccounts: 0
	});

	// Staff state
	let staffList = $state<StaffAccount[]>([]);
	let staffTotal = $state(0);
	let staffPositions = $state<string[]>([]);
	let staffLoading = $state(true);
	let staffError = $state<string | null>(null);
	let staffSearch = $state('');
	let staffPositionFilter = $state('all');
	let staffPage = $state(1);
	let staffRequestId = 0;
	let staffSearchTimeout: ReturnType<typeof setTimeout> | undefined;

	// Student state
	let students = $state<StudentAccount[]>([]);
	let studentTotal = $state(0);
	let studentClasses = $state<string[]>([]);
	let studentMajors = $state<string[]>([]);
	let studentsLoading = $state(true);
	let studentsError = $state<string | null>(null);
	let studentSearch = $state('');
	let studentClassFilter = $state('all');
	let studentMajorFilter = $state('all');
	let studentPage = $state(1);
	let studentRequestId = 0;
	let studentSearchTimeout: ReturnType<typeof setTimeout> | undefined;

	// Modals
	let staffModalOpen = $state(false);
	let editingStaff = $state<StaffAccount | null>(null);
	let studentModalOpen = $state(false);
	let editingStudent = $state<StudentAccount | null>(null);
	let deleteTarget = $state<{
		kind: 'staff' | 'student';
		id: number;
		name: string;
		subtitle: string;
	} | null>(null);

	let toastMessage = $state<string | null>(null);

	function showToast(msg: string) {
		toastMessage = msg;
		setTimeout(() => {
			if (toastMessage === msg) toastMessage = null;
		}, 4500);
	}

	function mapStaff(item: BackendStaffAccount): StaffAccount {
		return {
			userId: item.user_id,
			username: item.username,
			fullName: item.full_name,
			role: item.role === 'kepala_sekolah' ? 'kepala_sekolah' : 'admin',
			position: item.position,
			nip: item.nip,
			isRootAdmin: item.is_root_admin,
			isActive: item.is_active,
			createdAt: item.created_at
		};
	}

	function mapStudent(item: BackendStudentItem): StudentAccount {
		const majorInfo = resolveMajorDisplay(item.major, item.class_name);
		return {
			studentId: item.student_id,
			userId: item.user_id,
			username: item.username,
			nisn: item.nisn,
			name: item.name,
			className: item.class_name,
			major: item.major ?? '',
			majorCode: majorInfo.majorCode,
			majorName: majorInfo.majorName,
			isActive: item.is_active,
			totalBilled: asNumber(item.total_billed),
			totalPaid: asNumber(item.total_paid),
			totalArrears: Math.max(0, asNumber(item.total_arrears))
		};
	}

	async function loadSummary() {
		try {
			const res = await apiGet<BackendUsersSummary>('/api/users/summary');
			summary = {
				totalStudents: res.total_students,
				activeStudents: res.active_students,
				totalStaff: res.total_staff,
				activeStaff: res.active_staff,
				totalActiveAccounts: res.total_active_accounts
			};
		} catch {
			// Keep previous summary on transient error
		}
	}

	async function loadStaffPositions() {
		try {
			staffPositions = await apiGet<string[]>('/api/staff/positions');
		} catch {
			staffPositions = [];
		}
	}

	async function loadStaff(page = staffPage) {
		const reqId = ++staffRequestId;
		staffPage = page;
		staffLoading = true;
		staffError = null;
		try {
			const params = new SvelteURLSearchParams({
				page: String(page),
				per_page: String(pageSize)
			});
			if (staffSearch.trim()) params.set('search', staffSearch.trim());
			if (staffPositionFilter !== 'all') params.set('position', staffPositionFilter);

			const res = await apiGet<BackendStaffPage>(`/api/staff?${params}`);
			if (reqId !== staffRequestId) return;

			staffList = res.items.map(mapStaff);
			staffTotal = res.total;
		} catch (error) {
			if (reqId === staffRequestId) {
				staffError = error instanceof Error ? error.message : 'Gagal mengambil daftar akun staff.';
			}
		} finally {
			if (reqId === staffRequestId) {
				staffLoading = false;
			}
		}
	}

	async function loadStudentFilters() {
		try {
			const [classesRes, majorsRes] = await Promise.all([
				apiGet<string[]>('/api/classes'),
				apiGet<string[]>('/api/majors')
			]);
			studentClasses = classesRes;
			studentMajors = majorsRes;
		} catch {
			// Ignore transient filter list errors
		}
	}

	async function loadStudents(page = studentPage) {
		const reqId = ++studentRequestId;
		studentPage = page;
		studentsLoading = true;
		studentsError = null;
		try {
			const params = new SvelteURLSearchParams({
				page: String(page),
				per_page: String(pageSize)
			});
			if (studentSearch.trim()) params.set('search', studentSearch.trim());
			if (studentClassFilter !== 'all') params.set('class', studentClassFilter);
			if (studentMajorFilter !== 'all') params.set('major', studentMajorFilter);

			const res = await apiGet<BackendStudentPage>(`/api/students?${params}`);
			if (reqId !== studentRequestId) return;

			students = res.items.map(mapStudent);
			studentTotal = res.total;
		} catch (error) {
			if (reqId === studentRequestId) {
				studentsError =
					error instanceof Error ? error.message : 'Gagal mengambil daftar akun siswa.';
			}
		} finally {
			if (reqId === studentRequestId) {
				studentsLoading = false;
			}
		}
	}

	onMount(() => {
		void Promise.all([
			loadSummary(),
			loadStaffPositions(),
			loadStaff(1),
			loadStudentFilters(),
			loadStudents(1)
		]);
		return () => {
			if (staffSearchTimeout) clearTimeout(staffSearchTimeout);
			if (studentSearchTimeout) clearTimeout(studentSearchTimeout);
		};
	});

	// Derived pagination info
	let staffTotalPages = $derived(Math.max(1, Math.ceil(staffTotal / pageSize)));
	let staffRangeStart = $derived(staffTotal === 0 ? 0 : (staffPage - 1) * pageSize + 1);
	let staffRangeEnd = $derived(Math.min((staffPage - 1) * pageSize + staffList.length, staffTotal));

	let studentTotalPages = $derived(Math.max(1, Math.ceil(studentTotal / pageSize)));
	let studentRangeStart = $derived(studentTotal === 0 ? 0 : (studentPage - 1) * pageSize + 1);
	let studentRangeEnd = $derived(
		Math.min((studentPage - 1) * pageSize + students.length, studentTotal)
	);

	function formatMajorOptionLabel(raw: string): string {
		const upper = raw.trim().toUpperCase();
		return MAJOR_LABELS[upper] ? `${upper} — ${MAJOR_LABELS[upper]}` : raw;
	}

	function handleStaffSearchInput() {
		if (staffSearchTimeout) clearTimeout(staffSearchTimeout);
		staffSearchTimeout = setTimeout(() => {
			void loadStaff(1);
		}, 300);
	}

	function handleStudentSearchInput() {
		if (studentSearchTimeout) clearTimeout(studentSearchTimeout);
		studentSearchTimeout = setTimeout(() => {
			void loadStudents(1);
		}, 300);
	}

	function resetStaffFilters() {
		staffSearch = '';
		staffPositionFilter = 'all';
		void loadStaff(1);
	}

	function resetStudentFilters() {
		studentSearch = '';
		studentClassFilter = 'all';
		studentMajorFilter = 'all';
		void loadStudents(1);
	}

	// Staff CRUD handlers
	async function handleCreateStaff(payload: {
		full_name: string;
		username?: string;
		role: 'admin' | 'kepala_sekolah';
		position?: string;
		nip?: string;
		password: string;
		is_active: boolean;
	}) {
		const created = await apiSend<BackendStaffAccount>('POST', '/api/staff', payload);
		await Promise.all([loadSummary(), loadStaffPositions(), loadStaff(1)]);
		showToast(`Akun staff "${created.full_name || created.username}" berhasil ditambahkan.`);
	}

	async function handleUpdateStaff(
		userId: number,
		payload: {
			full_name?: string;
			username?: string;
			role?: 'admin' | 'kepala_sekolah';
			position?: string;
			nip?: string;
			password?: string;
			is_active?: boolean;
		}
	) {
		const updated = await apiSend<BackendStaffAccount>('PATCH', `/api/staff/${userId}`, payload);
		await Promise.all([loadSummary(), loadStaffPositions(), loadStaff(staffPage)]);
		showToast(`Akun staff "${updated.full_name || updated.username}" berhasil diperbarui.`);
	}

	// Student CRUD handlers
	async function handleCreateStudent(payload: {
		name: string;
		nisn: string;
		class_name: string;
		major?: string;
		password: string;
		is_active: boolean;
	}) {
		const created = await apiSend<{ name: string }>('POST', '/api/students', payload);
		await Promise.all([loadSummary(), loadStudentFilters(), loadStudents(1)]);
		showToast(`Akun siswa "${created.name}" berhasil ditambahkan.`);
	}

	async function handleUpdateStudent(
		studentId: number,
		payload: {
			name?: string;
			nisn?: string;
			class_name?: string;
			major?: string;
			password?: string;
			is_active?: boolean;
		}
	) {
		const updated = await apiSend<{ name: string }>(
			'PATCH',
			`/api/students/${studentId}`,
			payload
		);
		await Promise.all([loadSummary(), loadStudentFilters(), loadStudents(studentPage)]);
		showToast(`Akun siswa "${updated.name}" berhasil diperbarui.`);
	}

	// Unified delete handler
	async function handleConfirmDelete(target: {
		kind: 'staff' | 'student';
		id: number;
		name: string;
		subtitle: string;
	}) {
		if (target.kind === 'staff') {
			const res = await apiSend<BackendDeleteResponse>('DELETE', `/api/staff/${target.id}`);
			const nextPage = staffList.length <= 1 && staffPage > 1 ? staffPage - 1 : staffPage;
			await Promise.all([loadSummary(), loadStaffPositions(), loadStaff(nextPage)]);
			showToast(res.message);
		} else {
			const res = await apiSend<BackendDeleteResponse>('DELETE', `/api/students/${target.id}`);
			const nextPage = students.length <= 1 && studentPage > 1 ? studentPage - 1 : studentPage;
			await Promise.all([loadSummary(), loadStudentFilters(), loadStudents(nextPage)]);
			showToast(res.message);
		}
	}
</script>

<div class="space-y-5">
	{#if toastMessage}
		<div
			class="rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-xs font-semibold text-emerald-800 shadow-2xs"
		>
			{toastMessage}
		</div>
	{/if}

	<!-- Row 1: 3 KPI Summary Cards -->
	<section class="grid grid-cols-1 gap-4 md:grid-cols-3">
		<div
			class="flex items-center justify-between gap-4 rounded-2xl border border-slate-200/90 bg-white p-5 shadow-xs"
		>
			<div>
				<p class="text-xs font-medium text-slate-500">Total Akun Siswa</p>
				<p class="mt-1.5 text-2xl font-extrabold tracking-tight text-[#1456d6] tabular-nums">
					{summary.totalStudents.toLocaleString('id-ID')} Siswa
				</p>
				<p class="mt-1 text-xs text-slate-500">Tersinkron ke portal siswa</p>
			</div>
			<div
				class="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-blue-50 text-[#1456d6]"
			>
				<GraduationCap class="h-5 w-5" />
			</div>
		</div>

		<div
			class="flex items-center justify-between gap-4 rounded-2xl border border-slate-200/90 bg-white p-5 shadow-xs"
		>
			<div>
				<p class="text-xs font-medium text-slate-500">Total Akun Staff</p>
				<p class="mt-1.5 text-2xl font-extrabold tracking-tight text-[#1456d6] tabular-nums">
					{summary.totalStaff.toLocaleString('id-ID')} Staff
				</p>
				<p class="mt-1 text-xs text-slate-500">Bendahara, Kepsek &amp; Admin TU</p>
			</div>
			<div
				class="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-blue-50 text-[#1456d6]"
			>
				<Briefcase class="h-5 w-5" />
			</div>
		</div>

		<div
			class="flex items-center justify-between gap-4 rounded-2xl border border-slate-200/90 bg-white p-5 shadow-xs"
		>
			<div>
				<p class="text-xs font-medium text-slate-500">Total Akun Aktif</p>
				<p class="mt-1.5 text-2xl font-extrabold tracking-tight text-emerald-700 tabular-nums">
					{summary.totalActiveAccounts.toLocaleString('id-ID')} Aktif
				</p>
				<p class="mt-1 text-xs text-slate-500">Siswa &amp; staff siap login</p>
			</div>
			<div
				class="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-emerald-100 text-emerald-700"
			>
				<ShieldCheck class="h-5 w-5" />
			</div>
		</div>
	</section>

	<!-- Row 2: Staff Filter & Action Bar -->
	<section class="rounded-2xl border border-slate-200/90 bg-white p-5 shadow-xs">
		<div class="flex flex-col gap-3.5 lg:flex-row lg:items-end lg:justify-between">
			<div class="flex flex-1 flex-wrap items-end gap-3">
				<div class="min-w-[220px] flex-1 sm:max-w-md">
					<label for="staff-search" class="block text-xs font-bold text-slate-800">
						Cari Nama Staff atau NIP
					</label>
					<div class="relative mt-1.5">
						<Search
							class="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-slate-400"
						/>
						<input
							id="staff-search"
							type="search"
							bind:value={staffSearch}
							oninput={handleStaffSearchInput}
							placeholder="Ketik nama staff atau NIP..."
							class="block w-full rounded-xl border-slate-200 bg-white py-2.5 pr-3.5 pl-10 text-sm text-slate-900 placeholder:text-slate-400 focus:border-[#1456d6] focus:ring-[#1456d6]"
						/>
					</div>
				</div>

				<div class="min-w-[180px]">
					<label for="staff-position-filter" class="block text-xs font-bold text-slate-800">
						Filter Jabatan
					</label>
					<select
						id="staff-position-filter"
						bind:value={staffPositionFilter}
						onchange={() => void loadStaff(1)}
						class="mt-1.5 block w-full rounded-xl border-slate-200 bg-white py-2.5 pr-8 pl-3.5 text-sm text-slate-800 focus:border-[#1456d6] focus:ring-[#1456d6]"
					>
						<option value="all">Semua Jabatan</option>
						{#each staffPositions as pos (pos)}
							<option value={pos}>{pos}</option>
						{/each}
					</select>
				</div>

				<button
					type="button"
					onclick={resetStaffFilters}
					class="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 text-xs font-semibold text-slate-700 transition-colors hover:bg-slate-50"
				>
					<FilterX class="h-3.5 w-3.5" />
					<span>Reset</span>
				</button>
			</div>

			<button
				type="button"
				onclick={() => {
					editingStaff = null;
					staffModalOpen = true;
				}}
				class="inline-flex shrink-0 items-center justify-center gap-2 rounded-xl bg-[#1456d6] px-4 py-2.5 text-[13px] font-semibold text-white shadow-xs transition-colors hover:bg-[#0f46b3]"
			>
				<Briefcase class="h-4 w-4" />
				<span>Tambah Akun Staff</span>
			</button>
		</div>
	</section>

	<!-- Row 3: Staff Table -->
	<section class="overflow-hidden rounded-2xl border border-slate-200/90 bg-white shadow-xs">
		<div class="border-b border-slate-200/80 px-6 py-4">
			<h2 class="text-[15px] font-bold text-slate-900">Daftar Akun Staff</h2>
			<p class="mt-0.5 text-xs text-slate-500">
				Menampilkan {staffList.length} dari {staffTotal} akun staff
			</p>
		</div>

		{#if staffError}
			<div class="p-6">
				<div
					role="alert"
					class="flex items-center justify-between gap-3 rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-xs text-rose-800"
				>
					<span>{staffError}</span>
					<button type="button" onclick={() => void loadStaff(staffPage)} class="font-bold underline">
						Coba lagi
					</button>
				</div>
			</div>
		{:else}
			<div class="overflow-x-auto">
				<table class="min-w-full divide-y divide-slate-200/80 text-left">
					<thead class="bg-slate-50/90">
						<tr>
							<th class="px-6 py-3 text-[11.5px] font-semibold text-slate-600">Nama Staff</th>
							<th class="px-4 py-3 text-[11.5px] font-semibold text-slate-600">Jabatan</th>
							<th class="px-4 py-3 text-[11.5px] font-semibold text-slate-600">NIP</th>
							<th class="px-4 py-3 text-[11.5px] font-semibold text-slate-600">Status</th>
							<th class="px-6 py-3 text-right text-[11.5px] font-semibold text-slate-600">Aksi</th>
						</tr>
					</thead>
					<tbody class="divide-y divide-slate-100 bg-white text-[13px]">
						{#if staffLoading && staffList.length === 0}
							<tr>
								<td colspan="5" class="px-6 py-10 text-center text-sm text-slate-500">
									Memuat daftar akun staff…
								</td>
							</tr>
						{:else if staffList.length === 0}
							<tr>
								<td colspan="5" class="px-6 py-10 text-center text-sm text-slate-500">
									Tidak ada akun staff yang sesuai dengan filter pencarian.
								</td>
							</tr>
						{:else}
							{#each staffList as staff (staff.userId)}
								{@const displayName = staff.fullName || staff.username}
								{@const positionLabel =
									staff.position ||
									(staff.role === 'kepala_sekolah' ? 'Kepala Sekolah' : 'Admin / Bendahara')}
								{@const canEdit = !staff.isRootAdmin || staff.userId === user.id}
								{@const canDelete = !staff.isRootAdmin && staff.userId !== user.id}
								<tr class="transition-colors hover:bg-slate-50/70">
									<td class="px-6 py-4">
										<div class="flex items-center gap-3">
											<div
												class="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-sky-500 text-xs font-bold text-white"
											>
												{buildAvatarInitials(displayName)}
											</div>
											<div>
												<div class="font-bold text-slate-900">{displayName}</div>
												<div class="text-[11px] text-slate-400">
													@{staff.username}{staff.isRootAdmin ? ' • Root Admin' : ''}
												</div>
											</div>
										</div>
									</td>

									<td class="px-4 py-4 whitespace-nowrap">
										<span
											class="inline-flex items-center rounded-full px-3 py-1 text-[11.5px] font-semibold {staff.role ===
											'kepala_sekolah'
												? 'bg-indigo-50 text-indigo-700'
												: 'bg-blue-50 text-[#1456d6]'}"
										>
											{positionLabel}
										</span>
									</td>

									<td class="px-4 py-4 font-semibold whitespace-nowrap text-slate-800 tabular-nums">
										{staff.nip || '-'}
									</td>

									<td class="px-4 py-4 whitespace-nowrap">
										{#if staff.isActive}
											<span
												class="inline-flex items-center gap-1.5 rounded-full bg-emerald-100 px-3 py-1 text-[11.5px] font-semibold text-emerald-700"
											>
												<span class="h-1.5 w-1.5 rounded-full bg-emerald-600"></span>
												<span>Aktif</span>
											</span>
										{:else}
											<span
												class="inline-flex items-center gap-1.5 rounded-full bg-slate-100 px-3 py-1 text-[11.5px] font-semibold text-slate-600"
											>
												<span class="h-1.5 w-1.5 rounded-full bg-slate-400"></span>
												<span>Nonaktif</span>
											</span>
										{/if}
									</td>

									<td class="px-6 py-4 text-right whitespace-nowrap">
										<div class="inline-flex items-center gap-2">
											{#if canEdit}
												<button
													type="button"
													onclick={() => {
														editingStaff = staff;
														staffModalOpen = true;
													}}
													class="inline-flex items-center gap-1 rounded-lg border border-blue-200 bg-white px-3 py-1.5 text-xs font-semibold text-[#1456d6] transition-colors hover:bg-blue-50"
												>
													<Pencil class="h-3.5 w-3.5" />
													<span>Edit</span>
												</button>
											{/if}

											{#if canDelete}
												<button
													type="button"
													onclick={() =>
														(deleteTarget = {
															kind: 'staff',
															id: staff.userId,
															name: displayName,
															subtitle: staff.nip ? `NIP ${staff.nip}` : `@${staff.username}`
														})}
													class="inline-flex items-center gap-1 rounded-lg border border-rose-200 bg-white px-3 py-1.5 text-xs font-semibold text-rose-600 transition-colors hover:bg-rose-50"
												>
													<Trash2 class="h-3.5 w-3.5" />
													<span>Hapus</span>
												</button>
											{:else if !canEdit}
												<span
													class="inline-flex items-center rounded-lg bg-slate-100 px-3 py-1.5 text-[11.5px] font-semibold text-slate-500"
												>
													Akun Root
												</span>
											{/if}
										</div>
									</td>
								</tr>
							{/each}
						{/if}
					</tbody>
				</table>
			</div>

			<div
				class="flex flex-wrap items-center justify-between gap-3 border-t border-slate-200/80 bg-slate-50/50 px-6 py-3.5"
			>
				<p class="text-xs text-slate-500">
					Menampilkan {staffRangeStart}–{staffRangeEnd} dari {staffTotal} data
				</p>

				<div class="flex items-center gap-1.5">
					<button
						type="button"
						disabled={staffPage <= 1}
						onclick={() => void loadStaff(staffPage - 1)}
						class="inline-flex items-center gap-1 rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-xs font-medium text-slate-600 transition-colors hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-45"
					>
						<ChevronLeft class="h-3.5 w-3.5" />
						<span>Prev</span>
					</button>

					{#each Array.from({ length: staffTotalPages }, (_, i) => i + 1).filter((p) => p === 1 || p === staffTotalPages || Math.abs(p - staffPage) <= 1) as pageNum (pageNum)}
						<button
							type="button"
							onclick={() => void loadStaff(pageNum)}
							class="inline-flex h-7 min-w-7 items-center justify-center rounded-lg px-2 text-xs font-semibold transition-colors {staffPage ===
							pageNum
								? 'bg-[#1456d6] text-white shadow-xs'
								: 'border border-slate-200 bg-white text-slate-600 hover:bg-slate-50'}"
						>
							{pageNum}
						</button>
					{/each}

					<button
						type="button"
						disabled={staffPage >= staffTotalPages}
						onclick={() => void loadStaff(staffPage + 1)}
						class="inline-flex items-center gap-1 rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-xs font-medium text-slate-600 transition-colors hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-45"
					>
						<span>Next</span>
						<ChevronRight class="h-3.5 w-3.5" />
					</button>
				</div>
			</div>
		{/if}
	</section>

	<!-- Row 4: Student Filter & Action Bar -->
	<section class="rounded-2xl border border-slate-200/90 bg-white p-5 shadow-xs">
		<div class="flex flex-col gap-3.5 lg:flex-row lg:items-end lg:justify-between">
			<div class="flex flex-1 flex-wrap items-end gap-3">
				<div class="min-w-[220px] flex-1 sm:max-w-sm">
					<label for="student-search" class="block text-xs font-bold text-slate-800">
						Cari Nama Siswa atau NISN
					</label>
					<div class="relative mt-1.5">
						<Search
							class="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-slate-400"
						/>
						<input
							id="student-search"
							type="search"
							bind:value={studentSearch}
							oninput={handleStudentSearchInput}
							placeholder="Ketik nama siswa atau NISN..."
							class="block w-full rounded-xl border-slate-200 bg-white py-2.5 pr-3.5 pl-10 text-sm text-slate-900 placeholder:text-slate-400 focus:border-[#1456d6] focus:ring-[#1456d6]"
						/>
					</div>
				</div>

				<div class="min-w-[155px]">
					<label for="student-class-filter" class="block text-xs font-bold text-slate-800">
						Filter Kelas
					</label>
					<select
						id="student-class-filter"
						bind:value={studentClassFilter}
						onchange={() => void loadStudents(1)}
						class="mt-1.5 block w-full rounded-xl border-slate-200 bg-white py-2.5 pr-8 pl-3.5 text-sm text-slate-800 focus:border-[#1456d6] focus:ring-[#1456d6]"
					>
						<option value="all">Semua Kelas</option>
						{#each studentClasses as cls (cls)}
							<option value={cls}>{cls}</option>
						{/each}
					</select>
				</div>

				<div class="min-w-[175px]">
					<label for="student-major-filter" class="block text-xs font-bold text-slate-800">
						Filter Jurusan
					</label>
					<select
						id="student-major-filter"
						bind:value={studentMajorFilter}
						onchange={() => void loadStudents(1)}
						class="mt-1.5 block w-full rounded-xl border-slate-200 bg-white py-2.5 pr-8 pl-3.5 text-sm text-slate-800 focus:border-[#1456d6] focus:ring-[#1456d6]"
					>
						<option value="all">Semua Jurusan</option>
						{#each studentMajors as major (major)}
							<option value={major}>{formatMajorOptionLabel(major)}</option>
						{/each}
					</select>
				</div>

				<button
					type="button"
					onclick={resetStudentFilters}
					class="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 text-xs font-semibold text-slate-700 transition-colors hover:bg-slate-50"
				>
					<FilterX class="h-3.5 w-3.5" />
					<span>Reset</span>
				</button>
			</div>

			<button
				type="button"
				onclick={() => {
					editingStudent = null;
					studentModalOpen = true;
				}}
				class="inline-flex shrink-0 items-center justify-center gap-2 rounded-xl bg-[#1456d6] px-4 py-2.5 text-[13px] font-semibold text-white shadow-xs transition-colors hover:bg-[#0f46b3]"
			>
				<UserPlus class="h-4 w-4" />
				<span>Tambah Akun Siswa</span>
			</button>
		</div>
	</section>

	<!-- Row 5: Student Table -->
	<section class="overflow-hidden rounded-2xl border border-slate-200/90 bg-white shadow-xs">
		<div class="border-b border-slate-200/80 px-6 py-4">
			<h2 class="text-[15px] font-bold text-slate-900">Daftar Akun Siswa</h2>
			<p class="mt-0.5 text-xs text-slate-500">
				Menampilkan {students.length} dari {studentTotal} akun siswa
			</p>
		</div>

		{#if studentsError}
			<div class="p-6">
				<div
					role="alert"
					class="flex items-center justify-between gap-3 rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-xs text-rose-800"
				>
					<span>{studentsError}</span>
					<button
						type="button"
						onclick={() => void loadStudents(studentPage)}
						class="font-bold underline"
					>
						Coba lagi
					</button>
				</div>
			</div>
		{:else}
			<div class="overflow-x-auto">
				<table class="min-w-full divide-y divide-slate-200/80 text-left">
					<thead class="bg-slate-50/90">
						<tr>
							<th class="px-6 py-3 text-[11.5px] font-semibold text-slate-600">Nama Siswa</th>
							<th class="px-4 py-3 text-[11.5px] font-semibold text-slate-600">NISN</th>
							<th class="px-4 py-3 text-[11.5px] font-semibold text-slate-600">Kelas</th>
							<th class="px-4 py-3 text-[11.5px] font-semibold text-slate-600">Jurusan</th>
							<th class="px-4 py-3 text-[11.5px] font-semibold text-slate-600">Status</th>
							<th class="px-6 py-3 text-right text-[11.5px] font-semibold text-slate-600">Aksi</th>
						</tr>
					</thead>
					<tbody class="divide-y divide-slate-100 bg-white text-[13px]">
						{#if studentsLoading && students.length === 0}
							<tr>
								<td colspan="6" class="px-6 py-10 text-center text-sm text-slate-500">
									Memuat daftar akun siswa…
								</td>
							</tr>
						{:else if students.length === 0}
							<tr>
								<td colspan="6" class="px-6 py-10 text-center text-sm text-slate-500">
									Tidak ada akun siswa yang sesuai dengan filter pencarian.
								</td>
							</tr>
						{:else}
							{#each students as student (student.studentId)}
								<tr class="transition-colors hover:bg-slate-50/70">
									<td class="px-6 py-4">
										<div class="flex items-center gap-3">
											<div
												class="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-[#1456d6] text-xs font-bold text-white"
											>
												{buildAvatarInitials(student.name)}
											</div>
											<div class="font-bold text-slate-900">{student.name}</div>
										</div>
									</td>

									<td class="px-4 py-4 font-semibold whitespace-nowrap text-slate-800 tabular-nums">
										{student.nisn}
									</td>

									<td class="px-4 py-4 whitespace-nowrap">
										<span
											class="inline-flex items-center rounded-lg bg-slate-100 px-2.5 py-1 text-xs font-semibold text-slate-700"
										>
											{student.className}
										</span>
									</td>

									<td class="px-4 py-4">
										<div class="text-xs font-bold text-[#1456d6]">{student.majorCode}</div>
										{#if student.majorName}
											<div class="mt-0.5 text-[11.5px] text-slate-500">{student.majorName}</div>
										{/if}
									</td>

									<td class="px-4 py-4 whitespace-nowrap">
										{#if student.isActive}
											<span
												class="inline-flex items-center gap-1.5 rounded-full bg-emerald-100 px-3 py-1 text-[11.5px] font-semibold text-emerald-700"
											>
												<span class="h-1.5 w-1.5 rounded-full bg-emerald-600"></span>
												<span>Aktif</span>
											</span>
										{:else}
											<span
												class="inline-flex items-center gap-1.5 rounded-full bg-slate-100 px-3 py-1 text-[11.5px] font-semibold text-slate-600"
											>
												<span class="h-1.5 w-1.5 rounded-full bg-slate-400"></span>
												<span>Nonaktif</span>
											</span>
										{/if}
									</td>

									<td class="px-6 py-4 text-right whitespace-nowrap">
										<div class="inline-flex items-center gap-2">
											<button
												type="button"
												onclick={() => {
													editingStudent = student;
													studentModalOpen = true;
												}}
												class="inline-flex items-center gap-1 rounded-lg border border-blue-200 bg-white px-3 py-1.5 text-xs font-semibold text-[#1456d6] transition-colors hover:bg-blue-50"
											>
												<Pencil class="h-3.5 w-3.5" />
												<span>Edit</span>
											</button>

											<button
												type="button"
												onclick={() =>
													(deleteTarget = {
														kind: 'student',
														id: student.studentId,
														name: student.name,
														subtitle: `NISN ${student.nisn} • ${student.className}`
													})}
												class="inline-flex items-center gap-1 rounded-lg border border-rose-200 bg-white px-3 py-1.5 text-xs font-semibold text-rose-600 transition-colors hover:bg-rose-50"
											>
												<Trash2 class="h-3.5 w-3.5" />
												<span>Hapus</span>
											</button>
										</div>
									</td>
								</tr>
							{/each}
						{/if}
					</tbody>
				</table>
			</div>

			<div
				class="flex flex-wrap items-center justify-between gap-3 border-t border-slate-200/80 bg-slate-50/50 px-6 py-3.5"
			>
				<p class="text-xs text-slate-500">
					Menampilkan {studentRangeStart}–{studentRangeEnd} dari {studentTotal} data
				</p>

				<div class="flex items-center gap-1.5">
					<button
						type="button"
						disabled={studentPage <= 1}
						onclick={() => void loadStudents(studentPage - 1)}
						class="inline-flex items-center gap-1 rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-xs font-medium text-slate-600 transition-colors hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-45"
					>
						<ChevronLeft class="h-3.5 w-3.5" />
						<span>Prev</span>
					</button>

					{#each Array.from({ length: studentTotalPages }, (_, i) => i + 1).filter((p) => p === 1 || p === studentTotalPages || Math.abs(p - studentPage) <= 1) as pageNum (pageNum)}
						<button
							type="button"
							onclick={() => void loadStudents(pageNum)}
							class="inline-flex h-7 min-w-7 items-center justify-center rounded-lg px-2 text-xs font-semibold transition-colors {studentPage ===
							pageNum
								? 'bg-[#1456d6] text-white shadow-xs'
								: 'border border-slate-200 bg-white text-slate-600 hover:bg-slate-50'}"
						>
							{pageNum}
						</button>
					{/each}

					<button
						type="button"
						disabled={studentPage >= studentTotalPages}
						onclick={() => void loadStudents(studentPage + 1)}
						class="inline-flex items-center gap-1 rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-xs font-medium text-slate-600 transition-colors hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-45"
					>
						<span>Next</span>
						<ChevronRight class="h-3.5 w-3.5" />
					</button>
				</div>
			</div>
		{/if}
	</section>
</div>

<StaffAccountModal
	open={staffModalOpen}
	{editingStaff}
	currentUserId={user.id}
	availablePositions={staffPositions}
	onClose={() => (staffModalOpen = false)}
	onCreate={handleCreateStaff}
	onUpdate={handleUpdateStaff}
/>

<StudentAccountModal
	open={studentModalOpen}
	{editingStudent}
	availableClasses={studentClasses}
	availableMajors={studentMajors}
	onClose={() => (studentModalOpen = false)}
	onCreate={handleCreateStudent}
	onUpdate={handleUpdateStudent}
/>

<DeleteAccountModal
	target={deleteTarget}
	onClose={() => (deleteTarget = null)}
	onConfirm={handleConfirmDelete}
/>
