# Struktur Folder & SOP Arsitektur `edufinance-frontend`

Dokumen ini menjadi panduan resmi struktur direktori dan standar pengembangan **EduFinance Frontend** menggunakan **SvelteKit**, **TypeScript**, dan **Tailwind CSS** dengan pendekatan **Feature-Based Architecture (Per Role)** serta **Role-Based Access Control (RBAC)** untuk 3 peran (`kepala_sekolah`, `admin`, `siswa`).

## 1. Prinsip Arsitektur & Pemisahan Layer (Separation of Concerns)

- **Role & Feature Isolation:** Baik `src/routes/(app)/` maupun `src/features/` dipisahkan berdasarkan role (`admin`, `kepala-sekolah`, `siswa`) dan modul bisnisnya masing-masing, sehingga pemetaan halaman ke fitur bersifat 1-banding-1 dan perubahan pada satu role/fitur tidak memengaruhi yang lain.
- **Reusable Components & Domain Types:** Komponen, tipe domain, atau helper yang digunakan oleh $\ge 2$ role/fitur (misalnya `CashFlowChart`, `StatusBadge`, `FormFileUpload`, atau tipe `Budget` & `Transaction`) wajib diletakkan di `src/shared/`.
- **Dilarang Cross-Role / Cross-Feature Import Internal:** Fitur antar role tidak boleh saling mengimpor file internal secara langsung.

| Layer | Folder SvelteKit | Tanggung Jawab |
| :--- | :--- | :--- |
| **App / Route Layer** | `src/routes/` & `src/hooks.server.ts` | Routing per role, layout, proteksi sesi/RBAC (*middleware*), metadata (`<svelte:head>`). |
| **Feature Layer** | `src/features/` | Business logic per role, integrasi API, feature components, hooks/state, validasi (Zod), types, barrel export (`index.ts`). |
| **Shared Layer** | `src/shared/` | Reusable UI & form components, domain types lintas role, HTTP client, global error handler, config `env`, constants, utils. |
| **Public / Static Layer** | `static/` | Aset statis publik (logo sekolah, gambar, ikon, `robots.txt`). |

## 2. Pohon Direktori

```text
edufinance-frontend/
├── .svelte-kit/                         # Auto-generated oleh SvelteKit (gitignore)
├── .vscode/                             # Konfigurasi editor VS Code
├── docs/                                # Dokumentasi proyek (PRD.md, setup.md, struktur-folder.md)
├── static/                              # Public layer (pengganti public/ di Next.js)
│   ├── images/                          # Logo sekolah, ilustrasi
│   └── robots.txt
├── src/
│   ├── app.d.ts                         # Global types (App.Locals untuk user & role)
│   ├── app.html                         # HTML entry template
│   ├── hooks.server.ts                  # Middleware autentikasi & proteksi RBAC per role
│   │
│   ├── styles/
│   │   └── app.css                      # Tailwind CSS v4 (@import 'tailwindcss', @theme)
│   │
│   ├── routes/                          # App Layer — HANYA routing, metadata, & panggil component
│   │   ├── +layout.svelte               # Root layout (import app.css & Toast)
│   │   ├── +page.server.ts              # Redirect otomatis sesuai role / ke /login
│   │   │
│   │   ├── (auth)/                      # Sejajar dengan (app), tanpa Sidebar/Topbar
│   │   │   ├── +layout.svelte
│   │   │   └── login/
│   │   │       └── +page.svelte         # Memanggil <LoginPage /> dari $features/auth
│   │   │
│   │   └── (app)/                       # Terproteksi login + Layout Dashboard
│   │       ├── +layout.server.ts        # Validasi sesi & kirim user/role ke semua halaman
│   │       ├── +layout.svelte           # Shell Sidebar + Topbar dinamis sesuai role
│   │       │
│   │       ├── admin/                   # Route khusus Admin (Bendahara)
│   │       │   ├── dashboard/+page.svelte
│   │       │   ├── payments/
│   │       │   │   ├── +page.svelte
│   │       │   │   └── [billId]/+page.svelte
│   │       │   ├── cash/+page.svelte
│   │       │   ├── budgets/
│   │       │   │   ├── +page.svelte
│   │       │   │   ├── create/+page.svelte
│   │       │   │   └── [id]/+page.svelte
│   │       │   ├── reports/+page.svelte
│   │       │   ├── master/
│   │       │   │   ├── students/+page.svelte
│   │       │   │   ├── categories/+page.svelte
│   │       │   │   ├── bill-types/+page.svelte
│   │       │   │   └── users/+page.svelte
│   │       │   ├── audit-logs/+page.svelte
│   │       │   └── settings/+page.svelte
│   │       │
│   │       ├── kepala-sekolah/          # Route khusus Kepala Sekolah
│   │       │   ├── dashboard/+page.svelte
│   │       │   ├── cash/+page.svelte            # Read-only pantau kas
│   │       │   ├── budgets/
│   │       │   │   ├── +page.svelte
│   │       │   │   └── [id]/+page.svelte        # Detail & aksi Approve/Reject
│   │       │   └── reports/+page.svelte
│   │       │
│   │       └── siswa/                   # Route khusus Siswa
│   │           ├── dashboard/+page.svelte
│   │           └── bills/
│   │               ├── +page.svelte             # Daftar tagihan & riwayat pribadi
│   │               └── [billId]/+page.svelte    # Detail & unduh kuitansi
│   │
│   ├── features/                        # Feature Layer — Terisolasi per role & domain bisnis
│   │   ├── auth/                        # Autentikasi bersama (login berbasis email)
│   │   │   ├── api/                     # login.api.ts, logout.api.ts
│   │   │   ├── components/              # LoginPage.svelte, LoginForm.svelte
│   │   │   ├── hooks/                   # useAuth.svelte.ts
│   │   │   ├── types/                   # auth-response.type.ts
│   │   │   ├── validation/              # login.schema.ts (Zod: email & password)
│   │   │   └── index.ts                 # Barrel export (public API feature)
│   │   │
│   │   ├── admin/                       # Fitur khusus role Admin (Bendahara)
│   │   │   ├── dashboard/
│   │   │   │   ├── api/                 # getAdminDashboard.api.ts
│   │   │   │   ├── components/          # AdminDashboard.svelte, SummaryCards.svelte
│   │   │   │   ├── hooks/               # useAdminDashboard.svelte.ts
│   │   │   │   ├── types/               # admin-dashboard.type.ts
│   │   │   │   └── index.ts
│   │   │   │
│   │   │   ├── payments/                # Kelola tagihan SPP/biaya & catat pembayaran siswa
│   │   │   │   ├── api/                 # getBills.api.ts, createBill.api.ts, createPayment.api.ts, downloadReceipt.api.ts
│   │   │   │   ├── components/          # BillTable.svelte, BillFormModal.svelte, PaymentModal.svelte
│   │   │   │   ├── hooks/               # useBills.svelte.ts, useCreatePayment.svelte.ts
│   │   │   │   ├── services/            # payment.service.ts (kalkulasi sisa cicilan & status lunas)
│   │   │   │   ├── types/               # bill-form.type.ts, payment-payload.type.ts
│   │   │   │   ├── validation/          # bill.schema.ts, payment.schema.ts
│   │   │   │   └── index.ts
│   │   │   │
│   │   │   ├── cash/                    # Kelola pemasukan/pengeluaran kas & bukti transaksi
│   │   │   │   ├── api/                 # getTransactions.api.ts, createTransaction.api.ts
│   │   │   │   ├── components/          # CashTable.svelte, TransactionFormModal.svelte
│   │   │   │   ├── hooks/               # useTransactions.svelte.ts
│   │   │   │   ├── types/               # transaction-payload.type.ts
│   │   │   │   ├── validation/          # transaction.schema.ts
│   │   │   │   └── index.ts
│   │   │   │
│   │   │   ├── budgets/                 # Pengajuan anggaran, rincian alokasi, & catat realisasi
│   │   │   │   ├── api/                 # getBudgets.api.ts, createBudget.api.ts, createExpense.api.ts
│   │   │   │   ├── components/          # BudgetTable.svelte, BudgetProposalForm.svelte, RealizationModal.svelte
│   │   │   │   ├── hooks/               # useBudgets.svelte.ts, useCreateExpense.svelte.ts
│   │   │   │   ├── services/            # budget.service.ts (hitung sisa anggaran & % realisasi)
│   │   │   │   ├── types/               # budget-proposal.type.ts, expense-payload.type.ts
│   │   │   │   ├── validation/          # budget-proposal.schema.ts, expense.schema.ts
│   │   │   │   └── index.ts
│   │   │   │
│   │   │   ├── reports/                 # Filter & cetak 5 jenis laporan PDF
│   │   │   │   ├── api/                 # exportAdminReport.api.ts
│   │   │   │   ├── components/          # AdminReportPage.svelte, ReportFilterBar.svelte
│   │   │   │   ├── types/               # report-filter.type.ts
│   │   │   │   └── index.ts
│   │   │   │
│   │   │   ├── master-data/             # Master siswa, kategori kas, jenis tagihan, & akun user
│   │   │   │   ├── api/                 # students.api.ts, categories.api.ts, billTypes.api.ts, users.api.ts
│   │   │   │   ├── components/          # StudentTable.svelte, StudentModal.svelte, CategoryManager.svelte, UserTable.svelte
│   │   │   │   ├── hooks/               # useStudents.svelte.ts, useCategories.svelte.ts, useUsers.svelte.ts
│   │   │   │   ├── types/               # student.type.ts, category.type.ts, user.type.ts
│   │   │   │   ├── validation/          # student.schema.ts, category.schema.ts, user.schema.ts
│   │   │   │   └── index.ts
│   │   │   │
│   │   │   ├── audit-logs/              # Pantau riwayat aktivitas Admin & Kepala Sekolah
│   │   │   │   ├── api/                 # getAuditLogs.api.ts
│   │   │   │   ├── components/          # AuditLogTable.svelte
│   │   │   │   ├── hooks/               # useAuditLogs.svelte.ts
│   │   │   │   ├── types/               # audit-log.type.ts
│   │   │   │   └── index.ts
│   │   │   │
│   │   │   └── settings/                # Konfigurasi sistem (info sekolah header PDF, aturan cicilan)
│   │   │       ├── api/                 # settings.api.ts
│   │   │       ├── components/          # SystemSettingsForm.svelte
│   │   │       ├── validation/          # settings.schema.ts
│   │   │       └── index.ts
│   │   │
│   │   ├── kepala-sekolah/              # Fitur khusus role Kepala Sekolah
│   │   │   ├── dashboard/
│   │   │   │   ├── api/                 # getKepsekDashboard.api.ts
│   │   │   │   ├── components/          # KepsekDashboard.svelte, BudgetRealizationSummary.svelte
│   │   │   │   ├── hooks/               # useKepsekDashboard.svelte.ts
│   │   │   │   ├── types/               # kepsek-dashboard.type.ts
│   │   │   │   └── index.ts
│   │   │   │
│   │   │   ├── cash/                    # Pantau kas sekolah (read-only)
│   │   │   │   ├── api/                 # getCashMonitor.api.ts
│   │   │   │   ├── components/          # CashMonitorTable.svelte
│   │   │   │   ├── hooks/               # useCashMonitor.svelte.ts
│   │   │   │   └── index.ts
│   │   │   │
│   │   │   ├── budgets/                 # Pemeriksaan & persetujuan (approval) anggaran kegiatan
│   │   │   │   ├── api/                 # getPendingBudgets.api.ts, approveBudget.api.ts
│   │   │   │   ├── components/          # BudgetApprovalTable.svelte, BudgetDetailView.svelte, ApprovalDecisionModal.svelte
│   │   │   │   ├── hooks/               # useBudgetApprovals.svelte.ts
│   │   │   │   ├── validation/          # approval-decision.schema.ts
│   │   │   │   └── index.ts
│   │   │   │
│   │   │   └── reports/                 # Lihat & cetak seluruh laporan keuangan PDF
│   │   │       ├── api/                 # exportKepsekReport.api.ts
│   │   │       ├── components/          # KepsekReportPage.svelte
│   │   │       └── index.ts
│   │   │
│   │   └── siswa/                       # Fitur khusus role Siswa
│   │       ├── dashboard/
│   │       │   ├── api/                 # getSiswaDashboard.api.ts
│   │       │   ├── components/          # SiswaDashboard.svelte, MyBillSummaryCard.svelte
│   │       │   ├── hooks/               # useSiswaDashboard.svelte.ts
│   │       │   ├── types/               # siswa-dashboard.type.ts
│   │       │   └── index.ts
│   │       │
│   │       └── bills/                   # Daftar tagihan, status lunas/cicilan, riwayat & unduh kuitansi pribadi
│   │           ├── api/                 # getMyBills.api.ts, downloadMyReceipt.api.ts
│   │           ├── components/          # MyBillList.svelte, MyPaymentHistory.svelte, ReceiptPreview.svelte
│   │           ├── hooks/               # useMyBills.svelte.ts
│   │           └── index.ts
│   │
│   └── shared/                          # Shared Layer — Dipakai oleh >= 2 role/fitur
│       ├── components/
│       │   ├── ui/                      # Button.svelte, Modal.svelte, DataTable.svelte, StatusBadge.svelte, CashFlowChart.svelte, Skeleton.svelte, EmptyState.svelte, ErrorState.svelte
│       │   ├── form/                    # FormInput.svelte, FormSelect.svelte, FormCurrencyInput.svelte, FormDatePicker.svelte, FormFileUpload.svelte
│       │   └── layout/                  # Sidebar.svelte, Topbar.svelte, PageHeader.svelte
│       ├── config/
│       │   └── env.ts                   # Akses terpusat PUBLIC_API_URL
│       ├── constants/
│       │   ├── routes.ts                # Konstanta path per role
│       │   └── navigation.ts            # Menu sidebar per role
│       ├── hooks/                       # useDebounce.svelte.ts, useToast.svelte.ts
│       ├── lib/
│       │   └── api-client.ts            # Fetch/Axios instance + auth interceptor
│       ├── types/
│       │   ├── api-response.type.ts     # Wrapper response & pagination
│       │   ├── role.type.ts             # 'kepala_sekolah' | 'admin' | 'siswa'
│       │   ├── bill.type.ts             # Domain model tagihan & pembayaran lintas role
│       │   ├── transaction.type.ts      # Domain model transaksi kas lintas role
│       │   └── budget.type.ts           # Domain model anggaran, alokasi, realisasi, approval
│       └── utils/
│           ├── error-handler.ts         # Global handler status 400, 401, 403, 404, 409, 422, 500
│           ├── format-currency.ts       # Format Rp5.000.000
│           ├── format-date.ts           # Format tanggal Indonesia
│           ├── download-file.ts         # Trigger download Blob PDF
│           └── permissions.ts           # Cek hak aksi per role
│
├── .env                                 # Konfigurasi lokal (gitignore)
├── .env.example                         # Template environment variables
├── .gitignore
├── package.json
├── svelte.config.js                     # Konfigurasi path alias ($features, $shared, $styles)
├── tsconfig.json
└── vite.config.ts
```

## 3. Konfigurasi Path Alias (`svelte.config.js`)

Semua import wajib menggunakan path alias berikut:

```js
import adapter from '@sveltejs/adapter-auto';

/** @type {import('@sveltejs/kit').Config} */
const config = {
	kit: {
		adapter: adapter(),
		alias: {
			$features: 'src/features',
			$shared: 'src/shared',
			$styles: 'src/styles'
		}
	}
};

export default config;
```

## 4. Pemetaan Route & Hak Akses (RBAC)

| Route | Feature Terkait | Kepala Sekolah (`kepala_sekolah`) | Admin / Bendahara (`admin`) | Siswa (`siswa`) |
| :--- | :--- | :---: | :---: | :---: |
| `/admin/*` | `$features/admin/*` | — | Akses Penuh | — |
| `/kepala-sekolah/*` | `$features/kepala-sekolah/*` | Akses Penuh | — | — |
| `/siswa/*` | `$features/siswa/*` | — | — | Akses Penuh (Data Pribadi) |
| `/login` | `$features/auth` | Publik (Guest) | Publik (Guest) | Publik (Guest) |

## 5. Aturan Inti SOP Pengembangan

### 5.1 Standar Penamaan
| Jenis | Gaya | Contoh |
| :--- | :--- | :--- |
| **Component** | `PascalCase` | `BudgetApprovalModal.svelte` |
| **Hook / Rune State** | `camelCase` + prefix `use` | `useBudgets.svelte.ts` |
| **API** | `camelCase` + `.api.ts` | `getBudgets.api.ts` |
| **Service** | `camelCase` + `.service.ts` | `budget.service.ts` |
| **Type** | `kebab-case` + `.type.ts` | `auth-response.type.ts` |
| **Validation Schema** | `kebab-case` + `.schema.ts` | `login.schema.ts` |
| **Constant** | `kebab-case` | `dashboard-route.ts` |
| **Folder** | `kebab-case` | `kepala-sekolah`, `master-data`, `audit-logs` |

### 5.2 Aturan Halaman, Import, & Barrel Export
- **Halaman Tipis (`+page.svelte`):** Hanya bertugas untuk routing, metadata (`<svelte:head>`), dan memanggil komponen dari `$features/<role>/<fitur>`. Business logic dan request API tidak boleh ditulis langsung di `+page.svelte`.
- **Barrel Export (`index.ts`):** Setiap folder di `src/features/<role>/<nama-fitur>/` wajib memiliki `index.ts` sebagai *public API*.
- **Dilarang Cross-Feature Import Internal:** Import fitur hanya boleh melalui `index.ts` (contoh: `import { BudgetTable } from '$features/admin/budgets'`, bukan `$features/admin/budgets/components/BudgetTable.svelte`). Jika suatu tipe/komponen dibutuhkan lintas role, pindahkan ke `$shared/`.

### 5.3 State Management & Error Handling
- **Server State:** Gunakan `@tanstack/svelte-query` (atau SvelteKit load function + TanStack Query), jangan `fetch` manual di dalam `$effect` + `$state`.
- **Form State:** Gunakan `zod` (+ komponen form reusable di `$shared/components/form/`).
- **Derived State:** Gunakan `$derived(...)` untuk nilai turunan; jangan membuat `$state` baru.
- **Global Error Handler:** Semua error HTTP (`400`, `401`, `403`, `404`, `409`, `422`, `500`) ditangani terpusat di `$shared/utils/error-handler.ts`.
- **Environment Variables:** Selalu baca dari `$shared/config/env.ts`, jangan langsung memanggil `import.meta.env` di komponen.