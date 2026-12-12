# Rekap Perubahan & Penyesuaian Kode SIPERFORMA PUPR
**Dinas Pekerjaan Umum dan Penataan Ruang Kabupaten Mimika**  
*Terakhir Diperbarui: 12 Desember 2026*  
*Acuan: `Plan.md`, `docs/Matrik-Kewenangan.docx` (SOTK Perbup Mimika No. 50 Tahun 2017), & Masukan Klien Landing Page*

---

## Ringkasan Eksekutif

Dokumen ini merangkum seluruh perubahan kode (backend, database, RBAC, frontend, landing page, pengujian, dan build aset) yang dilakukan untuk menyelaraskan aplikasi **SIPERFORMA** dengan struktur organisasi, pembagian kewenangan operasional, dan kebutuhan publikasi Dinas PUPR Kabupaten Mimika. Perubahan dipisahkan berdasarkan tanggal rilis di bawah ini.

---

## Pembaruan — 12 Desember 2026 (Penyesuaian Landing Page, SOTK & Modul Informasi Update)

### 1. Penyelarasan Bagan Struktur Organisasi PUPR Sesuai SOTK Resmi
Memperbarui tampilan bagan struktur organisasi pada landing page agar sesuai dengan SOTK resmi Dinas PUPR Kabupaten Mimika (tanpa label email/akun pada bagan publik).

- `resources/js/Components/Landing/PuprOrgStructure.tsx` — Menyusun ulang bagan hierarki dengan puncak **Kepala Dinas PUPR Kabupaten Mimika**, cabang kiri **Kelompok Jabatan Fungsional** (lengkap dengan grid fungsional 6×2), cabang kanan **Sekretaris** beserta 3 sub-bagian (*Sub Bagian Umum dan Kepegawaian*, *Sub Bagian Keuangan*, *Sub Bagian Program*), palang ganda garis komando (solid) & garis koordinasi (putus-putus) menuju **4 Bidang Teknis** (*Bidang Cipta Karya*, *Bidang Bina Marga*, *Bidang Sumber Daya Air*, *Bidang Penataan Ruang*) beserta 12 **Seksi** bergaris cabang vertikal bergantian sisi, serta garis vertikal utama ke **Unit Pelaksana Teknis Dinas (UPTD)**.

### 2. Penyesuaian Section Empat Siklus Sistem Akuntabilitas Kinerja
Menyederhanakan tampilan section siklus kinerja pada landing page sesuai arahan klien.

- `resources/js/Components/Landing/Workflow.tsx` — Mengubah judul menjadi **Empat Siklus Sistem Akuntabilitas Kinerja PUPR Mimika**, menghapus kata *perencanaan* pada subjudul (*"menghubungkan Renstra dinas..."*), serta men-takedown seluruh panel detail di bawah 4 kartu siklus agar tampilan lebih ringkas dan responsif di desktop maupun mobile.

### 3. Penambahan Menu & Modul Publik "Informasi Update" + Upload Gambar Cover/Infografis
Menggantikan menu *Pohon Kinerja* pada navbar landing page dengan menu dropdown **Informasi Update** (4 submenu), memisahkan konten publikasi/berita dari **Pusat Regulasi**, serta menambahkan fitur unggah gambar cover/infografis pada admin **Pusat Informasi**.

- **Database & Model:**
  - `database/migrations/2026_12_12_000001_add_cover_image_to_knowledge_documents_table.php` — Migrasi idempotent penambahan kolom `cover_image` pada tabel `knowledge_documents` (terpisah dari `file_path` lampiran unduhan).
  - `app/Models/KnowledgeDocument.php` — Menambahkan `cover_image` pada `$fillable`.
- **Controller & Routing:**
  - `app/Http/Controllers/Knowledge/KnowledgeController.php` & `routes/web.php` — Menambahkan endpoint publik `/informasi-update` (`informasi.update.index`) untuk 4 tipe konten: **Publikasi** (`publication`), **Berita Resmi PUPR** (`news`), **Infografis** (`infographic`), dan **Berita dan Siaran Pers** (`press_release`), mendukung pencarian, pengurutan (*Terbaru*, *Terlama*, *Judul A–Z/Z–A*), serta filter multi-select *Tipe Konten* & *Topik* beserta jumlah datanya.
  - Menambahkan endpoint streaming gambar `/informasi/{document}/image` (publik, hanya published+public) dan `/knowledge/{document}/image` (admin, mendukung preview draft) tanpa bergantung pada symlink `public/storage` cPanel.
  - Menghapus kategori **Publikasi & Layanan** dari **Pusat Regulasi** (`/informasi`) sehingga Pusat Regulasi hanya memuat *Dokumen Regulasi & SOP* dan *Panduan & Edukasi*, sementara **Tautan Aplikasi Pendukung** (`external_link`) tetap dipertahankan secara opsional di admin.
- **Halaman Publik & Detail:**
  - `resources/js/Pages/Knowledge/PublicUpdates.tsx` — Antarmuka publik *Informasi Update* dengan search bar & dropdown urutkan di atas, counter jumlah data, panel filter collapsible di sisi kiri (*Tipe Konten* & *Topik*), serta card list horizontal dengan thumbnail gambar dan tombol **Unduh File** langsung (bila lampiran tersedia) di sisi kanan.
  - `resources/js/Pages/Knowledge/PublicShow.tsx` — Menampilkan gambar cover/infografis (dilengkapi *lightbox* perbesar gambar & tombol unduh gambar/infografis), konten artikel lengkap, lampiran unduhan, serta navigasi kembali yang menyesuaikan konteks (*Informasi Update* atau *Pusat Regulasi*).
  - `resources/js/Pages/Knowledge/PublicIndex.tsx` — Menyelaraskan peta label tipe dokumen.
- **Admin Pusat Informasi:**
  - `resources/js/Layouts/AuthenticatedLayout.tsx` — Mengganti menu sidebar *Berita* di bawah *Pusat Informasi* menjadi **Informasi Update** (menampilkan ke-4 tipe konten).
  - `resources/js/Pages/Knowledge/Index.tsx`, `Create.tsx`, & `Edit.tsx` — Menambahkan 4 opsi tipe *Informasi Update*, default akses `Publik`, upload & live preview gambar cover/infografis (`jpg/jpeg/png/webp`, maks. 5 MB), tombol hapus gambar, tampilan thumbnail pada daftar admin, serta perbaikan `POST + _method=put` pada halaman edit agar upload file/gambar di PHP berjalan normal.
- **Pengujian:**
  - `tests/Feature/InformasiUpdateTest.php` — Verifikasi fitur `/informasi-update`, filter tipe/topik, pemisahan Pusat Regulasi, proteksi gambar draft (404 publik), streaming gambar publik (200), dan detail `PublicShow`.

### 4. Penyembunyian Sementara Section Konsol Analitik, Pembaruan CTA, Navbar & Footer
Menyelaraskan seluruh elemen landing page, navbar dropdown, banner CTA, dan footer sesuai catatan klien.

- `resources/js/Pages/Welcome.tsx` — Menyembunyikan sementara section **Konsol Analitik Kinerja Pimpinan PUPR** (`AiPreview`) dari halaman utama (komponen `AiPreview.tsx` tetap disimpan di repositori).
- `resources/js/Components/Landing/InfoCta.tsx` — Memperbarui deskripsi menjadi *"Akses dokumen perencanaan, Informasi Update, regulasi serta informasi lainnya melalui **Siperforma** Dinas PUPR Kabupaten Mimika. **Infrastruktur Berkualitas, Konektivitas Mimika - Tanpa Batas.**"* dan mengganti tombol *Pohon Kinerja Cascading* menjadi **Informasi Update** menuju `/informasi-update` tanpa filter.
- `resources/js/Layouts/PublicLayout.tsx`:
  - Mengganti menu *Pohon Kinerja* di navbar menjadi dropdown **Informasi Update** (4 submenu) dengan latar solid `bg-[#051c2f]` (perbaikan transparansi class `/98` non-standar Tailwind v3).
  - Menghapus blok *5 Matra Penyelenggaraan Infrastruktur* pada footer dan menggantinya dengan slogan besar **"Infrastruktur Berkualitas, Konektivitas Mimika - Tanpa Batas"**.
  - Mengganti tautan *Pohon Kinerja* di footer (*Akses Kinerja Publik*) menjadi **Informasi Update** dan men-takedown kolom *Internal Dinas PUPR*.
- `public/build/*` — Aset produksi terbaru hasil `npm run build` (`tsc && vite build`, 0 error).

---

## Pembaruan — 8–9 Desember 2026 (Penyelarasan SOTK, RBAC Kasubbag, Laporan Unit Kerja & Penghapusan LKIP Pemda)

> **Catatan:** Submenu dan sisa referensi **LKIP Pemerintah Daerah** telah dihapus sepenuhnya sehingga modul pelaporan kini hanya memiliki **LKIP Perangkat Daerah** dan **Laporan Kinerja Unit Kerja**.

### Rincian Perubahan per Kelompok Fitur (Commit)

### 1. Pembersihan Entitas & Akun Seksi/Subseksi (4 Bidang Teknis Dipertahankan)
Menghapus seluruh entitas organisasi tingkat seksi (`SEKSI-*`) dan 12 akun pengguna seksi (`seksi.*@siperforma.local`) sambil mempertahankan penuh 4 Bidang Teknis (**Bidang Cipta Karya**, **Bidang Bina Marga**, **Bidang Sumber Daya Air**, **Bidang Penataan Ruang**), **Sekretariat**, **3 Subbagian**, dan **UPTD**.

- **Migrasi Baru:**
  - `database/migrations/2026_12_08_000001_cleanup_seksi_entities_and_accounts.php` — Memigrasikan data historis milik organisasi seksi ke bidang induknya lalu membersihkan relasi pivot, sesi, akun seksi, dan organisasi seksi.
- **Seeder & Frontend:**
  - `database/seeders/OrganizationSeeder.php` — Menghapus definisi 12 seksi dan membersihkan sisa entitas `SEKSI-%` / `type = seksi`.
  - `database/seeders/UserSeeder.php` — Menghapus 12 akun `seksi.*@siperforma.local` dan menyinkronkan peran pengguna (`sync()`).
  - `database/seeders/EvaluationSeeder.php` — Membersihkan keterangan teks `per seksi` menjadi `per bidang`.
  - `resources/js/Pages/Auth/Login.tsx` — Mengganti quick-login akun Kasi dengan akun 3 Kasubbag (`kasubbag.program`, `kasubbag.keuangan`, `kasubbag.umum`).
  - `resources/js/Components/Landing/PuprOrgStructure.tsx` — Memperbarui bagan struktur ke 4 Bidang Teknis tanpa email akun seksi.
  - `resources/js/Pages/Analytics/Index.tsx` — Memperbarui teks deskripsi PKO agar tidak lagi menyebut seksi.

---

### 2. Penghapusan Total Sisa Kode Evaluasi SAKIP Pemda & PKO Pemda
Menghapus seluruh sisa variabel, prop Inertia, dan komponen antarmuka yang merujuk pada Evaluasi SAKIP Pemerintah Daerah dan PKO Pemerintah Daerah, serta menyelaraskan hak kelola Evaluasi SAKIP PD & PKO PD untuk **Kasubbag Program**.

- `app/Http/Controllers/Evaluation/EvaluationController.php` — Menghapus `$canManagePemda`, `$sakipPemdaData`, `$pkoPemda`, serta prop `sakip_pemda`, `pko_pemda`, dan `can_manage_pemda`; menyelaraskan `$canManage` berbasis permission `evaluation:manage` / `Kasubbag Program`.
- `resources/js/Pages/Evaluations/Index.tsx` — Menghapus interface, state, handler, dan kartu tabel SAKIP Pemda / PKO Pemda.
- `tests/Feature/EvaluasiKinerjaVisualTest.php` — Memperbarui assertion agar memastikan `sakip_pemda` dan `pko_pemda` tidak lagi dikirim.

---

### 3. Rename `Realisasi Kinerja PD` → `Realisasi IKU PUPR` & Penguatan RBAC Pengukuran
Mengubah penamaan menu/judul/PDF menjadi **Realisasi IKU PUPR** dan memastikan akun *view-only* (Kasubbag Keuangan & Kasubbag Umum) tidak dapat mengubah data pengukuran.

- `resources/js/Layouts/AuthenticatedLayout.tsx` — Label sidebar diubah menjadi `Realisasi IKU PUPR`.
- `resources/js/Pages/Measurement/MeasurementNav.tsx` — Tab navigasi diubah menjadi `Realisasi IKU PUPR`.
- `resources/js/Pages/Measurement/RealizationOpd.tsx` — Judul halaman, breadcrumb, dan tooltip PDF diubah menjadi `Realisasi IKU PUPR`.
- `resources/views/pdf/measurement-opd.blade.php` — Judul laporan PDF diubah menjadi `LAPORAN REALISASI IKU PUPR`.
- `app/Http/Controllers/Measurement/PerformanceMeasurementController.php` — Memperbarui pesan flash, menambahkan `canMutateRealization()` untuk menegakkan *view-only* pada peran tanpa izin `realization:create`/`realization:update`, serta memberi akses lintas unit bagi `Kasubbag Program`.

---

### 4. Role Khusus Kasubbag, RBAC Granular (DPA, Probis, Renaksi, IKU, LKIP) & GUI RBAC Dinamis
Menambahkan 3 peran khusus subbagian sesuai SOTK, memisahkan kewenangan dokumen secara granular, membuka input Rencana Aksi & Realisasi bagi Kepala Bidang & Sekretaris, serta melengkapi GUI RBAC Dinamis agar Administrator dapat mengelola peran, modul, dan izin akses langsung dari aplikasi.

- **Peran & Otorisasi:**
  - `app/Enums/Role.php` — Menambahkan `KasubbagProgram`, `KasubbagKeuangan`, dan `KasubbagUmum`.
  - `app/Models/User.php` — Menambahkan helper `isKasubbagProgram()`, memperbarui `isUnitScoped()`, `isOpdLevel()`, dan `scopeOrganizationIds()`.
  - `app/Services/AuthorizationService.php` — Menambahkan gate `manage-dpa`, `manage-probis`, `manage-action-plans`, `view-unit-reports`, `manage-unit-reports`, `review-unit-reports`, dan `broadcast-notifications`, serta akses organisasi lintas unit bagi `Kasubbag Program`.
  - `database/seeders/RolePermissionSeeder.php` — Menambahkan permission granular (`dpa:*`, `probis:*`, `unit_report:*`, `notification:broadcast`) dan memetakan hak akses lengkap untuk seluruh 10 peran.
- **Penegakan Granular di Controller, Policy & UI:**
  - `app/Http/Controllers/Planning/PlanningController.php` & `app/Http/Controllers/Planning/PlanningDocumentController.php` — Menegakkan kewenangan khusus per tipe dokumen (`dpa` → Kasubbag Keuangan, `proses_bisnis` → Kasubbag Umum, `rencana_aksi` → Kepala Bidang & Sekretariat, dokumen strategis lainnya → Kasubbag Program) serta proteksi `manage-action-plans`.
  - `resources/js/Pages/Planning/Documents.tsx` & `resources/js/Pages/Planning/ActionPlans.tsx` — Menyesuaikan tombol tambah/edit/upload/hapus dan daftar jenis dokumen sesuai `manageableTypes` / `canManage` milik pengguna.
  - `app/Policies/IkuPolicy.php` & `app/Http/Controllers/Planning/IkuController.php` — Memberikan kewenangan penuh pengelolaan IKU bagi `Kasubbag Program`.
  - `app/Http/Controllers/Reporting/ReportController.php` — Memperketat `upload()` ke `generate-reports` dan memberi akses penuh LKIP Perangkat Daerah bagi `Kasubbag Program`.
- **GUI RBAC Dinamis:**
  - `app/Http/Controllers/User/RoleController.php` — Menambahkan `store()`, `destroy()`, `storePermission()`, dan `destroyPermission()`.
  - `resources/js/Pages/Roles/Index.tsx` — Menambahkan modal **Tambah Peran Baru**, tombol hapus peran kosong, serta modal **Kelola Modul & Izin Akses Dinamis**.
  - `resources/js/Pages/Roles/Edit.tsx` — Menambahkan metadata label & deskripsi Bahasa Indonesia untuk izin akses baru (`dpa:*`, `probis:*`, `unit_report:*`, `notification:broadcast`, `early_warning`, `communication`).

---

### 5. Modul Baru: Laporan Kinerja Unit Kerja (Multi-Upload Foto & Narasi Keterangan)
Mengimplementasikan modul pelaporan tingkat unit kerja yang mengadopsi struktur LKIP Perangkat Daerah dengan kemampuan unggah banyak foto dokumentasi, caption, keterangan kendala/capaian, lampiran PDF/DOCX opsional, isolasi per unit kerja, serta alur reviu oleh Kasubbag Program.

- **Database & Model:**
  - `database/migrations/2026_12_08_000002_create_unit_work_reports_tables.php` — Membuat tabel `unit_work_reports` dan `unit_work_report_attachments`.
  - `app/Models/UnitWorkReport.php` & `app/Models/UnitWorkReportAttachment.php` — Relasi organisasi, pembuat, pereviu, lampiran foto, dan URL endpoint terautentikasi (tidak bergantung pada symlink `public/storage`).
- **Controller, Routing & Frontend:**
  - `app/Http/Controllers/Reporting/UnitWorkReportController.php` — CRUD laporan unit kerja, multi-upload foto (`jpg/jpeg/png/webp`, maks 5 MB/foto), hapus foto satuan, reviu Kasubbag Program, serta endpoint `viewAttachment` & `downloadDocument` dengan pengecekan scope organisasi.
  - `resources/js/Pages/Reports/UnitWorkReports.tsx` — Antarmuka lengkap (ringkasan KPI, filter tahun/unit/periode, form multi-upload foto dengan preview & caption, galeri detail, dan panel reviu).
  - `resources/js/Layouts/AuthenticatedLayout.tsx` — Menambahkan submenu `Laporan Kinerja Unit Kerja` di bawah grup `Pelaporan Kinerja` (bersama `LKIP Perangkat Daerah`).
  - `routes/web.php` — Mendaftarkan 8 route `unit-work-reports.*` dan 4 route RBAC dinamis `roles.*`.

---

### 6. Upgrade Notifikasi EWS (Broadcast Semua Kepala Bidang & Targeted per Bidang)
Memungkinkan **Kasubbag Program** (dan Admin) mengirim notifikasi peringatan/instruksi secara serentak ke seluruh Kepala Bidang atau ditargetkan ke bidang tertentu.

- `app/Http/Controllers/Notification/NotificationController.php` — Mendukung 3 mode pengiriman: `all_bidang` (broadcast semua Kepala Bidang), `bidang` (targeted ke bidang terpilih), dan `user` (pengguna spesifik).
- `resources/js/Pages/Notifications/Index.tsx` — Menambahkan pemilih mode target (*Broadcast Semua Kepala Bidang*, *Bidang Tertentu*, *Pengguna Spesifik*) serta pilihan chip bidang tujuan.

---

### 7. Penghapusan Total LKIP Pemerintah Daerah & Perbaikan Export Analitik
Menghapus seluruh sisa referensi **LKIP Pemerintah Daerah** sehingga modul pelaporan hanya menyisakan **LKIP Perangkat Daerah** dan **Laporan Kinerja Unit Kerja**, sekaligus memastikan seluruh tombol ekspor pada halaman Analitik tidak lagi mengarah ke endpoint legacy Pemda (`404`).

- `app/Http/Controllers/Reporting/ReportController.php` — Menghapus dead-code `$pemdaDocuments` & prop `pemda_documents`, menghapus pengecualian `$indukId` agar `OPD-INDUK`, `Sekretariat`, dan `4 Bidang` tampil seluruhnya di matriks **LKIP Perangkat Daerah** (`opd` → `sekretariat` → `bidang`), serta memperketat otorisasi `destroy()` dari `view-reports` ke `generate-reports`.
- `resources/js/Pages/Reports/Index.tsx` — Memperbarui header, `<Head title>`, breadcrumb, judul, dan deskripsi menjadi **LKIP Perangkat Daerah**.
- `app/Http/Controllers/Analytics/AnalyticsController.php` — Mengembalikan `404` pada branch CSV `sakip_docs_pemda` agar tidak lagi menimpa branch `sakip_docs_opd`, serta menghapus dead branch `sakip_docs_pemda` di `exportPdf()`.
- `resources/js/Pages/Analytics/Index.tsx` — Mengarahkan seluruh tautan `getExportUrl(...)` legacy Pemda (`sakip_docs_pemda`, `sakip_pemda`, `pko_pemda`) ke tipe ekspor Perangkat Daerah yang valid (`sakip_docs_opd`, `sakip_eval`, `pko_opd`).
- `tests/Feature/ReportingModuleTest.php` — Memastikan `matriks` memuat `OPD-INDUK` (`type: opd`), prop `pemda_documents` tidak dikirim, serta pengguna tanpa izin `generate-reports` menerima `403` saat menghapus dokumen LKIP.

---

### 8. Pengujian, Dokumentasi & Build Produksi
- `tests/Feature/SiperformaPuprAdjustmentTest.php`, `tests/Feature/EvaluasiKinerjaVisualTest.php`, & `tests/Feature/ReportingModuleTest.php` — Suite pengujian fitur untuk seluruh penyesuaian di atas.
- `Plan.md` — Menyelaraskan Bagian 2 (*Matriks Perubahan Modul & Menu*), Bagian 5 (*Roadmap*), Bagian 6 (*Acceptance Criteria*), dan Bagian 7 (*Status Implementasi Sistem Saat Ini*) termasuk penghapusan **LKIP Pemerintah Daerah**.
- `REKAP-PERUBAHAN-SIPERFORMA.md` — Dokumen rekap perubahan ini.
- `public/build/*` — Aset produksi hasil `npm run build` (`tsc && vite build`, 0 error) untuk deployment cPanel.

---

## Ringkasan Verifikasi & Langkah Deploy

- **PHP Syntax Check (`php -l`)**: Seluruh file PHP bebas syntax error.
- **Verifikasi HTTP E2E & RBAC (SQLite in-memory)**: **39/39 PASSED** (`http_e2e_verify.php`) + **9/9 PASSED** verifikasi penghapusan LKIP Pemda & export analitik (`verify_lkip_removal.php`) + **20/20 PASSED** verifikasi modul Informasi Update & streaming gambar (`verify_informasi_update.php`).
- **Frontend TypeScript & Vite Build (`npm run build`)**: Sukses tanpa error (`tsc && vite build`).

### Perintah Saat Deploy ke Lingkungan Target:
```bash
php artisan migrate --force
php artisan db:seed --class=RolePermissionSeeder --force
php artisan db:seed --class=OrganizationSeeder --force
php artisan db:seed --class=UserSeeder --force
php artisan optimize:clear
```
