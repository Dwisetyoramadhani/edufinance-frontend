# Struktur Folder `edufinance-frontend`

Dokumen ini menjadi panduan arsitektur folder untuk proyek **EduFinance Frontend** menggunakan **SvelteKit**, **TypeScript**, dan **Tailwind CSS** dengan pendekatan **feature-based** dan **Role-Based Access Control (RBAC)** untuk 3 peran (`kepala_sekolah`, `admin`, `siswa`).

## 1. Pohon Direktori

```text
edufinance-frontend/
├── .vscode/                            # Konfigurasi editor VS Code
├── docs/                               # Dokumentasi proyek (setup.md, PRD.md, struktur-folder.md)
├── src/
│   ├── app.d.ts                        # Global TypeScript types (App.Locals untuk user & role)
│   ├── app.html                        # HTML shell utama SvelteKit
│   ├── hooks.server.ts                 # Middleware autentikasi & proteksi RBAC per route
│   │
│   ├── lib/
│   │   ├── assets/                     # Aset yang di-bundle Vite (favicon.svg, logo sekolah)
│   │   │   └── favicon.svg
│   │   ├── index.ts                    # Barrel export bawaan SvelteKit ($lib)
│   │   │
│   │   ├── api/                        # Core HTTP client ke backend Rust
│   │   │   ├── client.ts               # Fetch wrapper (base URL, auth header, error handling)
│   │   │   └── endpoints.ts            # Daftar konstanta endpoint API
│   │   │
│   │   ├── components/                 # Komponen reusable lintas modul
│   │   │   ├── layout/                 # Sidebar.svelte, Topbar.svelte, PageHeader.svelte
│   │   │   └── ui/                     # Button.svelte, Input.svelte, Select.svelte, Modal.svelte,
│   │   │                               # DataTable.svelte, Badge.svelte, Skeleton.svelte, Toast.svelte
│   │   │
│   │   ├── features/                   # Logika, tipe data, API, & komponen per modul bisnis
│   │   │   ├── auth/                   # LoginForm.svelte, auth.api.ts, auth.types.ts
│   │   │   ├── dashboard/              # SummaryCards.svelte, CashFlowChart.svelte, dashboard.api.ts
│   │   │   ├── master-data/            # Manajemen users, students, & categories
│   │   │   │   ├── students/           # StudentTable.svelte, StudentFormModal.svelte, student.api.ts
│   │   │   │   ├── categories/         # CategoryList.svelte, category.api.ts
│   │   │   │   └── users/              # UserTable.svelte, user.api.ts
│   │   │   ├── payments/               # Modul Pembayaran Siswa (bills, payments, kuitansi)
│   │   │   │   ├── BillTable.svelte
│   │   │   │   ├── PaymentModal.svelte
│   │   │   │   ├── ReceiptPreview.svelte
│   │   │   │   ├── payment.api.ts
│   │   │   │   └── payment.types.ts
│   │   │   ├── cash/                   # Modul Kas Sekolah (pemasukan/pengeluaran & bukti)
│   │   │   │   ├── TransactionTable.svelte
│   │   │   │   ├── TransactionFormModal.svelte
│   │   │   │   ├── cash.api.ts
│   │   │   │   └── cash.types.ts
│   │   │   ├── budgets/                # Modul Manajemen Anggaran (pengajuan, approval, realisasi)
│   │   │   │   ├── BudgetTable.svelte
│   │   │   │   ├── BudgetProposalForm.svelte
│   │   │   │   ├── BudgetApprovalModal.svelte
│   │   │   │   ├── ExpenseRealizationModal.svelte
│   │   │   │   ├── budget.api.ts
│   │   │   │   └── budget.types.ts
│   │   │   ├── reports/                # Modul Laporan & trigger unduh PDF dari backend Rust
│   │   │   │   ├── ReportFilterBar.svelte
│   │   │   │   └── report.api.ts
│   │   │   └── audit-logs/             # AuditLogTable.svelte, audit.api.ts
│   │   │
│   │   ├── state/                      # Global state menggunakan Svelte 5 runes (.svelte.ts)
│   │   │   ├── auth.svelte.ts          # State user aktif & role
│   │   │   └── toast.svelte.ts         # Notifikasi error/sukses (validasi, saldo kurang, dll.)
│   │   │
│   │   ├── types/                      # Tipe global lintas fitur
│   │   │   ├── api.types.ts            # Response wrapper, PaginationMeta, ErrorResponse
│   │   │   └── role.types.ts           # Type 'kepala_sekolah' | 'admin' | 'siswa'
│   │   │
│   │   └── utils/                      # Fungsi helper murni
│   │       ├── format-currency.ts      # Format mata uang (Rp5.000.000)
│   │       ├── format-date.ts          # Format tanggal Indonesia
│   │       ├── permissions.ts          # Helper cek izin aksi per role
│   │       └── download-file.ts        # Handler blob untuk unduh PDF laporan & kuitansi
│   │
│   └── routes/                         # File-based routing SvelteKit
│       ├── layout.css                  # Tailwind v4 (@import 'tailwindcss', @theme)
│       ├── +layout.svelte              # Root layout (import layout.css & Toast container)
│       ├── +page.server.ts             # Redirect otomatis ke /dashboard atau /login
│       │
│       ├── (auth)/                     # Route group tanpa sidebar/navbar
│       │   ├── +layout.svelte
│       │   └── login/
│       │       └── +page.svelte
│       │
│       └── (app)/                      # Route group utama (terproteksi auth + layout dashboard)
│           ├── +layout.server.ts       # Validasi sesi & kirim data user/role ke semua halaman
│           ├── +layout.svelte          # Wrapper Sidebar + Topbar dinamis sesuai role
│           ├── dashboard/
│           │   └── +page.svelte        # Menampilkan ringkasan sesuai role
│           ├── my-bills/               # Khusus role Siswa (tagihan & kuitansi pribadi)
│           │   └── +page.svelte
│           ├── payments/               # Manajemen tagihan & pembayaran seluruh siswa (Admin)
│           │   ├── +page.svelte
│           │   └── [billId]/+page.svelte
│           ├── cash/                   # Kas sekolah: pemasukan, pengeluaran, filter kategori
│           │   └── +page.svelte
│           ├── budgets/                # Daftar pengajuan anggaran
│           │   ├── +page.svelte
│           │   ├── create/+page.svelte # Input pengajuan & rincian item (Admin)
│           │   └── [id]/+page.svelte   # Detail alokasi, approval (Kepsek), & realisasi (Admin)
│           ├── reports/                # Halaman filter & cetak 5 jenis laporan PDF
│           │   └── +page.svelte
│           ├── master/                 # Khusus Admin (Bendahara)
│           │   ├── students/+page.svelte
│           │   ├── categories/+page.svelte
│           │   └── users/+page.svelte
│           └── audit-logs/             # Riwayat aktivitas sistem (Admin)
│               └── +page.svelte
│
├── static/                             # Aset statis yang disajikan langsung di root URL
│   └── robots.txt
├── .env                                # Konfigurasi lokal (PUBLIC_API_URL) — masuk .gitignore
├── .env.example                        # Template environment variables untuk repository
├── .gitignore
├── package.json
├── svelte.config.js
├── tsconfig.json
└── vite.config.ts
```

*(Folder `.svelte-kit/` dan `node_modules/` merupakan folder hasil generate otomatis dan tidak perlu dikelola manual.)*

## 2. Pemetaan Route & Hak Akses (RBAC)

| Route | Kepala Sekolah (`kepala_sekolah`) | Admin / Bendahara (`admin`) | Siswa (`siswa`) |
| ----- | ----- | ----- | ----- |
| `/dashboard` | Ringkasan & Grafik | Ringkasan & Grafik | Ringkasan Tagihan Pribadi |
| `/my-bills` | — | — | Lihat Tagihan & Unduh Kuitansi |
| `/payments` | — | Kelola Tagihan & Bayar | — |
| `/cash` | Read-only (Pantau) | Kelola Pemasukan/Pengeluaran | — |
| `/budgets` & `/budgets/[id]` | Pantau & Approve/Reject | Ajukan & Catat Realisasi | — |
| `/reports` | Lihat & Cetak PDF | Lihat & Cetak PDF | — |
| `/master/*` & `/audit-logs` | — | Akses Penuh | — |

## 3. Konvensi Penamaan & Prinsip Arsitektur

* **Isolasi Fitur (`src/lib/features/`):** Setiap modul bisnis (Pembayaran, Kas, Anggaran, Laporan, Master Data) memiliki folder tersendiri untuk komponen, tipe TypeScript, dan pemanggilan API.
* **Proteksi Berlapis:** `hooks.server.ts` memvalidasi akses route di sisi server sebelum halaman dirender, sedangkan `src/lib/utils/permissions.ts` mengontrol visibilitas tombol aksi di UI sesuai role.
* **Penamaan File & Folder:**
  * Folder menggunakan `kebab-case` (contoh: `master-data`, `audit-logs`).
  * Komponen Svelte menggunakan `PascalCase` (contoh: `BudgetApprovalModal.svelte`).
  * File logika/utilitas menggunakan `kebab-case` dengan sufiks peran (`.api.ts`, `.types.ts`, `.svelte.ts`).