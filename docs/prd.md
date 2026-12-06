# Product Requirements Document (PRD)
## EduFinance — Integrated School Financial Management System

| Informasi Dokumen | Detail |
| :--- | :--- |
| **Nama Produk** | EduFinance (Sistem Informasi Manajemen Keuangan Terintegrasi Sekolah) |
| **Versi** | 1.0 (MVP) |
| **Status** | Draft / Siap Dikembangkan |
| **Tech Stack** | SvelteKit + TypeScript + Tailwind CSS (Frontend), Rust REST API (Backend), MySQL (Database) |

---

## 1. Ringkasan Eksekutif & Latar Belakang

### 1.1 Gambaran Umum
**EduFinance** adalah aplikasi web manajemen keuangan sekolah terintegrasi berbasis database relasional. Sistem ini memusatkan pengelolaan pembayaran siswa (SPP/biaya lain), kas sekolah (pemasukan dan pengeluaran), pengajuan hingga realisasi anggaran kegiatan, serta pelaporan cetak PDF dalam satu platform yang transparan dan terdokumentasi.

### 1.2 Permasalahan yang Diselesaikan
Pencatatan keuangan sekolah yang masih tersebar di buku kas manual, spreadsheet, atau dokumen terpisah menimbulkan risiko:
- Data tidak terpusat dan saldo sulit dipantau secara *real-time*.
- Tingginya risiko kesalahan pencatatan nominal.
- Tunggakan pembayaran siswa sulit dilacak secara akurat.
- Dokumentasi pengajuan dan realisasi anggaran kegiatan tidak terstruktur.
- Proses penyusunan laporan berkala lambat dan riwayat perubahan data (*audit trail*) tidak jelas.

### 1.3 Tujuan Produk
1. Memusatkan seluruh data keuangan sekolah dalam satu database relasional (MySQL).
2. Mempermudah pencatatan pemasukan, pengeluaran kas, serta tagihan dan pembayaran siswa.
3. Menyediakan alur pengajuan, persetujuan (*approval*), dan pemantauan realisasi anggaran kegiatan.
4. Menyajikan ringkasan saldo, tunggakan, dan persentase realisasi anggaran secara akurat.
5. Menghasilkan laporan keuangan berkala dalam format PDF serta menjaga keterlacakan transaksi melalui *audit log*.

---

## 2. Target Pengguna & Matriks Hak Akses (RBAC)

Sistem menerapkan **Role-Based Access Control (RBAC)** dengan penyederhanaan **3 peran utama**:

| Role (`users.role`) | Deskripsi | Hak Akses Utama |
| :--- | :--- | :--- |
| **Kepala Sekolah** (`kepala_sekolah`) | Pemantau strategis & pemberi persetujuan | Melihat dashboard menyeluruh, melihat & mencetak seluruh laporan keuangan, memantau realisasi anggaran, serta menyetujui/menolak (*approval*) pengajuan anggaran kegiatan. |
| **Admin / Bendahara** (`admin`) | Pengelola operasional & sistem | Mengelola akun pengguna, konfigurasi sistem, dan master data (siswa, kategori, jenis tagihan); mengelola tagihan & pembayaran siswa, kas sekolah, pengajuan & pencatatan realisasi anggaran, mencetak laporan, serta memantau audit log. |
| **Siswa** (`siswa`) | Pengguna akhir (pembayar) | Melihat daftar tagihan pribadi, status pembayaran (lunas/cicilan), riwayat pembayaran, serta mengunduh bukti/kuitansi pembayaran miliknya sendiri. |

### Prinsip Keamanan Akses
- **Isolasi Data Siswa:** Siswa hanya dapat mengakses data tagihan dan pembayaran miliknya sendiri (`student_id` yang terikat pada `user_id` login).
- **Pemisahan Wewenang Anggaran:** Perubahan status persetujuan anggaran (*approved/rejected*) hanya dapat dilakukan oleh `kepala_sekolah`.
- **Audit Trail:** Seluruh aksi kritikal yang dilakukan oleh `admin` dan `kepala_sekolah` dicatat secara otomatis pada *audit log*.

---

## 3. Kebutuhan Fungsional (Functional Requirements)

### 3.1 Modul Autentikasi & Manajemen Pengguna
- **FR-AUTH-01:** Pengguna dapat login menggunakan `username` dan `password` (disimpan dalam bentuk *hash* di database).
- **FR-AUTH-02:** Sistem mengarahkan pengguna ke halaman dashboard sesuai `role` masing-masing setelah autentikasi berhasil.
- **FR-AUTH-03:** Admin dapat membuat, mengubah, dan menonaktifkan akun pengguna serta menghubungkan akun `siswa` ke data induk `students`.

### 3.2 Modul Dashboard
- **FR-DASH-01 (Admin & Kepala Sekolah):** Menampilkan ringkasan total pemasukan, total pengeluaran, saldo kas terkini, total tunggakan siswa, ringkasan status anggaran, serta grafik arus kas.
- **FR-DASH-02 (Siswa):** Menampilkan ringkasan tagihan aktif, total yang sudah dibayar, dan status pembayaran terbaru miliknya.

### 3.3 Modul Pembayaran Siswa
- **FR-PAY-01:** Admin dapat mengelola master data siswa (`nis`, `name`, `class`) dan membuat tagihan biaya/SPP (`bills`) per siswa atau massal.
- **FR-PAY-02:** Admin dapat mencatat pembayaran (`payments`) untuk suatu tagihan dengan dukungan status **Lunas** atau **Cicilan** (sesuai aturan sekolah).
- **FR-PAY-03:** Sistem otomatis memperbarui status tagihan dan menampilkan riwayat pembayaran.
- **FR-PAY-04:** Admin dan Siswa dapat melihat serta mengunduh bukti/kuitansi pembayaran dalam format PDF.

### 3.4 Modul Kas Sekolah
- **FR-CASH-01:** Admin dapat mengelola master kategori transaksi (`categories`).
- **FR-CASH-02:** Admin dapat mencatat transaksi pemasukan dan pengeluaran kas sekolah (`transactions`) beserta nominal, kategori, tanggal, dan unggahan bukti transaksi.
- **FR-CASH-03:** Sistem menghitung dan memperbarui saldo kas sekolah secara otomatis setiap transaksi disahkan.

### 3.5 Modul Manajemen Anggaran Kegiatan
- **FR-BUD-01 (Pengajuan):** Admin menginput pengajuan anggaran kegiatan (`budgets`: `unit_name`, `activity_name`, `proposed_amount`) beserta rincian item alokasi (`budget_details`: `description`, `allocated_amount`).
- **FR-BUD-02 (Persetujuan):** Kepala Sekolah memeriksa pengajuan anggaran dan memberikan keputusan (`approvals`: disetujui/ditolak) beserta catatan waktu (`approved_at`).
- **FR-BUD-03 (Realisasi):** Setelah anggaran berstatus **Disetujui**, Admin dapat mencatat realisasi pengeluaran per item (`expenses`) beserta bukti transaksi.
- **FR-BUD-04 (Perhitungan Otomatis):** Sistem otomatis menghitung total realisasi, sisa anggaran, dan persentase realisasi (contoh: Anggaran Rp5.000.000, Realisasi Rp4.500.000 $\rightarrow$ Sisa Rp500.000, Realisasi 90%).

### 3.6 Modul Pencarian, Filter, & Laporan Cetak (PDF)
- **FR-SRCH-01:** Pencarian siswa berdasarkan `NIS`, `nama`, atau `kelas`.
- **FR-FILT-01:** Filter transaksi kas berdasarkan rentang tanggal, kategori, dan jenis (pemasukan/pengeluaran).
- **FR-FILT-02:** Filter tagihan siswa berdasarkan periode dan status pembayaran.
- **FR-FILT-03:** Filter anggaran berdasarkan nama kegiatan, unit pengusul, status persetujuan, dan periode.
- **FR-REP-01:** Admin dan Kepala Sekolah dapat mengekspor/mencetak laporan dalam format **PDF** dari server:
  1. Laporan Kas Sekolah
  2. Laporan Pembayaran Siswa
  3. Daftar Tunggakan Siswa
  4. Laporan Pemasukan & Pengeluaran
  5. Laporan Realisasi & Pertanggungjawaban Anggaran

---

## 4. Alur Kerja Utama (Core Workflows)

### 4.1 Alur Umum Sistem
```text
Login -> Validasi Autentikasi & Role -> Dashboard sesuai Role -> Pilih Modul -> Input/Proses Data -> Validasi Server-Side -> Update Database (Atomik) -> Dashboard & Laporan Terbarui
```

### 4.2 Alur Anggaran Kegiatan (OSIS / Sekolah)
```text
Admin input pengajuan & rincian item -> Kepala Sekolah review & beri keputusan -> Status "Disetujui" -> Admin catat realisasi pengeluaran + bukti -> Sistem hitung sisa & % realisasi -> Cetak Laporan Pertanggungjawaban (PDF)
```

---

## 5. Kebutuhan Non-Fungsional, Validasi & Exception Handling

### 5.1 Integritas & Keamanan Data
- **Transaksi Atomik:** Setiap operasi keuangan yang melibatkan banyak tabel wajib dibungkus dalam *database transaction*. Jika satu langkah gagal, seluruh perubahan di-*rollback*.
- **Immutability:** Transaksi keuangan yang telah disahkan tidak boleh dihapus permanen tanpa jejak (*hard delete*). Koreksi dilakukan melalui pembatalan (*void*) atau entri penyesuaian yang tercatat di *audit log*.
- **Keamanan Kredensial:** Password wajib di-hash (misalnya Argon2/bcrypt) dan autentikasi menggunakan JWT atau *session* aman.

### 5.2 Matriks Validasi & Penanganan Error

| Kondisi / Error | Penanganan Sistem |
| :--- | :--- |
| **Login gagal** | Tampilkan pesan umum (tanpa membocorkan username/password yang salah) dan terapkan *rate limiting* percobaan berulang. |
| **Input kosong / format salah** | Validasi di sisi frontend & server-side; tampilkan pesan error spesifik pada field terkait. |
| **Nominal tidak valid** | Tolak nilai negatif, nol (jika tidak diizinkan), atau format non-numerik. |
| **Pembayaran melebihi tagihan** | Blokir transaksi atau proses sesuai aturan cicilan sekolah yang berlaku. |
| **Saldo kas tidak cukup** | Tolak pencatatan pengeluaran kas dan tampilkan informasi saldo tersedia saat ini. |
| **Anggaran belum disetujui** | Blokir pencatatan realisasi pengeluaran (`expenses`) untuk anggaran yang belum berstatus *approved*. |
| **Transaksi duplikat** | Gunakan nomor/kode transaksi unik dan pemeriksaan duplikasi otomatis di backend. |
| **Kegagalan Database** | Lakukan *rollback* transaksi, catat detail ke log error server, dan tampilkan pesan error yang aman ke pengguna. |
| **Role tidak berwenang** | Tolak akses halaman/endpoint (HTTP `403 Forbidden`) dan catat percobaan pada *audit log*. |

---

## 6. Arsitektur Teknis & Rancangan Database

### 6.1 Stack Teknologi
- **Frontend:** Svelte / SvelteKit, TypeScript, Tailwind CSS (`@tailwindcss/forms`), Lucide Icons.
- **Backend:** Rust (Axum atau Actix-web REST API, SQLx atau SeaORM).
- **Database:** MySQL.
- **Web Server / Reverse Proxy:** Nginx atau Apache.
- **PDF Generator:** Server-side PDF generator (misal `printpdf` atau headless browser).

### 6.2 Ringkasan Entitas Database (MySQL)
1. `users` (`user_id`, `username`, `password_hash`, `role`) — Akun login 3 role.
2. `students` (`student_id`, `user_id`, `nis`, `name`, `class`) — Data induk siswa (1:1 dengan `users` role siswa).
3. `bills` (`bill_id`, `student_id`, `bill_type`, `amount`, `due_date`) — Tagihan siswa (1:N dari `students`).
4. `payments` (`payment_id`, `bill_id`, `amount`, `payment_date`, `status`) — Pembayaran tagihan (1:N dari `bills`).
5. `categories` (`category_id`, `category_name`) — Kategori kas.
6. `transactions` (`transaction_id`, `user_id`, `category_id`, `amount`, `type`, `transaction_date`) — Transaksi kas masuk/keluar.
7. `budgets` (`budget_id`, `user_id`, `unit_name`, `activity_name`, `proposed_amount`, `status`) — Header pengajuan anggaran.
8. `budget_details` (`detail_id`, `budget_id`, `description`, `allocated_amount`) — Rincian item anggaran.
9. `expenses` (`expense_id`, `detail_id`, `amount`, `expense_date`) — Realisasi pengeluaran per item anggaran.
10. `approvals` (`approval_id`, `user_id`, `budget_id`, `decision`, `approved_at`) — Riwayat persetujuan oleh Kepala Sekolah.
11. `audit_logs` *(tambahan wajib untuk keamanan)* — Mencatat aktor, aksi, entitas terdampak, dan timestamp.

---

## 7. Ruang Lingkup (Scope)

### 7.1 In-Scope (Versi 1.0 / MVP)
- Autentikasi & RBAC 3 role (`kepala_sekolah`, `admin`, `siswa`).
- Master data siswa, kategori kas, dan akun pengguna.
- Pengelolaan tagihan & pembayaran siswa (lunas/cicilan) + kuitansi PDF.
- Pencatatan kas sekolah (pemasukan/pengeluaran) + bukti transaksi.
- Pengajuan, persetujuan, dan realisasi anggaran kegiatan.
- Dashboard ringkasan per role, pencarian/filter, audit log, dan 5 jenis laporan PDF.

### 7.2 Out-of-Scope (Pengembangan Lanjutan / v2+)
- Sistem penggajian guru dan karyawan (*payroll*).
- Manajemen koperasi sekolah.
- Pengelolaan khusus dana bantuan pemerintah (BOS/BOP) dengan format pelaporan eksternal khusus.
- Integrasi pembayaran online otomatis (*payment gateway* / Virtual Account / QRIS).

---

## 8. Tahapan Pengembangan (Roadmap)

1. **Fase 1 — Analisis & Desain:** Finalisasi PRD, use case, ERD MySQL, dan matriks hak akses 3 role.
2. **Fase 2 — Fondasi Backend & Database:** Setup skema MySQL, proyek Rust REST API, autentikasi (JWT/session), dan middleware RBAC.
3. **Fase 3 — Fondasi Frontend:** Setup SvelteKit + TypeScript + Tailwind CSS, layout navigasi per role, dan integrasi autentikasi.
4. **Fase 4 — Modul Inti:** Pengembangan master data (siswa, kategori), tagihan & pembayaran, kas sekolah, serta manajemen anggaran (pengajuan, approval, realisasi).
5. **Fase 5 — Dashboard & Pelaporan:** Implementasi grafik dashboard per role, fitur pencarian/filter lanjutan, dan generator laporan PDF.
6. **Fase 6 — Pengujian & Dokumentasi:** Pengujian alur normal, validasi input, batasan hak akses 3 role, *exception handling*, serta penyusunan dokumentasi akhir.