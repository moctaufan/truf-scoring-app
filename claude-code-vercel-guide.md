# Build via Claude Code + Deploy via Vercel — Langkah Detail

Dokumen ini melengkapi `replit-prompt-truf-app.md` (yang isinya spek lengkap aplikasi) — gunakan isi file itu sebagai prompt yang sama, hanya beda platform eksekusinya.

---

## Bagian A — Build dengan Claude Code (di komputer lokal)

### A1. Install Claude Code (kalau belum)
```bash
npm install -g @anthropic-ai/claude-code
```
Butuh Node.js sudah terinstall (cek dengan `node -v`, minimal versi yang didukung Claude Code saat ini — cek `docs.claude.com` kalau ada error versi).

### A2. Buat folder project & masuk ke folder itu
```bash
mkdir truf-scoring-app
cd truf-scoring-app
```

### A3. Jalankan Claude Code
```bash
claude
```
Ini akan membuka sesi interaktif Claude Code di terminal, dengan akses ke folder `truf-scoring-app` ini.

### A4. Paste prompt
Di dalam sesi Claude Code yang terbuka, paste seluruh isi file `replit-prompt-truf-app.md` (spek lengkap rules + requirement app) sebagai pesan pertama. Tambahkan baris ini di paling atas sebelum paste:

```
Tolong buat project React baru (pakai Vite) di folder ini dari awal (npm init, install dependencies, dst), lalu build aplikasi berikut:

[paste seluruh isi replit-prompt-truf-app.md di sini]
```

Claude Code akan otomatis: `npm create vite@latest`, install dependencies (termasuk `recharts` untuk chart), buat semua file komponen, dan menjalankan dev server untuk testing.

### A5. Review & iterasi
- Setelah Claude Code selesai generate, jalankan lokal untuk cek:
  ```bash
  npm run dev
  ```
  Buka `http://localhost:5173` (atau port yang ditampilkan) di browser/HP (kalau di HP, pastikan satu jaringan WiFi dan akses lewat IP lokal komputer, atau pakai `--host` flag: `npm run dev -- --host`).
- Kalau ada bug atau bagian yang kurang sesuai (misal warna kurang colorful, dropdown kurang jelas), langsung minta revisi ke Claude Code di sesi yang sama, contoh:
  ```
  Warning "CILOKO 13" belum terasa urgent, tolong bikin lebih flashy dengan animasi shake dan warna merah-orange yang lebih kontras.
  ```
- Ulangi sampai puas.

### A6. Inisialisasi Git (kalau belum otomatis dilakukan Claude Code)
```bash
git init
git add .
git commit -m "Initial Truf scoring app"
```

---

## Bagian B — Deploy ke Vercel

Ada dua cara: lewat **GitHub** (lebih standar, recommended) atau langsung lewat **Vercel CLI** (lebih cepat, tanpa GitHub).

### Opsi B1 — Lewat GitHub (recommended)

**B1.1 — Push ke GitHub**
1. Buat repository baru di [github.com/new](https://github.com/new), misal nama `truf-scoring-app`. Jangan centang "Initialize with README" (karena sudah ada project lokal).
2. Hubungkan repo lokal ke GitHub:
   ```bash
   git remote add origin https://github.com/<username-kamu>/truf-scoring-app.git
   git branch -M main
   git push -u origin main
   ```

**B1.2 — Connect Vercel ke repo**
1. Buka [vercel.com](https://vercel.com), login/signup (bisa pakai akun GitHub langsung).
2. Klik **"Add New..." → "Project"**.
3. Pilih **"Import Git Repository"**, cari repo `truf-scoring-app`, klik **Import**.
4. Vercel akan otomatis deteksi ini project **Vite** — framework preset biasanya otomatis terisi "Vite". Kalau tidak otomatis, pilih manual:
   - **Build Command**: `npm run build`
   - **Output Directory**: `dist`
   - **Install Command**: `npm install`
5. Klik **Deploy**.
6. Tunggu proses build (biasanya 1-2 menit). Setelah selesai, Vercel kasih URL live (format `https://truf-scoring-app-xxxx.vercel.app`).

**B1.3 — Update berikutnya**
Setiap kali ada perubahan code (lokal atau lewat Claude Code lagi), tinggal:
```bash
git add .
git commit -m "Update fitur X"
git push
```
Vercel otomatis re-deploy setiap ada push ke branch `main`.

### Opsi B2 — Langsung lewat Vercel CLI (tanpa GitHub)

**B2.1 — Install Vercel CLI**
```bash
npm install -g vercel
```

**B2.2 — Login**
```bash
vercel login
```
Ikuti instruksi (biasanya verifikasi lewat email/browser).

**B2.3 — Deploy**
Dari dalam folder `truf-scoring-app`:
```bash
vercel
```
- Pertama kali jalan, akan ditanya beberapa pertanyaan setup (link ke project baru, nama project, dst) — jawab sesuai default kalau tidak yakin (biasanya cukup tekan Enter semua untuk default).
- Setelah selesai, akan keluar **Preview URL**.

**B2.4 — Deploy ke production**
```bash
vercel --prod
```
Ini deploy ke URL production (domain utama project tersebut).

**B2.5 — Update berikutnya**
Setiap ada perubahan code, ulangi:
```bash
vercel --prod
```

---

## Bagian C — Catatan Khusus untuk Fitur PWA & Fitur Baru (Round Edit, Export, Leaderboard)

Karena prompt app sudah diupdate dengan fitur PWA (Add to Home Screen), export ke gambar, dan localStorage untuk leaderboard lintas-game, ada beberapa hal teknis yang perlu diperhatikan saat testing & deploy:

- **PWA install prompt (`beforeinstallprompt`) baru jalan reliable di HTTPS.** Vercel otomatis kasih HTTPS di semua deployment (termasuk preview URL), jadi tidak perlu setup tambahan — tapi kalau testing di `npm run dev -- --host` (akses lewat IP lokal, biasanya HTTP), banner install mungkin TIDAK muncul. **Test fitur "Add to Home Screen" langsung di URL Vercel yang sudah live**, bukan di local dev server, supaya hasilnya akurat.
- **Service worker caching**: kalau Claude Code men-generate service worker untuk PWA, defaultnya service worker suka nge-cache versi lama app. Jadi setiap kali ada update/redeploy, kalau perubahan tidak langsung kelihatan di HP yang sudah pernah install app-nya, coba:
  - Hapus & install ulang dari home screen, ATAU
  - Minta Claude Code pastikan service worker pakai strategi cache-busting (misal versioning nama cache, atau `skipWaiting()`) supaya update otomatis ter-apply tanpa harus uninstall manual.
- **Export ke gambar (`html2canvas`) dan Web Share API (`navigator.share`)**: keduanya jalan murni di sisi browser, tidak butuh konfigurasi apapun di Vercel. Tapi `navigator.share` hanya didukung di browser mobile modern (Chrome/Safari terbaru) — kalau tidak didukung, app harus fallback ke "Copy to Clipboard" (ini sudah ada di spek prompt).
- **localStorage untuk leaderboard lintas-game**: data ini tersimpan per-browser/per-HP, BUKAN tersinkron antar device. Kalau 4 pemain pakai HP masing-masing, leaderboard yang muncul cuma riwayat dari HP yang dipakai untuk input skor (biasanya HP 1 orang yang jadi "scorer"). Ini sudah sesuai scope (no backend), tapi baik untuk diketahui supaya tidak salah ekspektasi soal sinkronisasi data.

---

## Bagian D — Pasca-Deploy

- Buka URL Vercel di HP, coba **"Add to Home Screen"** (di Chrome/Safari mobile) supaya app terasa seperti app native saat dipakai sambil main kartu.
- Kalau mau custom domain (misal `truf.namakamu.com`), bisa diatur di Vercel dashboard → Project → **Settings → Domains**.
- Karena app ini tidak pakai backend/database, **tidak ada server cost** — Vercel free tier (Hobby plan) sudah lebih dari cukup untuk app statis seperti ini.

---

## Bagian E — Catatan Tambahan

- Kalau di app ada fitur localStorage untuk menyimpan progress game (supaya tidak hilang kalau refresh), itu murni jalan di browser pemain masing-masing — tidak perlu setup apapun tambahan di Vercel.
- Kalau nanti mau tambah fitur multi-device sync (misal 4 pemain pakai HP masing-masing buat lihat skor real-time), itu butuh backend (misal Vercel Serverless Functions + database seperti Supabase/Vercel KV) — di luar scope spek saat ini, tapi bisa didiskusikan lebih lanjut kalau diperlukan.
