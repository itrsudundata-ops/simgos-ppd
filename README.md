# Sistem Permintaan Perubahan Data SIMGOS (RSUD Undata)

Aplikasi Web berbasis **GitHub Pages (Frontend)** + **Google Apps Script & Google Sheets (Backend API)**.

## Struktur File
- `index.html` — Halaman **User / Pemohon** (akses langsung di root GitHub Pages `/`)
- `admin.html` — Halaman **Admin SIMRS** (akses di `/admin.html`)
- `verify.html` — Halaman verifikasi QR Code surat (`/verify.html`)
- `config.js` — Pengaturan URL Web App Google Apps Script (`API_URL`)
- `Code.gs` — Backend API Google Apps Script (`doPost` + `doGet`)
- `appsscript.json` — Manifest Google Apps Script (`Asia/Makassar`, runtime `V8`)

## Langkah Pemasangan

### 1. Pasang Backend di Google Apps Script
1. Buka Google Sheets yang digunakan → **Extensions → Apps Script**.
2. Ganti seluruh isi `Code.gs` dengan isi file `Code.gs` dari repo ini (hapus `Index.html` / `User.html` / `Admin.html` di editor Apps Script jika sudah tidak dipakai, karena frontend kini berjalan dari GitHub Pages).
3. Pastikan `CFG.SALT` di `Code.gs` sama dengan salt yang sudah Anda pakai (atau ganti jika masih baru).
4. Jalankan fungsi `setup` satu kali jika sheet `Users` & `Requests` belum ada.
5. Klik **Deploy → Manage deployments → Edit → New version → Deploy** *(Execute as: Me, Who has access: Anyone)*, lalu salin URL `/exec`.

### 2. Hubungkan URL API & Upload ke GitHub
1. Buka `config.js`, ganti `PASTE_DEPLOYMENT_ID_ANDA` dengan URL `/exec` Anda.
2. Push perubahan ke GitHub:
   ```bash
   git add .
   git commit -m "Use GitHub Pages frontend with Apps Script API"
   git push -u origin main
   ```

### 3. Aktifkan GitHub Pages
1. Buka repository Anda di GitHub → tab **Settings** → menu **Pages**.
2. Pada **Build and deployment → Source**, pilih **Deploy from a branch**.
3. Pada **Branch**, pilih **`main`** dan folder **`/ (root)`**, lalu klik **Save**.
4. Tunggu 1–2 menit hingga link GitHub Pages muncul.

## Link Akses
- **Link User (Pemohon):** `https://<username>.github.io/<nama-repo>/`
- **Link Admin (SIMRS):** `https://<username>.github.io/<nama-repo>/admin.html`
- **Link Verifikasi QR:** `https://<username>.github.io/<nama-repo>/verify.html`
