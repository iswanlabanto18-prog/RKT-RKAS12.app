# RKT Digital — SMA Negeri 14 Kota Tidore Kepulauan

Aplikasi manajemen **Lembar Rencana Kerja Tahunan (RKT)** berbasis Perencanaan Berbasis Data (PBD) dengan kerangka Identifikasi, Refleksi, Benahi (IRB), rekap kegiatan ARKAS, ekspor CSV, cetak dokumen resmi A4 lanskap, dan sinkronisasi Firebase Firestore.

## Menjalankan Secara Lokal

```bash
npm install
npm run dev
```

Aplikasi berjalan pada `http://localhost:3000`.

## Menyimpan ke GitHub

```bash
git init
git add .
git commit -m "Initial commit: RKT Digital SMAN 14 Kota Tidore Kepulauan"
git branch -M main
git remote add origin https://github.com/<username>/<nama-repo>.git
git push -u origin main
```

## Deploy ke Vercel

1. Buka [vercel.com](https://vercel.com) dan pilih **Add New Project**.
2. Impor repositori GitHub Anda.
3. Konfigurasi build otomatis terbaca dari `vercel.json`:
   - **Framework Preset**: `Vite`
   - **Build Command**: `npm run build`
   - **Output Directory**: `dist`
4. Klik **Deploy**.

### Penting: Aktifkan Domain Vercel di Firebase Authentication
Agar tombol **Masuk dengan Google** berfungsi pada domain hasil deploy Vercel:
1. Buka **Firebase Console** → **Authentication** → **Settings** → **Authorized domains**.
2. Tambahkan domain Vercel Anda (misalnya `nama-aplikasi.vercel.app` atau domain kustom Anda).
