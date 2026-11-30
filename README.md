# SIMGOS PPD (Permintaan Perubahan Data SIMGOS)

Web aplikasi frontend GitHub Pages dengan backend Google Apps Script API & Google Sheets untuk pengelolaan permintaan perubahan data SIMGOS RSUD Undata.

---

## Fitur Utama

1. **Portal Pemohon (User)**:
   - Form pengajuan perubahan data SIMRS dengan pilihan **Master Jenis Data**.
   - Terkoneksi dengan unit kerja / **Master Ruangan**.
   - Cetak surat resmi ber-Kop RSUD Undata dengan barcode digital pemohon & admin.
   - **Detail Lengkap Permintaan (Modal View)**: membandingkan data lama vs data baru, status, catatan admin, dan QR code verifikasi.

2. **Panel Admin SIMRS**:
   - **Dashboard Statistik**: total, menunggu, disetujui, selesai, ditolak, dan grafik per ruangan.
   - **Fitur 1: Master Ruangan**: kelola unit kerja & ruangan yang terhubung langsung ke dropdown akun pengguna.
   - **Fitur 2: Master Jenis Data**: kelola kategori data yang dapat diajukan perubahannya.
   - **Fitur 3: Detail Data (Tombol Detail 👁️)**: modal rincian data lengkap, pemohon, komparasi data, validasi TTE, serta tombol tindak lanjut.
   - **Fitur 4: Laporan Harian, Mingguan, dan Bulanan**:
     - Filter periode: Harian, Mingguan (7 hari), Bulanan, dan Rentang Tanggal bebas.
     - Filter Ruangan, Jenis Data, dan Status.
     - Ringkasan KPI dan tabel rekapitulasi per ruangan.
     - **Cetak Laporan Resmi**: format siap cetak A4 bertanda tangan Penanggung Jawab SIMRS.
     - **Ekspor Excel / CSV**: unduh data laporan rapi dalam format CSV UTF-8.
   - **Manajemen User**: kelola akun user & admin terintegrasi Master Ruangan.

3. **Verifikasi QR Code**:
   - Validasi keaslian dokumen surat melalui halaman `verify.html`.

---

## Struktur File

- `index.html` : Halaman portal pemohon (User)
- `admin.html` : Halaman dashboard, master, dan laporan admin SIMRS
- `verify.html`: Halaman verifikasi scan QR dokumen
- `config.js`  : Konfigurasi URL Google Apps Script (`API_URL`)
- `Code.gs`    : Kode Apps Script (Backend API `doPost` / `doGet`)
