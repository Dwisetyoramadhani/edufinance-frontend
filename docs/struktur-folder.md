# Struktur Folder & SOP Arsitektur `edufinance-frontend`

Dokumen ini menjadi panduan resmi struktur direktori dan standar pengembangan **EduFinance Frontend** menggunakan **SvelteKit**, **TypeScript**, dan **Tailwind CSS** dengan pendekatan **Feature-Based Architecture** serta **Role-Based Access Control (RBAC)** untuk 3 peran (`kepala_sekolah`, `admin`, `siswa`).

## 1. Prinsip Arsitektur & Pemisahan Layer (Separation of Concerns)

* **Feature Isolation:** Setiap domain bisnis memiliki folder sendiri di `src/features/` sehingga perubahan pada satu fitur tidak memengaruhi fitur lain.
* **Reusable Components:** Komponen, helper, atau tipe yang digunakan oleh $\ge 2$ fitur wajib dipindahkan ke `src/shared/`.
* **Reuse Antar Role:** Routing dipisah per role di `src/routes/(app)/`, tetapi seluruh route berbagi logic, API, dan komponen dari `src/features/` yang sama tanpa duplikasi kode.

| Layer | Folder SvelteKit | Tanggung Jawab |
| :--- | :--- | :--- |
| **App / Route Layer** | `src/routes/` & `src/hooks.server.ts` | Routing per role, layout, proteksi sesi/RBAC (*middleware*), metadata (`<svelte:head>`). |
| **Feature Layer** | `src/features/` | Business logic, integrasi API, feature components, hooks/state, validasi (Zod), types, barrel export (`index.ts`). |
| **Shared Layer** | `src/shared/` | Reusable UI & form components, HTTP client, global error handler, config `env`, constants, types, utils. |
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
│   │       │   │   └── users/+page.svelte
│   │       │   └── audit-logs/+page.svelte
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
│   ├── features/                        # Feature Layer — Terisolasi per domain bisnis
│   │   ├── auth/
│   │   │   ├── api/                     # login.api.ts, logout.api.ts
│   │   │   ├── components/              # LoginPage.svelte, LoginForm.svelte
│   │   │   ├── hooks/                   # useAuth.svelte.ts
│   │   │   ├── types/                   # auth-response.type.ts
│   │   │   ├── validation/              # login.schema.ts (Zod)
│   │   │   └── index.ts                 # Barrel export (public API feature)
│   │   │
│   │   ├── dashboard/
│   │   │   ├── api/                     # getDashboardSummary.api.ts
│   │   │   ├── components/              # AdminDashboard.svelte, KepsekDashboard.svelte, SiswaDashboard.svelte, CashFlowChart.svelte
│   │   │   ├── hooks/                   # useDashboard.svelte.ts
│   │   │   ├── types/                   # dashboard.type.ts
│   │   │   └── index.ts
│   │   │
│   │   ├── payments/                    # Dipakai bersama oleh /admin/payments & /siswa/bills
│   │   │   ├── api/                     # getBills.api.ts, createPayment.api.ts, downloadReceipt.api.ts
│   │   │   ├── components/              # BillTable.svelte, PaymentModal.svelte, StudentBillList.svelte
│   │   │   ├── hooks/                   # useBills.svelte.ts, useCreatePayment.svelte.ts
│   │   │   ├── services/                # payment.service.ts (kalkulasi sisa cicilan/status)
│   │   │   ├── types/                   # bill.type.ts, payment.type.ts
│   │   │   ├── validation/              # payment.schema.ts
│   │   │   └── index.ts
│   │   │
│   │   ├── cash/                        # Dipakai bersama oleh /admin/cash & /kepala-sekolah/cash
│   │   │   ├── api/                     # getTransactions.api.ts, createTransaction.api.ts
│   │   │   ├── components/              # CashTable.svelte, TransactionFormModal.svelte
│   │   │   ├── hooks/                   # useTransactions.svelte.ts
│   │   │   ├── types/                   # transaction.type.ts
│   │   │   ├── validation/              # transaction.schema.ts
│   │   │   └── index.ts
│   │   │
│   │   ├── budgets/                     # Dipakai bersama oleh /admin/budgets & /kepala-sekolah/budgets
│   │   │   ├── api/                     # getBudgets.api.ts, createBudget.api.ts, approveBudget.api.ts, createExpense.api.ts
│   │   │   ├── components/              # BudgetTable.svelte, BudgetProposalForm.svelte, ApprovalModal.svelte, RealizationModal.svelte
│   │   │   ├── hooks/                   # useBudgets.svelte.ts, useBudgetApproval.svelte.ts
│   │   │   ├── services/                # budget.service.ts (hitung sisa & % realisasi)
│   │   │   ├── types/                   # budget.type.ts, expense.type.ts, approval.type.ts
│   │   │   ├── validation/              # budget-proposal.schema.ts, expense.schema.ts
│   │   │   └── index.ts
│   │   │
│   │   ├── reports/                     # Dipakai bersama oleh /admin/reports & /kepala-sekolah/reports
│   │   │   ├── api/                     # exportReportPdf.api.ts
│   │   │   ├── components/              # ReportFilterBar.svelte, ReportCardList.svelte
│   │   │   ├── types/                   # report-filter.type.ts
│   │   │   └── index.ts
│   │   │
│   │   ├── master-data/                 # Khusus /admin/master/* (students, categories, users)
│   │   │   ├── api/                     # students.api.ts, categories.api.ts, users.api.ts
│   │   │   ├── components/              # StudentTable.svelte, StudentModal.svelte, CategoryManager.svelte, UserTable.svelte
│   │   │   ├── hooks/                   # useStudents.svelte.ts, useCategories.svelte.ts
│   │   │   ├── types/                   # student.type.ts, category.type.ts, user.type.ts
│   │   │   ├── validation/              # student.schema.ts, category.schema.ts
│   │   │   └── index.ts
│   │   │
│   │   └── audit-logs/                  # Khusus /admin/audit-logs
│   │       ├── api/                     # getAuditLogs.api.ts
│   │       ├── components/              # AuditLogTable.svelte
│   │       ├── types/                   # audit-log.type.ts
│   │       └── index.ts
│   │
│   └── shared/                          # Shared Layer — Dipakai oleh >= 2 fitur
│       ├── components/
│       │   ├── ui/                      # Button.svelte, Modal.svelte, DataTable.svelte, Badge.svelte, Skeleton.svelte, EmptyState.svelte, ErrorState.svelte
│       │   ├── form/                    # FormInput.svelte, FormSelect.svelte, FormCurrencyInput.svelte, FormDatePicker.svelte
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
│       │   └── role.type.ts             # 'kepala_sekolah' | 'admin' | 'siswa'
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

| Route | Kepala Sekolah (`kepala_sekolah`) | Admin / Bendahara (`admin`) | Siswa (`siswa`) |
| :--- | :---: | :---: | :---: |
| `/admin/*` | — | Akses Penuh | — |
| `/kepala-sekolah/*` | Akses Penuh | — | — |
| `/siswa/*` | — | — | Akses Penuh (Data Pribadi) |
| `/login` | Publik (Guest) | Publik (Guest) | Publik (Guest) |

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
| **Folder** | `kebab-case` | `master-data`, `audit-logs` |

### 5.2 Aturan Halaman, Import, & Barrel Export
* **Halaman Tipis (`+page.svelte`):** Hanya bertugas untuk routing, metadata (`<svelte:head>`), dan memanggil komponen dari `$features/*`. Business logic dan request API tidak boleh ditulis langsung di `+page.svelte`.
* **Barrel Export (`index.ts`):** Setiap folder di `src/features/<nama-fitur>/` wajib memiliki `index.ts` sebagai *public API*.
* **Dilarang Cross-Feature Import Internal:** Import antar fitur hanya boleh melalui `index.ts` (contoh: `import { useCategories } from '$features/master-data'`, bukan `$features/master-data/hooks/useCategories.svelte'`).

### 5.3 State Management & Error Handling
* **Server State:** Gunakan `@tanstack/svelte-query` (atau SvelteKit load function + TanStack Query), jangan `fetch` manual di dalam `$effect` + `$state`.
* **Form State:** Gunakan `zod` (+ komponen form reusable di `$shared/components/form/`).
* **Derived State:** Gunakan `$derived(...)` untuk nilai turunan; jangan membuat `$state` baru.
* **Global Error Handler:** Semua error HTTP (`400`, `401`, `403`, `404`, `409`, `422`, `500`) ditangani terpusat di `$shared/utils/error-handler.ts`.
* **Environment Variables:** Selalu baca dari `$shared/config/env.ts`, jangan langsung memanggil `import.meta.env` di komponen.