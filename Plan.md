# Rencana Pengembangan & Penyesuaian Sistem SIPERFORMA (Plan.md)
**Dinas Pekerjaan Umum dan Penataan Ruang Kabupaten Mimika**  
*Dasar Acuan: SOTK Peraturan Bupati Mimika Nomor 50 Tahun 2017*

---

## 1. Ringkasan Eksekutif

Dokumen rencana kerja (*action plan*) ini merangkum seluruh penyesuaian sistem, refaktorisasi menu, restrukturisasi hak akses pengguna (*Role-Based Access Control* / RBAC), serta penambahan fitur baru pada aplikasi **SIPERFORMA** untuk diselaraskan dengan tata kerja operasional Dinas PUPR Kabupaten Mimika.

### Tujuan Utama:
1. **Pembersihan & Eliminasi Menu Non-Kewenangan**: Menghapus menu tingkat Pemerintah Daerah (Pemda) yang bukan merupakan kewenangan tingkat Perangkat Daerah (Dinas PUPR).
2. **Penyempurnaan Penamaan & Fitur**: Menyesuaikan terminologi menu agar representatif bagi dinas teknis (misal: *Realisasi IKU PUPR*).
3. **Penambahan Fitur Baru**: Implementasi modul *Laporan Kinerja Unit Kerja* dengan kapabilitas unggah foto dokumentasi serta keterangan pendukung.
4. **Distribusi Kewenangan Operasional**: Mengatur granularitas hak akses antar-unit (Kasubbag Program, Kasubbag Keuangan, Kasubbag Umum & Kepegawaian, Sekretariat, dan para Kepala Bidang teknis).

---

## 2. Matriks Rincian Perubahan Modul & Menu

| Modul | Submenu Asal | Aksi Pengembang | Submenu Baru / Status | Keterangan & Kebutuhan Fitur |
| :--- | :--- | :---: | :--- | :--- |
| **A. Perencanaan Kinerja** | RKPD | **HAPUS** | *- (Dihapus)* | Dinas tidak berwenang mengelola RKPD langsung di modul ini. |
| | Rencana Kinerja Tahunan (RKT) | **HAPUS** | *- (Dihapus)* | Menu dieliminasi dari alur perencanaan. |
| | DPA | **UPDATE RBAC** | DPA | Dikelola spesifik oleh **Kasubbag Keuangan**. |
| | Proses Bisnis (Probis) | **UPDATE RBAC** | Proses Bisnis (Probis) | Dikelola spesifik oleh **Kasubbag Umum dan Kepegawaian**. |
| | Rencana Aksi | **UPDATE RBAC** | Rencana Aksi | Hak input dibuka untuk **Seluruh Kepala Bidang dan Sekretariat**. |
| | Modul Perencanaan Lainnya (Renstra, Renja, PK, Pohon Kinerja, Cascading, Manajemen Risiko, Cross-cutting, IKU, Pedoman Teknis) | **UPDATE RBAC** | Sesuai eksisting | Penginput & pengelola utama: **Kasubbag Program**. |
| **B. Pengukuran Kinerja** | Realisasi Kinerja (RPJMD) | **HAPUS** | *- (Dihapus)* | Dihapus karena bukan kewenangan dinas. |
| | Realisasi Kinerja PD | **RENAME** | **Realisasi IKU PUPR** | Ubah label menu; hak akses input diberikan kepada Sekretariat dan seluruh Kepala Bidang pemilik indikator. |
| | Realisasi Unit Kinerja | **UPDATE RBAC** | Realisasi Unit Kinerja | Penginput: Sekretariat dan seluruh Kepala Bidang pemilik indikator. |
| | Monitoring Rencana Aksi & Anggaran | **UPDATE RBAC** | Monitoring Rencana Aksi & Monitoring Realisasi Anggaran | Penginput: Sekretariat dan seluruh Kepala Bidang pemilik indikator. |
| **C. Pelaporan Kinerja** | LKIP Pemerintah Daerah | **HAPUS** | *- (Dihapus)* | Dihapus karena bukan kewenangan dinas; modul pelaporan hanya menggunakan LKIP Perangkat Daerah. |
| | LKIP Perangkat Daerah | **UPDATE RBAC** | **LKIP Perangkat Daerah** | Pengelola utama (upload/kelola/hapus): **Kasubbag Program**; Kepala Dinas, Sekretaris, Kepala Bidang, Kasubbag Keuangan, dan Kasubbag Umum bersifat *View*. |
| | Laporan Kinerja Unit Kerja | **TAMBAH (BARU)** | **Laporan Kinerja Unit Kerja** | • Adopsi struktur format LKIP Perangkat Daerah.<br>• Tambahan fitur multi-upload foto/gambar dokumentasi kegiatan.<br>• Field input deskripsi/informasi keterangan.<br>• Penginput: Sekretariat dan seluruh Kepala Bidang. |
| **D. Evaluasi Kinerja** | Evaluasi SAKIP Pemerintah Daerah | **HAPUS** | *- (Dihapus)* | Dihapus karena bukan kewenangan dinas. |
| | PKO Pemerintah Daerah | **HAPUS** | *- (Dihapus)* | Dihapus karena bukan kewenangan dinas. |
| | Evaluasi SAKIP Perangkat Daerah | **UPDATE FITUR** | Evaluasi SAKIP Perangkat Daerah | Fokus pada pengelolaan data hasil evaluasi dan catatan rekomendasi (Kasubbag Program). |
| | PKO Perangkat Daerah | **UPDATE FITUR** | PKO Perangkat Daerah | Pengelolaan data dan hasil penilaian kinerja organisasi (Kasubbag Program). |
| **E. AI Performance** | AI Executive Summary | **MAINTAIN** | AI Executive Summary | Otomasi generate ringkasan performa secara berkala. |
| **F. Early Warning System** | Notifikasi | **FITUR BARU** | Notifikasi Terarah | Kasubbag Program diberikan kemampuan membuat dan mengirim notifikasi/pesan broadcast maupun targeted ke seluruh Kepala Bidang. |
| **G. Pusat Informasi** | Regulasi, Pedoman, SOP, FAQ, Berita, Tutorial, Tautan | **MAINTAIN** | Pusat Informasi | Dikelola terpusat oleh **Administrator**. |
| **H & I. Manajemen & Master** | Hak Akses, Peran, Pengaturan Sistem, Master Data Organisasi & Indikator | **MAINTAIN** | Manajemen Sistem & Master Data | Dikelola terpusat oleh **Administrator**. |

---

## 3. Matriks Peran & Hak Akses Pengguna (RBAC)

> **Pemberitahuan Restrukturisasi Akun:**
> Seluruh akun **seksi / subseksi dihapus secara total** dari sistem, sedangkan seluruh entitas **4 (empat) Bidang teknis tetap dipertahankan dan diakomodir penuh**. Struktur akun pengguna aktif di lingkungan Dinas PUPR Kabupaten Mimika hanya mencakup:
>
> 1. **Kepala Bidang / Akun Bidang (4 Bidang Teknis):**
>    - **Bidang Cipta Karya**
>    - **Bidang Bina Marga**
>    - **Bidang Sumber Daya Air**
>    - **Bidang Penataan Ruang**
> 2. **Sekretaris Dinas / Sekretariat**
> 3. **Sub Bagian Program**
> 4. **Sub Bagian Keuangan**
> 5. **Sub Bagian Umum dan Kepegawaian**
>     *(Didukung oleh Administrator Sistem untuk pemeliharaan teknis &amp; master data).*

Penetapan hak akses berbasis tugas dan fungsi berdasarkan SOTK Dinas PUPR:

| Role / Entitas Pengguna | Tanggung Jawab &amp; Hak Akses Fungsional Utama |
| :--- | :--- |
| **Kepala Bidang (Bidang Cipta Karya, Bina Marga, Sumber Daya Air, Penataan Ruang)** | • **Perencanaan Kinerja**: Input &amp; pemutakhiran Rencana Aksi Bidang masing-masing.<br>• **Pengukuran Kinerja**: Input Realisasi IKU PUPR (khusus indikator yang diampu masing-masing Bidang), Realisasi Kinerja Unit Kerja, Monitoring Rencana Aksi Bidang, Monitoring Realisasi Anggaran Bidang.<br>• **Pelaporan Kinerja**: Penyusunan Laporan Kinerja Unit Kerja (upload berkas/foto dokumentasi &amp; deskripsi kendala/capaian).<br>• **EWS**: Menerima alert / notifikasi peringatan capaian kinerja dari Kasubbag Program. |
| **Sekretaris / Sekretariat** | • Akses input &amp; monitoring setara Bidang untuk lingkup Sekretariat (Rencana Aksi, Realisasi IKU lingkup sekretariat, Monitoring Rencana Aksi, Pelaporan Kinerja Sekretariat, serta reviu menyeluruh kinerja internal). |
| **Sub Bagian Program** *(Kasubbag Program)* | • **Perencanaan Kinerja**: Pengelolaan Renstra, Renja, Perjanjian Kinerja (PK), Pohon Kinerja, Cascading Kinerja, Manajemen Risiko, Cross-cutting, IKU, Pedoman Teknis Perencanaan.<br>• **Pelaporan Kinerja**: Penyusunan LKIP Perangkat Daerah.<br>• **Evaluasi Kinerja**: Pengelolaan hasil evaluasi SAKIP Perangkat Daerah &amp; PKO Perangkat Daerah beserta catatan rekomendasi tindak lanjut.<br>• **EWS Notification**: Pembuat dan pengirim pesan notifikasi pengingat / alert berkala ke akun Kepala Bidang. |
| **Sub Bagian Keuangan** *(Kasubbag Keuangan)* | • **Perencanaan Kinerja**: Pengelolaan, input, verifikasi, dan pemutakhiran Dokumen Pelaksanaan Anggaran (DPA). |
| **Sub Bagian Umum &amp; Kepegawaian** *(Kasubbag Umum &amp; Kepegawaian)* | • **Perencanaan Kinerja**: Penyusunan, validasi, dan pemutakhiran Peta Proses Bisnis (Probis) Dinas. |
| **Administrator** | • Konfigurasi RBAC Dinamis (manajemen modul, menu, permission CRUD), manajemen user, master data organisasi &amp; indikator, serta modul Pusat Informasi. |
| **System (Automated/CRON)** | • AI Executive Summary &amp; trigger peringatan dini otomatis (*Early Warning System*) berbasis ambang batas (*threshold*). |

### 3.1 Skema RBAC Dinamis Berbasis Modul &amp; Fitur (Granular Permissions)

Untuk mempermudah manajemen peran tanpa merombak kode program (*hardcoded*), sistem mengadopsi model **Dynamic Module &amp; Action Permission Matrix**. Administrator dapat sewaktu-waktu mengatur izin akses per fitur melalui antarmuka web:

| Modul Utama | Fitur / Submenu | Permission Key | Kepala Bidang | Sekretaris | Subbag Program | Subbag Keuangan | Subbag Umum &amp; Kepeg. |
| :--- | :--- | :--- | :---: | :---: | :---: | :---: | :---: |
| **Perencanaan Kinerja** | Renstra, Renja, PK, Cascading, Pohon Kinerja | `planning.strategic.*` | View | View | Full (CRUD) | View | View |
| | Manajemen Risiko &amp; Cross-cutting | `planning.risk.*` | View | View | Full (CRUD) | View | View |
| | Dokumen Pelaksanaan Anggaran (DPA) | `planning.dpa.*` | View | View | View | Full (CRUD) | View |
| | Peta Proses Bisnis (Probis) | `planning.probis.*` | View | View | View | View | Full (CRUD) |
| | Rencana Aksi | `planning.action_plan.*` | CRUD (Unit) | CRUD (Unit) | View (All) | View (Unit) | View (Unit) |
| **Pengukuran Kinerja** | Realisasi IKU PUPR | `measurement.iku.*` | CRUD (Unit) | CRUD (Unit) | Full / Review | View | View |
| | Realisasi Unit Kinerja | `measurement.unit.*` | CRUD (Unit) | CRUD (Unit) | Full / Review | View | View |
| | Monitoring Rencana Aksi &amp; Anggaran | `measurement.monitoring.*` | CRUD (Unit) | CRUD (Unit) | View (All) | View (All) | View (Unit) |
| **Pelaporan Kinerja** | Laporan Kinerja Unit Kerja (+ Foto &amp; Narasi) | `reporting.unit_report.*` | CRUD (Unit) | CRUD (Unit) | Full / Review | CRUD (Unit) | CRUD (Unit) |
| | LKIP Perangkat Daerah | `reporting.lkip_pd.*` | View | View | Full (CRUD) | View | View |
| **Evaluasi Kinerja** | Evaluasi SAKIP PD &amp; PKO PD | `evaluation.pd.*` | View | View | Full (CRUD) | View | View |
| **EWS Notifikasi** | Pembuatan &amp; Broadcast Pengingat Target | `ews.broadcast` | - | - | Create / Send | - | - |
| | Penerimaan Notifikasi &amp; Dashboard Alert | `ews.view_alert` | Read | Read | Read | Read | Read |

> **Prinsip Granularitas Data Scoping:**
>
> - **Full (CRUD)**: Akses kelola penuh mencakup seluruh unit di Dinas PUPR.
> - **CRUD (Unit)**: Data terfilter otomatis berdasarkan relasi `bidang_id` / `unit_id` pengguna yang login. Kepala Bidang hanya dapat menambah, mengedit, atau menghapus data capaian bidangnya sendiri.
> - **View (All)**: Akses baca lintas unit kerja untuk keperluan konsolidasi dan monitoring program.
> - **View (Unit)**: Hanya dapat melihat data unit kerjanya sendiri.

---

## 4. Rencana Kerja Arsitektur & Teknis Developer

### Tahap 1: Pembersihan Skema Database & Navigasi (Menu Cleanup)
- Nonaktifkan/hapus rute dan entitas navigasi menu berikut:
  - `RKPD`
  - `Rencana Kinerja Tahunan (RKT)`
  - `Realisasi Kinerja (RPJMD)`
  - `Evaluasi SAKIP Pemerintah Daerah`
  - `PKO Pemerintah Daerah`
- Migrasi data eksisten (soft delete/archive bila terdapat relasi histori data).
- Update relasi navigasi sidebar dan breadcrumbs.

### Tahap 2: Penggantian Nama (*Rename*) & Penyesuaian View
- Ubah menu `Realisasi Kinerja PD` menjadi `Realisasi IKU PUPR`.
- Pastikan filter data otomatis mengunci hanya indikator yang relevan dengan Dinas PUPR Mimika.
- Sesuaikan skema tabel dan dashboard terkait nama baru tersebut.

### Tahap 3: Implementasi Modul Baru "Laporan Kinerja Unit Kerja"
- **Schema & Model**:
  - `unit_work_reports` (id, unit_id, user_id, title, period, status, notes/information, created_at, updated_at).
  - `unit_work_report_attachments` (id, report_id, file_path, file_type, file_name, caption, created_at).
- **Frontend / UI**:
  - Mengadaptasi layout visual LKIP Perangkat Daerah.
  - Komponen *file uploader* dengan validasi gambar (JPG/PNG, max file size, thumbnail preview).
  - Rich-text editor atau text area untuk informasi keterangan dan analisis kendala kegiatan.
- **Backend**:
  - Endpoint CRUD laporan unit kerja.
  - Endpoint upload & delete attachment foto.

### Tahap 4: Fitur Notifikasi Kasubbag Program (EWS Notification Engine)
- Bangun antarmuka form pengiriman notifikasi pada dashboard Kasubbag Program.
- Fitur pemilihan target: *Broadcast ke Seluruh Bidang* atau *Spesifik ke Bidang Tertentu*.
- Pengiriman multi-channel: In-app notification bell & alert dashboard.

### Tahap 5: Konfigurasi RBAC Dinamis &amp; Scope Middleware

- **Pembersihan Akun Seksi**: Hapus seluruh akun pengguna tingkat seksi/subseksi dan cabut *role* serta *session* terkait dari database. **Seluruh akun 4 Bidang teknis (Bidang Cipta Karya, Bidang Bina Marga, Bidang Sumber Daya Air, Bidang Penataan Ruang) tetap dipertahankan**.
- **Arsitektur Skema RBAC Dinamis**:
  - `system_modules` (*id, name, code, icon, sort\_order*)
  - `system_permissions` (*id, module\_id, name, slug, action*)
  - `roles` (*id, name, slug, level*)
  - `role_has_permissions` &amp; `user_has_roles` (pemetaan relasional dinamis).
- **Data Scoping Middleware**:
  - Membatasi akses Kepala Bidang secara otomatis sesuai `bidang_id` pengguna (`WHERE bidang_id = auth()->user()->bidang_id`). Kepala Bidang tidak dapat memanipulasi data capaian milik bidang lain.
- **Admin GUI Role &amp; Permission Manager**:
  - Bangun antarmuka pengelolaan RBAC interaktif (matriks checkbox per modul &amp; fitur) agar Administrator dapat menambah peran atau menggeser izin akses kapan saja tanpa menyentuh kode aplikasi.

---

## 5. Rencana Tahapan Kerja (Sprint Timeline)

```
[Sprint 1] Database Migration, Menu Refactoring & Dynamic RBAC Setup
 ├── Hapus/drop akun seksi/subseksi; pertahankan akun 4 Bidang teknis (Cipta Karya, Bina Marga, SDA, Penataan Ruang)
 ├── Soft delete / Remove 5 menu tingkat Pemda (RKPD, RPJMD, LKIP Pemda, SAKIP Pemda, PKO Pemda) & RKT
 ├── Rename 'Realisasi Kinerja PD' -> 'Realisasi IKU PUPR'
 ├── Implementasi skema RBAC Dinamis (tabel modul, permission, & GUI role manager)
 └── Penerapan Data Scoping Middleware (isolasi transaksi per unit kerja / bidang)

[Sprint 2] Pengembangan Modul Laporan Kinerja Unit Kerja
 ├── Pembuatan tabel database & file storage handler (multi-upload foto kegiatan)
 ├── Pembuatan form input (format LKIP + Foto Upload + Keterangan/kendala)
 └── Pengujian hak akses unit kerja bagi Kepala Bidang & Sekretaris

[Sprint 3] Modul Notifikasi EWS & Optimasi Evaluasi Kinerja
 ├── Pembuatan antarmuka kirim notifikasi untuk Kasubbag/Sub Bagian Program
 ├── Implementasi targeted/broadcast notifikasi ke akun Kepala Bidang
 └── Penyesuaian halaman input hasil & rekomendasi pada Evaluasi SAKIP & PKO PD

[Sprint 4] User Acceptance Testing (UAT) & Deployment
 ├── Verifikasi pengujian bersama perwakilan Dinas PUPR Kabupaten Mimika
 ├── Finalisasi dokumentasi panduan pengguna (SOP & Manual Book RBAC Dinamis)
 └── Rilis ke lingkungan produksi (Production Deployment)
```

---

## 6. Kriteria Keberhasilan (Acceptance Criteria)

1. Tidak ada lagi menu/submenu kewenangan Pemda (RKPD, RKT, RPJMD, LKIP Pemda, SAKIP Pemda, PKO Pemda) yang muncul pada navigasi akun Dinas PUPR.
2. Seluruh akun seksi/subseksi berhasil dihapus dari database, sedangkan **seluruh akun 4 Bidang teknis (Bidang Cipta Karya, Bidang Bina Marga, Bidang Sumber Daya Air, dan Bidang Penataan Ruang) tetap aktif dan dapat login**.
3. Sistem RBAC telah beralih menjadi dinamis per fitur/modul dengan dukungan antarmuka GUI untuk Administrator mengelola hak akses sewaktu-waktu.
4. Isolasi data (*Data Scoping*) berjalan optimal: Kepala Bidang hanya dapat menginput, memperbarui, dan mengelola capaian rencana aksi, realisasi IKU, dan laporan kinerja milik bidangnya masing-masing.
5. Sub Bagian Keuangan hanya memiliki hak kelola pada DPA, dan Sub Bagian Umum &amp; Kepegawaian hanya memiliki hak kelola pada Peta Proses Bisnis (Probis).
6. Kepala Bidang dan Sekretaris berhasil menyusun Laporan Kinerja Unit Kerja disertai lampiran foto kegiatan.
7. Sub Bagian Program berhasil mengirim notifikasi peringatan/instruksi yang langsung diterima di dashboard Kepala Bidang sasaran.

---

## 7. Status Implementasi Sistem Saat Ini

> Diperbarui: 8 Desember 2026.
> Bagian ini memetakan setiap butir rencana pada Bagian 2–6 terhadap kondisi kode yang *sekarang* berjalan, beserta bukti lokasinya.

### 7.1 Ringkasan Status per Butir Rencana

| No | Butir Rencana | Status | Kondisi Aktual & Bukti |
| :--- | :--- | :---: | :--- |
| 1 | Hapus menu **RKPD** | **Selesai** | Tipe `rkpd` dihapus dari `PublicLaporanController`, `PlanningDocumentController`, `PlanningController`, `MonitoringMatrixController`, dan deskripsi `Modules.tsx`. Sweep referensi = 0. |
| 2 | Hapus menu **Rencana Kinerja Tahunan (RKT)** | **Selesai** | Label + validasi `rkt` dihapus dari daftar tipe dokumen perencanaan. Sweep referensi = 0. |
| 3 | Hapus **Realisasi Kinerja (RPJMD)** | **Selesai** | Guard & matriks RPJMD dihapus dari `AnalyticsController`/`DashboardController`; `getRpjmdYears`/`getAvailableRpjmdPeriods` diganti `getPlanningYears`; tipe periode tinggal `annual`/`renstra`. |
| 4 | Hapus entitas **Bappeda** | **Selesai** | Migrasi `is_bappeda`, 3 migrasi khusus RPJMD, dan 2 script SQL provinsi dihapus; test `BAPPEDA-PB` → `PERENCANAAN-PB`. |
| 5 | Hapus **Evaluasi SAKIP Pemda** & **PKO Pemda** | **Selesai** | Sisa kode `sakip_pemda`, `pko_pemda`, dan `can_manage_pemda` telah dihapus total dari `EvaluationController`, `Evaluations/Index.tsx`, dan diperbarui pada `EvaluasiKinerjaVisualTest`. |
| 6 | Hapus seluruh akun **seksi/subseksi** | **Selesai** | 12 akun `seksi.*@siperforma.local` dan 12 entitas `SEKSI-*` dihapus dari `UserSeeder`, `OrganizationSeeder`, `Login.tsx`, dan `PuprOrgStructure.tsx`, dilengkapi migrasi `2026_12_08_000001_cleanup_seksi_entities_and_accounts.php`. 4 Bidang teknis tetap dipertahankan aktif. |
| 7 | **Rename** `Realisasi Kinerja PD` → **Realisasi IKU PUPR** | **Selesai** | Label diperbarui pada sidebar (`AuthenticatedLayout.tsx`), tab (`MeasurementNav.tsx`), judul halaman (`RealizationOpd.tsx`), flash message (`PerformanceMeasurementController.php`), dan template PDF (`measurement-opd.blade.php`). |
| 8 | Modul baru **Laporan Kinerja Unit Kerja** (multi-foto + narasi) | **Selesai** | Migrasi `2026_12_08_000002_create_unit_work_reports_tables.php`, model `UnitWorkReport` & `UnitWorkReportAttachment`, `UnitWorkReportController`, route `unit-work-reports.*`, sidebar, dan halaman `Pages/Reports/UnitWorkReports.tsx` (multi-upload foto JPG/PNG + caption + narasi kendala + lampiran dokumen + reviu Kasubbag Program). |
| 9 | **RBAC dinamis** per modul/fitur | **Selesai** | `RoleController` mendukung tambah/hapus peran (`roles.store`, `roles.destroy`) serta tambah/hapus modul & izin akses secara dinamis (`roles.permissions.store`, `roles.permissions.destroy`) dari GUI `Pages/Roles/Index.tsx` & `Pages/Roles/Edit.tsx`. |
| 10 | Role khusus **Kasubbag** (Program/Keuangan/Umum) | **Selesai** | Ditambahkan ke `App\Enums\Role`, `RolePermissionSeeder`, `UserSeeder`, dan `Login.tsx`: `Kasubbag Program`, `Kasubbag Keuangan`, dan `Kasubbag Umum dan Kepegawaian`. |
| 11 | **DPA** dikelola Kasubbag Keuangan | **Selesai** | Permission `dpa:view` & `dpa:manage` diberikan khusus ke `Kasubbag Keuangan` (dan Admin) dan ditegakkan di `PlanningDocumentController`. |
| 12 | **Probis** dikelola Kasubbag Umum & Kepegawaian | **Selesai** | Permission `probis:view` & `probis:manage` diberikan khusus ke `Kasubbag Umum dan Kepegawaian` (dan Admin) dan ditegakkan di `PlanningDocumentController`. |
| 13 | **Rencana Aksi** dibuka untuk seluruh Kepala Bidang & Sekretariat | **Selesai** | `KepalaBidang` & `KepalaSekretariat` kini memiliki `action_plan:manage`, `realization:create/update/submit`, `evidence:upload`, dan `unit_report:manage` (terisolasi per unit kerja). |
| 14 | **EWS Notifikasi** broadcast/targeted dari Kasubbag Program | **Selesai** | `NotificationController::send` & `Pages/Notifications/Index.tsx` mendukung 3 mode target: *Broadcast Semua Kepala Bidang*, *Targeted Bidang Tertentu*, dan *Pengguna Spesifik* dengan permission `notification:broadcast`. |
| 15 | **Data scoping** per bidang | **Selesai** | `User::scopeOrganizationIds` & `AuthorizationService::accessibleOrganizationIds` mengisolasi data per unit/bidang untuk Kepala Bidang, Sekretaris, Kasubbag Keuangan, dan Kasubbag Umum, sementara Kasubbag Program memiliki akses lintas unit untuk konsolidasi & reviu. |
| 16 | Hapus **LKIP Pemerintah Daerah** (hanya ada **LKIP Perangkat Daerah**) | **Selesai** | Submenu sidebar hanya menampilkan `LKIP Perangkat Daerah` dan `Laporan Kinerja Unit Kerja`; prop dead-code `pemda_documents` & pengecualian `OPD-INDUK` di `ReportController::index()` dihapus, judul UI `Reports/Index.tsx` diperjelas menjadi *LKIP Perangkat Daerah*, otorisasi `ReportController::destroy()` diperketat ke `generate-reports`, dan branch CSV `sakip_docs_pemda` pada `AnalyticsController` dimatikan (`404`) agar `sakip_docs_opd` tidak tertimpa. |

### 7.2 Verifikasi & Pengujian

- **Build Frontend**: `npm run build` (`tsc && vite build`) berhasil tanpa error; aset `public/build` telah diperbarui.
- **Test Otomatis**: `tests/Feature/SiperformaPuprAdjustmentTest.php` dan `tests/Feature/EvaluasiKinerjaVisualTest.php` disiapkan untuk memverifikasi seluruh perubahan di atas.
- **Catatan Deploy**: Jalankan `php artisan migrate --force` dan `php artisan db:seed --class=RolePermissionSeeder --force`, `OrganizationSeeder`, serta `UserSeeder` pada lingkungan target.

### 7.3 Catatan Teknis Operasional

- **Aset build di-track Git.** `.cpanel.yml` tidak menjalankan `npm build`, sehingga setiap perubahan frontend wajib `npm run build` lalu commit folder `public/build` agar server cPanel ikut terbarui.
- **Format tipe dokumen perencanaan saat ini** (whitelist `PlanningDocumentController`): `renstra, renja, perjanjian_kinerja, pk, dpa, rencana_aksi, pohon_kinerja, cascading, proses_bisnis, manajemen_risiko, crosscutting, iku, target_indikator, laporan_kinerja, lkjip, laporan_realisasi, evaluasi_sakip, lhe, pedoman_teknis`.
- **Struktur organisasi** memakai tabel `organizations` bertipe `opd | sekretariat | bidang | seksi` dengan `parent_id`; hierarki seksi masih hidup sehingga perlu dibersihkan bersamaan dengan penghapusan akun seksi.
- **Sweep verifikasi** yang sudah dijalankan: `rpjmd`, `rkpd`, `bappeda`, `RKT` = 0 hasil di `app/`, `resources/`, `routes/`, `tests/`, `database/`, dan `public/build`.
