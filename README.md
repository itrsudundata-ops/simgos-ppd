# Sistem Permintaan Perubahan Data SIMGOS (RSUD Undata)

Aplikasi Web berbasis **Google Apps Script + Google Sheets** dengan pemisahan halaman untuk **User (Pemohon)** dan **Admin (SIMRS)**.

## Struktur File
- `Code.gs` — Backend Google Apps Script (routing `doGet`, autentikasi, cache `CacheService`, CRUD Google Sheets)
- `User.html` — Antarmuka khusus pemohon (buat permintaan, riwayat saya, cetak surat, ganti password)
- `Admin.html` — Antarmuka khusus admin SIMRS (dashboard, filter, proses status permintaan, manajemen user, cetak surat)
- `appsscript.json` — Manifest Google Apps Script (timezone `Asia/Makassar`, runtime `V8`)
- `.gitignore` — Mengabaikan `.clasp.json` dan file lokal saat upload ke GitHub

## Cara Pasang di Google Apps Script
1. Buka Google Sheets yang digunakan, lalu klik **Extensions → Apps Script**.
2. Buat/sesuaikan file berikut di editor Apps Script:
   - `Code.gs`
   - `User` (HTML) ← salin isi `User.html`
   - `Admin` (HTML) ← salin isi `Admin.html`
   - *(Opsional)* aktifkan tampilan `appsscript.json` di Project Settings lalu salin isinya.
3. Ganti `CFG.SALT` di `Code.gs` dengan kata rahasia Anda *(jangan ubah jika sudah ada user tersimpan di sheet `Users`)*.
4. Jalankan fungsi `setup` satu kali dari editor Apps Script untuk membuat sheet `Users` & `Requests` beserta akun default (`admin` / `admin123`).
5. Klik **Deploy → New deployment** (atau **Manage deployments → Edit → New version**) → pilih tipe **Web app** → Execute as **Me** → Who has access **Anyone**.

## URL Akses
- **Halaman User (Pemohon):** `https://script.google.com/macros/s/<DEPLOYMENT_ID>/exec`
- **Halaman Admin:** `https://script.google.com/macros/s/<DEPLOYMENT_ID>/exec?page=admin`
- **Verifikasi QR Surat:** `https://script.google.com/macros/s/<DEPLOYMENT_ID>/exec?page=verify&id=...&k=...`

## Cara Upload ke GitHub
Jalankan perintah berikut dari dalam folder `simgos-ppd`:

```bash
git init
git add .
git commit -m "Initial commit: separate User and Admin index for SIMGOS PPD"
git branch -M main
git remote add origin https://github.com/<username>/<nama-repo>.git
git push -u origin main
```
