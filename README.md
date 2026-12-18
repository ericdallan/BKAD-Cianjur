# SIBKAT Cianjur — Sistem Informasi Barang & Kekayaan Aset Daerah

Aplikasi web terpadu untuk **Badan Keuangan dan Aset Daerah (BKAD) Kabupaten Cianjur** guna memetakan, mengelola, memantau pemeliharaan aset daerah, serta menampung dan menindaklanjuti aspirasi masyarakat secara transparan.

---

## Fitur Utama

### Portal Publik
- **Peta Interaktif (`/`)**: Peta Leaflet dengan layer GeoJSON choropleth 32 kecamatan Kabupaten Cianjur, pencarian wilayah, drill-down 3 tingkat (**Kecamatan → Desa/Kelurahan → Daftar Aset**), serta marker titik koordinat masing-masing aset.
- **Statistik Aset (`/statistik`)**: Ringkasan KPI real-time, 4 visualisasi Chart.js (Top 10 Kecamatan, Distribusi Kategori, Nilai Aset Miliar, Kondisi Aset), dan tabel peringkat kecamatan.
- **Laporan Publik (`/laporan`)**: Tabel aset terpaginasi dengan filter multi-kriteria (Kecamatan, Status, Kategori, Pencarian) serta **Export CSV** dan **Export JSON**.
- **Aspirasi Masyarakat (`/aspirasi`)**:
  - Formulir pengajuan aspirasi dengan pemilih titik koordinat peta (`MapPicker` + GPS), lampiran bukti (**PDF/PNG/JPG maks. 2 MB**), dan **CAPTCHA anti-spam** berbasis sesi (dengan rate limiting).
  - Nomor tiket otomatis (`ASP-YYYY-XXXX`) untuk pelacakan.
  - Riwayat Aspirasi dalam tampilan kartu grid terpaginasi dengan privasi pelapor (nama & kontak disembunyikan di publik), lightbox/preview bukti, dan modal **Riwayat Tindak Lanjut**.

### Panel Administrasi BKAD (`/dashboard`)
- **Dashboard Eksekutif**: KPI aset & aspirasi, grafik tren biaya & penyelesaian maintenance 6 bulan terakhir, serta daftar peringatan **Aset Rusak Belum Dijadwalkan Maintenance**.
- **Master Wilayah**:
  - **Kelola Kecamatan (`/admin/kecamatans`)**: CRUD kecamatan lengkap dengan pemilih koordinat `latitude` & `longitude`.
  - **Kelola Desa/Kelurahan (`/admin/desas`)**: CRUD desa/kelurahan per kecamatan dengan pintasan ke aset & maintenance wilayah terkait.
- **Pengelolaan Aset**:
  - **Kelola Aset (`/admin/asets`)**: CRUD aset lengkap dengan koordinat peta, filter, serta **Import Bulk CSV** (dilengkapi template CSV).
  - **Maintenance Aset (`/admin/maintenances`)**: CRUD pemeliharaan aset per desa/kelurahan (jadwal, jenis, biaya, pelaksana, bukti foto/PDF, serta pembaruan otomatis kondisi aset menjadi `Baik` saat status `Selesai`).
- **Layanan & Laporan**:
  - **Kelola Aspirasi (`/admin/aspirasis`)**: Tindak lanjut status (`Pending` → `Process` → `Done`), catatan resmi, pratinjau bukti, dan pencatatan riwayat tindak lanjut (`aspirasi_histories`).
  - **Laporan BKAD (`/admin/reports`)**: 3 tab laporan (**Rekap per Kecamatan**, **Detail Aset**, **Detail Maintenance**) dengan filter periode, **Export CSV**, dan mode **Cetak (`window.print`)**.
- **Administrasi & Keamanan**:
  - **RBAC (Role-Based Access Control)**: `super_admin`, `admin_bkad`, dan `operator_kecamatan` (terbatas pada wilayah kecamatannya). Registrasi publik dinonaktifkan; hanya Super Admin yang dapat menambah user (`/admin/users`).
  - **Pengaturan Email (`/admin/mail-settings`)**: Konfigurasi SMTP runtime (password terenkripsi), editor template email notifikasi aspirasi dengan placeholder, pengiriman notifikasi asinkron via Queue, dan fitur **Uji Coba Email**.
  - **Audit Log (`/admin/audit-logs`)**: Rekam jejak permanen perubahan data aset, aspirasi, pengguna, dan konfigurasi.

---

## Tech Stack

| Layer | Teknologi |
|---|---|
| **Backend** | PHP 8.3+, Laravel 13 (`v13.x`), Inertia.js v2 |
| **Frontend** | React 19, TypeScript, Tailwind CSS v4, Radix UI, Lucide Icons |
| **Peta & Grafik** | Leaflet.js + GeoJSON lokal, Chart.js |
| **Database** | MySQL 8 (Laragon) / SQLite (testing) |
| **Build & Testing** | Vite 6, PHPUnit 11 |

---

## Instalasi & Menjalankan Secara Lokal (Laragon)

### Prasyarat
- PHP `>= 8.3` (dengan ekstensi `pdo_mysql`, `gd`, `mbstring`, `openssl`)
- Composer `>= 2.2`
- Node.js `>= 20` & npm
- MySQL 8 (Laragon)

### Langkah Setup
1. **Install dependensi backend & frontend**:
   ```powershell
   composer install
   npm install
   ```

2. **Konfigurasi `.env`**:
   Salin `.env.example` ke `.env` (jika belum ada), lalu sesuaikan konfigurasi database MySQL Laragon Anda:
   ```env
   APP_NAME="SIBKAT Cianjur"
   APP_URL=http://bkad-cianjur.test:8080

   DB_CONNECTION=mysql
   DB_HOST=127.0.0.1
   DB_PORT=3307
   DB_DATABASE=bkad_cianjur
   DB_USERNAME=root
   DB_PASSWORD=

   SESSION_DRIVER=file
   CACHE_STORE=file
   QUEUE_CONNECTION=database
   ```

3. **Generate key, storage symlink, migrasi & seeder**:
   ```powershell
   php artisan key:generate
   php artisan storage:link
   php artisan migrate --seed
   ```
   Seeder otomatis mengisi:
   - 32 Kecamatan & 354+ Desa/Kelurahan Kabupaten Cianjur
   - Data aset sampel & aspirasi awal
   - Akun Super Admin default

4. **Build aset frontend**:
   ```powershell
   npm run build
   ```

5. **Menjalankan aplikasi**:
   - **Via Laragon Virtual Host**: Buka `http://bkad-cianjur.test:8080` (sesuai port Nginx/Apache Laragon Anda).
   - **Via Development Server (hot-reload Vite + queue worker)**:
     ```powershell
     composer run dev
     ```
   - **Menjalankan Queue Worker** (untuk pengiriman notifikasi email aspirasi secara asinkron):
     ```powershell
     php artisan queue:work
     ```

---

## Akun Default & Peran (RBAC)

| Email | Password | Peran |
|---|---|---|
| `admin@bkad-cianjur.go.id` | `password` | `super_admin` |

> Segera ubah password akun default setelah login pertama pada lingkungan produksi.

| Peran | Hak Akses |
|---|---|
| `super_admin` | Akses penuh termasuk Manajemen User, Pengaturan Email/SMTP, dan Audit Log |
| `admin_bkad` | Dashboard, Master Wilayah (Kecamatan & Desa), Aset, Maintenance, Aspirasi, Laporan, dan Audit Log |
| `operator_kecamatan` | Dashboard, Aset, Maintenance, Aspirasi, dan Laporan terbatas pada kecamatan yang ditugaskan |

---

## Deploy Preview di Vercel

Proyek ini menyertakan konfigurasi preview terpisah untuk **Vercel** ([vercel.json](vercel.json), [api/index.php](api/index.php), [.vercelignore](.vercelignore)) tanpa memengaruhi konfigurasi lokal Laragon:

- **Live Preview**: `https://bkad-cianjur.vercel.app/`
- **Runtime**: `vercel-php@0.9.0` + build frontend Vite (`npm run build`).
- **Database Preview**: Secara default menggunakan SQLite sementara di `/tmp/database.sqlite` yang otomatis di-migrate & di-seed saat *cold start* (data perubahan preview akan reset saat container restart).
- **Untuk Produksi Persisten**: Tambahkan Environment Variables berikut di **Vercel Project → Settings → Environment Variables**:
  - `APP_KEY` (nilai `base64:...` dari `php artisan key:generate --show`)
  - `DB_CONNECTION=mysql`, `DB_HOST`, `DB_PORT`, `DB_DATABASE`, `DB_USERNAME`, `DB_PASSWORD` (MySQL Cloud seperti TiDB Cloud / Aiven)
  - Untuk produksi penuh dengan upload file lokal dan `queue:work` permanen, disarankan menggunakan **VPS (Ubuntu + Nginx + PHP 8.3 + MySQL + Supervisor)** atau **Laravel Cloud / Railway**.

---

## Tips Performa di Windows / Laragon

Agar perpindahan halaman terasa instan (~40–60ms TTFB), aktifkan **PHP OPcache** di `php.ini` Laragon Anda:
```ini
zend_extension=opcache
opcache.enable=1
```
Lalu restart layanan Nginx/Apache di Laragon.

---

## Pengujian & Kualitas Kode

```powershell
# Jalankan seluruh PHPUnit test (Unit & Feature)
php artisan test

# Build produksi Vite
npm run build
```

---

## Struktur Direktori Utama

```text
app/
├── Http/
│   ├── Controllers/
│   │   ├── Admin/        # Dashboard, Kecamatan, Desa, Aset, Import, Maintenance, Aspirasi, Report, User, MailSetting, AuditLog
│   │   └── Portal/       # Peta, Statistik, Laporan, Aspirasi
│   ├── Middleware/       # HandleInertiaRequests, EnsureUserHasRole
│   └── Requests/         # FormRequest validators
├── Jobs/                 # SendAspirasiNotificationJob
├── Models/               # Kecamatan, Desa, Aset, AsetMaintenance, Aspirasi, AspirasiHistory, ActivityLog, MailSetting, MailTemplate, User
└── Services/             # AsetStatisticsService, AdminReportService, CaptchaService, MailConfigService, ActivityLogger
public/
├── geojson/              # cianjur-kecamatan.geojson
├── favicon.ico / .svg
resources/js/
├── components/sibkat/    # MapPicker, ChartCanvas, GlobalProgressBar, EvidencePreviewModal, ConfirmDeleteDialog
├── layouts/              # portal-layout.tsx, app-layout.tsx
└── pages/
    ├── portal/           # peta.tsx, statistik.tsx, laporan.tsx, aspirasi.tsx
    ├── admin/            # kecamatans, desas, asets, maintenances, aspirasis, reports, users, mail-settings, audit-logs
    └── auth/             # login.tsx
```
