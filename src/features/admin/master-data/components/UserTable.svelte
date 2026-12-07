<script lang="ts">
	import {
		GraduationCap,
		Briefcase,
		ShieldCheck,
		Search,
		FilterX,
		IdCard,
		UserPlus,
		Pencil,
		Trash2,
		ChevronLeft,
		ChevronRight
	} from 'lucide-svelte';
	import StaffAccountModal from './StaffAccountModal.svelte';
	import StudentAccountModal from './StudentAccountModal.svelte';
	import {
		getInitials,
		getMajorName,
		MAJOR_OPTIONS,
		STAFF_ACCOUNTS_MOCK,
		STAFF_POSITIONS,
		STUDENT_ACCOUNTS_MOCK,
		STUDENT_GRADES
	} from '../api/users.mock';
	import type {
		MajorCode,
		StaffAccount,
		StaffAccountPayload,
		StaffPosition,
		StudentAccount,
		StudentAccountPayload,
		StudentGrade
	} from '../types/user.type';

	let staffList = $state<StaffAccount[]>(structuredClone(STAFF_ACCOUNTS_MOCK));
	let studentList = $state<StudentAccount[]>(structuredClone(STUDENT_ACCOUNTS_MOCK));

	// Staff filter & pagination
	let staffSearch = $state('');
	let staffPositionFilter = $state<'all' | StaffPosition>('all');
	let staffPage = $state(1);
	const pageSize = 5;

	// Student filter & pagination
	let studentSearch = $state('');
	let studentGradeFilter = $state<'all' | StudentGrade>('all');
	let studentMajorFilter = $state<'all' | MajorCode>('all');
	let studentPage = $state(1);

	// Modals & Toast
	let staffModalOpen = $state(false);
	let editingStaff = $state<StaffAccount | null>(null);
	let studentModalOpen = $state(false);
	let editingStudent = $state<StudentAccount | null>(null);
	let toastMessage = $state<string | null>(null);

	// KPI stats
	let totalActiveCount = $derived(
		staffList.filter((s) => s.status === 'active').length +
			studentList.filter((s) => s.status === 'active').length
	);

	// Filtered Staff
	let filteredStaff = $derived.by(() => {
		const q = staffSearch.trim().toLowerCase();
		return staffList.filter((s) => {
			const matchQ = !q || s.fullName.toLowerCase().includes(q) || s.nip.toLowerCase().includes(q);
			const matchPos = staffPositionFilter === 'all' || s.position === staffPositionFilter;
			return matchQ && matchPos;
		});
	});

	let staffTotalPages = $derived(Math.max(1, Math.ceil(filteredStaff.length / pageSize)));
	let paginatedStaff = $derived.by(() => {
		const safePage = Math.min(staffPage, staffTotalPages);
		const start = (safePage - 1) * pageSize;
		return filteredStaff.slice(start, start + pageSize);
	});
	let staffRangeLabel = $derived.by(() => {
		if (filteredStaff.length === 0) return '0';
		const safePage = Math.min(staffPage, staffTotalPages);
		const start = (safePage - 1) * pageSize + 1;
		const end = Math.min(filteredStaff.length, safePage * pageSize);
		return `${start}–${end}`;
	});

	// Filtered Students
	let filteredStudents = $derived.by(() => {
		const q = studentSearch.trim().toLowerCase();
		return studentList.filter((s) => {
			const matchQ =
				!q || s.fullName.toLowerCase().includes(q) || s.nisn.toLowerCase().includes(q);
			const matchGrade = studentGradeFilter === 'all' || s.grade === studentGradeFilter;
			const matchMajor = studentMajorFilter === 'all' || s.majorCode === studentMajorFilter;
			return matchQ && matchGrade && matchMajor;
		});
	});

	let studentTotalPages = $derived(Math.max(1, Math.ceil(filteredStudents.length / pageSize)));
	let paginatedStudents = $derived.by(() => {
		const safePage = Math.min(studentPage, studentTotalPages);
		const start = (safePage - 1) * pageSize;
		return filteredStudents.slice(start, start + pageSize);
	});
	let studentRangeLabel = $derived.by(() => {
		if (filteredStudents.length === 0) return '0';
		const safePage = Math.min(studentPage, studentTotalPages);
		const start = (safePage - 1) * pageSize + 1;
		const end = Math.min(filteredStudents.length, safePage * pageSize);
		return `${start}–${end}`;
	});

	function showToast(msg: string) {
		toastMessage = msg;
		setTimeout(() => {
			if (toastMessage === msg) toastMessage = null;
		}, 3500);
	}

	function resetStaffFilters() {
		staffSearch = '';
		staffPositionFilter = 'all';
		staffPage = 1;
	}

	function resetStudentFilters() {
		studentSearch = '';
		studentGradeFilter = 'all';
		studentMajorFilter = 'all';
		studentPage = 1;
	}

	function openAddStaff() {
		editingStaff = null;
		staffModalOpen = true;
	}

	function openEditStaff(staff: StaffAccount) {
		editingStaff = staff;
		staffModalOpen = true;
	}

	function handleSaveStaff(payload: StaffAccountPayload, editingId?: number) {
		if (editingId) {
			staffList = staffList.map((s) =>
				s.id === editingId
					? {
							...s,
							fullName: payload.fullName,
							initials: getInitials(payload.fullName),
							position: payload.position,
							nip: payload.nip,
							status: payload.status
						}
					: s
			);
			showToast(`Akun staff "${payload.fullName}" berhasil diperbarui.`);
		} else {
			const nextId = Math.max(0, ...staffList.map((s) => s.id)) + 1;
			staffList = [
				{
					id: nextId,
					fullName: payload.fullName,
					initials: getInitials(payload.fullName),
					position: payload.position,
					nip: payload.nip,
					status: payload.status
				},
				...staffList
			];
			staffPage = 1;
			showToast(`Akun staff "${payload.fullName}" berhasil ditambahkan.`);
		}
	}

	function handleDeleteStaff(staff: StaffAccount) {
		staffList = staffList.filter((s) => s.id !== staff.id);
		showToast(`Akun staff "${staff.fullName}" telah dihapus.`);
	}

	function openAddStudent() {
		editingStudent = null;
		studentModalOpen = true;
	}

	function openEditStudent(student: StudentAccount) {
		editingStudent = student;
		studentModalOpen = true;
	}

	function handleSaveStudent(payload: StudentAccountPayload, editingId?: number) {
		const majorName = getMajorName(payload.majorCode);
		if (editingId) {
			studentList = studentList.map((s) =>
				s.id === editingId
					? {
							...s,
							fullName: payload.fullName,
							initials: getInitials(payload.fullName),
							nisn: payload.nisn,
							grade: payload.grade,
							majorCode: payload.majorCode,
							majorName,
							status: payload.status
						}
					: s
			);
			showToast(`Akun siswa "${payload.fullName}" berhasil diperbarui.`);
		} else {
			const nextId = Math.max(100, ...studentList.map((s) => s.id)) + 1;
			studentList = [
				{
					id: nextId,
					fullName: payload.fullName,
					initials: getInitials(payload.fullName),
					nisn: payload.nisn,
					grade: payload.grade,
					majorCode: payload.majorCode,
					majorName,
					status: payload.status
				},
				...studentList
			];
			studentPage = 1;
			showToast(`Akun siswa "${payload.fullName}" berhasil ditambahkan.`);
		}
	}

	function handleDeleteStudent(student: StudentAccount) {
		studentList = studentList.filter((s) => s.id !== student.id);
		showToast(`Akun siswa "${student.fullName}" telah dihapus.`);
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

	<!-- Row 1: 3 Summary KPI Cards -->
	<section class="grid grid-cols-1 gap-4 md:grid-cols-3">
		<div
			class="flex items-center justify-between gap-4 rounded-2xl border border-slate-200/90 bg-white p-5 shadow-xs"
		>
			<div>
				<p class="text-xs font-medium text-slate-500">Total Akun Siswa</p>
				<p class="mt-1.5 text-2xl font-extrabold tracking-tight text-[#1456d6] tabular-nums">
					{studentList.length} Siswa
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
					{staffList.length} Staff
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
					{totalActiveCount} Aktif
				</p>
				<p class="mt-1 text-xs text-slate-500">Siswa &amp; staff siap login</p>
			</div>
			<div
				class="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-emerald-300/70 text-slate-900"
			>
				<ShieldCheck class="h-5 w-5" />
			</div>
		</div>
	</section>

	<!-- SECTION 1: STAFF -->
	<section class="rounded-2xl border border-slate-200/90 bg-white p-5 shadow-xs">
		<div class="flex flex-col gap-3.5 lg:flex-row lg:items-end lg:justify-between">
			<div class="flex flex-1 flex-wrap items-end gap-3">
				<div class="min-w-[230px] flex-1 sm:max-w-sm">
					<label for="search-staff" class="block text-xs font-bold text-slate-800">
						Cari Nama Staff atau NIP
					</label>
					<div class="relative mt-1.5">
						<Search
							class="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-slate-400"
						/>
						<input
							id="search-staff"
							type="search"
							bind:value={staffSearch}
							oninput={() => (staffPage = 1)}
							placeholder="Ketik nama staff atau NIP..."
							class="block w-full rounded-xl border-slate-200 bg-white py-2 pr-3.5 pl-10 text-sm text-slate-900 placeholder:text-slate-400 focus:border-[#1456d6] focus:ring-[#1456d6]"
						/>
					</div>
				</div>

				<div>
					<label for="filter-staff-position" class="block text-xs font-bold text-slate-800">
						Filter Jabatan
					</label>
					<select
						id="filter-staff-position"
						bind:value={staffPositionFilter}
						onchange={() => (staffPage = 1)}
						class="mt-1.5 block cursor-pointer rounded-xl border-slate-200 bg-white py-2 pr-9 pl-3.5 text-sm text-slate-800 focus:border-[#1456d6] focus:ring-[#1456d6]"
					>
						<option value="all">Semua Jabatan</option>
						{#each STAFF_POSITIONS as pos (pos)}
							<option value={pos}>{pos}</option>
						{/each}
					</select>
				</div>

				<button
					type="button"
					onclick={resetStaffFilters}
					class="inline-flex cursor-pointer items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3.5 py-2 text-xs font-semibold text-slate-600 transition-colors hover:bg-slate-50 hover:text-slate-900"
				>
					<FilterX class="h-3.5 w-3.5" />
					<span>Reset</span>
				</button>
			</div>

			<button
				type="button"
				onclick={openAddStaff}
				class="inline-flex shrink-0 cursor-pointer items-center justify-center gap-2 rounded-xl bg-[#0d52d6] px-4 py-2.5 text-[13px] font-semibold text-white shadow-xs transition-colors hover:bg-[#0a43b3]"
			>
				<IdCard class="h-4 w-4 shrink-0" />
				<span>Tambah Akun Staff</span>
			</button>
		</div>
	</section>

	<!-- Staff Table Card -->
	<section class="overflow-hidden rounded-2xl border border-slate-200/90 bg-white shadow-xs">
		<div class="px-6 py-4">
			<h2 class="text-[15px] font-bold text-slate-900">Daftar Akun Staff</h2>
			<p class="mt-0.5 text-xs text-slate-500">
				Menampilkan {paginatedStaff.length} dari {filteredStaff.length} akun staff
			</p>
		</div>

		<div class="overflow-x-auto border-t border-slate-200/80">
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
					{#if paginatedStaff.length === 0}
						<tr>
							<td colspan="5" class="px-6 py-8 text-center text-sm text-slate-500">
								Tidak ada akun staff yang cocok dengan filter pencarian.
							</td>
						</tr>
					{:else}
						{#each paginatedStaff as staff (staff.id)}
							<tr class="transition-colors hover:bg-slate-50/70">
								<td class="px-6 py-3.5">
									<div class="flex items-center gap-3">
										<div
											class="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-[#38bdf8] text-xs font-bold text-slate-900"
										>
											{staff.initials}
										</div>
										<span class="font-bold text-slate-900">{staff.fullName}</span>
									</div>
								</td>
								<td class="px-4 py-3.5 whitespace-nowrap">
									<span
										class="inline-flex items-center rounded-full bg-blue-50 px-3 py-1 text-[11.5px] font-semibold text-[#1d63eb]"
									>
										{staff.position}
									</span>
								</td>
								<td class="px-4 py-3.5 text-xs font-medium whitespace-nowrap text-slate-600 tabular-nums">
									{staff.nip}
								</td>
								<td class="px-4 py-3.5 whitespace-nowrap">
									{#if staff.status === 'active'}
										<span
											class="inline-flex items-center gap-1.5 rounded-full bg-emerald-100 px-2.5 py-0.5 text-[11px] font-semibold text-emerald-700"
										>
											<span class="h-1.5 w-1.5 rounded-full bg-emerald-600"></span>
											Aktif
										</span>
									{:else}
										<span
											class="inline-flex items-center gap-1.5 rounded-full bg-slate-100 px-2.5 py-0.5 text-[11px] font-semibold text-slate-600"
										>
											<span class="h-1.5 w-1.5 rounded-full bg-slate-400"></span>
											Nonaktif
										</span>
									{/if}
								</td>
								<td class="px-6 py-3.5 text-right whitespace-nowrap">
									<div class="inline-flex items-center gap-2">
										<button
											type="button"
											onclick={() => openEditStaff(staff)}
											class="inline-flex cursor-pointer items-center gap-1 rounded-lg border border-blue-200 bg-white px-2.5 py-1 text-xs font-semibold text-[#1456d6] transition-colors hover:bg-blue-50/70"
										>
											<Pencil class="h-3 w-3" />
											<span>Edit</span>
										</button>
										<button
											type="button"
											onclick={() => handleDeleteStaff(staff)}
											class="inline-flex cursor-pointer items-center gap-1 rounded-lg border border-rose-200 bg-white px-2.5 py-1 text-xs font-semibold text-rose-600 transition-colors hover:bg-rose-50"
										>
											<Trash2 class="h-3 w-3" />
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

		<!-- Staff Pagination -->
		<div
			class="flex flex-wrap items-center justify-between gap-3 border-t border-slate-200/80 bg-slate-50/50 px-6 py-3.5"
		>
			<p class="text-xs text-slate-500">
				Menampilkan {staffRangeLabel} dari {filteredStaff.length} data
			</p>
			<div class="flex items-center gap-1.5">
				<button
					type="button"
					disabled={staffPage <= 1}
					onclick={() => (staffPage = Math.max(1, staffPage - 1))}
					class="inline-flex items-center gap-1 rounded-lg border border-slate-200 bg-white px-2.5 py-1 text-xs font-medium text-slate-600 hover:bg-slate-50 disabled:opacity-45"
				>
					<ChevronLeft class="h-3.5 w-3.5" />
					<span>Prev</span>
				</button>
				{#each Array.from({ length: staffTotalPages }, (_, i) => i + 1) as p (p)}
					<button
						type="button"
						onclick={() => (staffPage = p)}
						class="inline-flex h-7 min-w-7 items-center justify-center rounded-lg px-2 text-xs font-semibold {staffPage ===
						p
							? 'bg-[#0d52d6] text-white'
							: 'border border-slate-200 bg-white text-slate-600 hover:bg-slate-50'}"
					>
						{p}
					</button>
				{/each}
				<button
					type="button"
					disabled={staffPage >= staffTotalPages}
					onclick={() => (staffPage = Math.min(staffTotalPages, staffPage + 1))}
					class="inline-flex items-center gap-1 rounded-lg border border-slate-200 bg-white px-2.5 py-1 text-xs font-medium text-slate-600 hover:bg-slate-50 disabled:opacity-45"
				>
					<span>Next</span>
					<ChevronRight class="h-3.5 w-3.5" />
				</button>
			</div>
		</div>
	</section>

	<!-- SECTION 2: SISWA -->
	<section class="rounded-2xl border border-slate-200/90 bg-white p-5 shadow-xs">
		<div class="flex flex-col gap-3.5 lg:flex-row lg:items-end lg:justify-between">
			<div class="flex flex-1 flex-wrap items-end gap-3">
				<div class="min-w-[230px] flex-1 sm:max-w-sm">
					<label for="search-student-acc" class="block text-xs font-bold text-slate-800">
						Cari Nama Siswa atau NISN
					</label>
					<div class="relative mt-1.5">
						<Search
							class="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-slate-400"
						/>
						<input
							id="search-student-acc"
							type="search"
							bind:value={studentSearch}
							oninput={() => (studentPage = 1)}
							placeholder="Ketik nama siswa atau NISN..."
							class="block w-full rounded-xl border-slate-200 bg-white py-2 pr-3.5 pl-10 text-sm text-slate-900 placeholder:text-slate-400 focus:border-[#1456d6] focus:ring-[#1456d6]"
						/>
					</div>
				</div>

				<div>
					<label for="filter-student-grade" class="block text-xs font-bold text-slate-800">
						Filter Kelas
					</label>
					<select
						id="filter-student-grade"
						bind:value={studentGradeFilter}
						onchange={() => (studentPage = 1)}
						class="mt-1.5 block cursor-pointer rounded-xl border-slate-200 bg-white py-2 pr-9 pl-3.5 text-sm text-slate-800 focus:border-[#1456d6] focus:ring-[#1456d6]"
					>
						<option value="all">Semua Kelas</option>
						{#each STUDENT_GRADES as g (g)}
							<option value={g}>{g}</option>
						{/each}
					</select>
				</div>

				<div>
					<label for="filter-student-major" class="block text-xs font-bold text-slate-800">
						Filter Jurusan
					</label>
					<select
						id="filter-student-major"
						bind:value={studentMajorFilter}
						onchange={() => (studentPage = 1)}
						class="mt-1.5 block cursor-pointer rounded-xl border-slate-200 bg-white py-2 pr-9 pl-3.5 text-sm text-slate-800 focus:border-[#1456d6] focus:ring-[#1456d6]"
					>
						<option value="all">Semua Jurusan</option>
						{#each MAJOR_OPTIONS as major (major.code)}
							<option value={major.code}>{major.code} — {major.name}</option>
						{/each}
					</select>
				</div>

				<button
					type="button"
					onclick={resetStudentFilters}
					class="inline-flex cursor-pointer items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3.5 py-2 text-xs font-semibold text-slate-600 transition-colors hover:bg-slate-50 hover:text-slate-900"
				>
					<FilterX class="h-3.5 w-3.5" />
					<span>Reset</span>
				</button>
			</div>

			<button
				type="button"
				onclick={openAddStudent}
				class="inline-flex shrink-0 cursor-pointer items-center justify-center gap-2 rounded-xl bg-[#0d52d6] px-4 py-2.5 text-[13px] font-semibold text-white shadow-xs transition-colors hover:bg-[#0a43b3]"
			>
				<UserPlus class="h-4 w-4 shrink-0" />
				<span>Tambah Akun Siswa</span>
			</button>
		</div>
	</section>

	<!-- Student Table Card -->
	<section class="overflow-hidden rounded-2xl border border-slate-200/90 bg-white shadow-xs">
		<div class="px-6 py-4">
			<h2 class="text-[15px] font-bold text-slate-900">Daftar Akun Siswa</h2>
			<p class="mt-0.5 text-xs text-slate-500">
				Menampilkan {paginatedStudents.length} dari {filteredStudents.length} akun siswa
			</p>
		</div>

		<div class="overflow-x-auto border-t border-slate-200/80">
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
					{#if paginatedStudents.length === 0}
						<tr>
							<td colspan="6" class="px-6 py-8 text-center text-sm text-slate-500">
								Tidak ada akun siswa yang cocok dengan filter pencarian.
							</td>
						</tr>
					{:else}
						{#each paginatedStudents as student (student.id)}
							<tr class="transition-colors hover:bg-slate-50/70">
								<td class="px-6 py-3.5">
									<div class="flex items-center gap-3">
										<div
											class="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-[#1456d6] text-xs font-bold text-white"
										>
											{student.initials}
										</div>
										<span class="font-bold text-slate-900">{student.fullName}</span>
									</div>
								</td>
								<td class="px-4 py-3.5 text-xs font-medium whitespace-nowrap text-slate-600 tabular-nums">
									{student.nisn}
								</td>
								<td class="px-4 py-3.5 whitespace-nowrap">
									<span
										class="inline-flex items-center rounded-full bg-slate-100 px-3 py-1 text-[11.5px] font-semibold text-slate-700"
									>
										{student.grade}
									</span>
								</td>
								<td class="px-4 py-3.5">
									<div class="text-xs font-bold text-[#1456d6]">{student.majorCode}</div>
									<div class="text-[11.5px] text-slate-500">{student.majorName}</div>
								</td>
								<td class="px-4 py-3.5 whitespace-nowrap">
									{#if student.status === 'active'}
										<span
											class="inline-flex items-center gap-1.5 rounded-full bg-emerald-100 px-2.5 py-0.5 text-[11px] font-semibold text-emerald-700"
										>
											<span class="h-1.5 w-1.5 rounded-full bg-emerald-600"></span>
											Aktif
										</span>
									{:else}
										<span
											class="inline-flex items-center gap-1.5 rounded-full bg-slate-100 px-2.5 py-0.5 text-[11px] font-semibold text-slate-600"
										>
											<span class="h-1.5 w-1.5 rounded-full bg-slate-400"></span>
											Nonaktif
										</span>
									{/if}
								</td>
								<td class="px-6 py-3.5 text-right whitespace-nowrap">
									<div class="inline-flex items-center gap-2">
										<button
											type="button"
											onclick={() => openEditStudent(student)}
											class="inline-flex cursor-pointer items-center gap-1 rounded-lg border border-blue-200 bg-white px-2.5 py-1 text-xs font-semibold text-[#1456d6] transition-colors hover:bg-blue-50/70"
										>
											<Pencil class="h-3 w-3" />
											<span>Edit</span>
										</button>
										<button
											type="button"
											onclick={() => handleDeleteStudent(student)}
											class="inline-flex cursor-pointer items-center gap-1 rounded-lg border border-rose-200 bg-white px-2.5 py-1 text-xs font-semibold text-rose-600 transition-colors hover:bg-rose-50"
										>
											<Trash2 class="h-3 w-3" />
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

		<!-- Student Pagination -->
		<div
			class="flex flex-wrap items-center justify-between gap-3 border-t border-slate-200/80 bg-slate-50/50 px-6 py-3.5"
		>
			<p class="text-xs text-slate-500">
				Menampilkan {studentRangeLabel} dari {filteredStudents.length} data
			</p>
			<div class="flex items-center gap-1.5">
				<button
					type="button"
					disabled={studentPage <= 1}
					onclick={() => (studentPage = Math.max(1, studentPage - 1))}
					class="inline-flex items-center gap-1 rounded-lg border border-slate-200 bg-white px-2.5 py-1 text-xs font-medium text-slate-600 hover:bg-slate-50 disabled:opacity-45"
				>
					<ChevronLeft class="h-3.5 w-3.5" />
					<span>Prev</span>
				</button>
				{#each Array.from({ length: studentTotalPages }, (_, i) => i + 1) as p (p)}
					<button
						type="button"
						onclick={() => (studentPage = p)}
						class="inline-flex h-7 min-w-7 items-center justify-center rounded-lg px-2 text-xs font-semibold {studentPage ===
						p
							? 'bg-[#0d52d6] text-white'
							: 'border border-slate-200 bg-white text-slate-600 hover:bg-slate-50'}"
					>
						{p}
					</button>
				{/each}
				<button
					type="button"
					disabled={studentPage >= studentTotalPages}
					onclick={() => (studentPage = Math.min(studentTotalPages, studentPage + 1))}
					class="inline-flex items-center gap-1 rounded-lg border border-slate-200 bg-white px-2.5 py-1 text-xs font-medium text-slate-600 hover:bg-slate-50 disabled:opacity-45"
				>
					<span>Next</span>
					<ChevronRight class="h-3.5 w-3.5" />
				</button>
			</div>
		</div>
	</section>
</div>

<StaffAccountModal
	open={staffModalOpen}
	{editingStaff}
	onClose={() => (staffModalOpen = false)}
	onSave={handleSaveStaff}
/>

<StudentAccountModal
	open={studentModalOpen}
	{editingStudent}
	onClose={() => (studentModalOpen = false)}
	onSave={handleSaveStudent}
/>
