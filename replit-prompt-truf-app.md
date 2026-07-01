# Prompt untuk Replit — Truf Scoring App

> **Cara pakai:** Buka Replit, buat Repl baru (pilih template **React** atau biarkan Replit Agent pilih sendiri), lalu paste seluruh isi di bawah ini ke chat Replit Agent / Assistant.

---

Saya ingin membuat **mobile web app** untuk mencatat skor permainan kartu "Truf" (4 pemain, tanpa partner). Ini bukan game kartu digital — pemain main kartu fisik, app ini HANYA untuk input bid/trick dan menghitung skor otomatis.

**PENTING: ini WEB APP (dibuka lewat browser HP, lalu di-install sebagai PWA), BUKAN native app.** Jangan gunakan React Native, Expo, atau library/API khusus native apapun. Semua harus jalan murni di browser mobile (Chrome/Safari) sebagai responsive web app.

## Tech stack yang diinginkan
- React (frontend), bisa pakai Vite.
- Tidak perlu backend/database — cukup state management di client. Gunakan **`localStorage`** (bukan `AsyncStorage` — itu untuk React Native, sedangkan ini web app) untuk:
  - Persist game yang sedang berjalan (supaya tidak hilang kalau refresh/HP terkunci).
  - Menyimpan **riwayat seluruh game yang sudah selesai** (untuk fitur leaderboard lintas-game, lihat bagian bawah).
- Mobile-first responsive design, karena akan dipakai di HP saat main.
- Ini adalah **PWA (Progressive Web App)** — sediakan `manifest.json` + service worker dasar supaya bisa di-"install" ke home screen.
- Desain colorful, tidak monoton, modern, mudah dipakai sambil main kartu (tombol besar, dropdown jelas).
- Semua input manual (kecuali nama pemain) HARUS pakai dropdown/select, TIDAK ADA free-text typing untuk angka.

## Struktur Navigasi
App menggunakan **3 tab utama** yang selalu bisa diakses selama game berjalan (misal bottom tab bar atau top tab bar, mobile-friendly):
1. **Game** — input ronde aktif + score ticker.
2. **History** — riwayat semua ronde + chart + best round highlight.
3. **Stats** — semua statistik termasuk streak, bid accuracy, leaderboard lintas-game, round timer.

(Halaman **Setup** nama pemain tampil sebelum 3 tab ini aktif, di awal game baru.)

## ATURAN LENGKAP GAME TRUF (WAJIB diikuti persis, jangan diubah/diasumsikan sendiri)

### Setup
- 52 kartu standar, tanpa joker. 13 kartu per pemain, tidak ada sisa.
- 4 pemain, tanpa partner — semua main sendiri-sendiri.
- Input nama 4 pemain di awal. Nama pertama yang diinput jadi dealer pertama (bebas pilih).
- Dealer ronde berikutnya = pemain dengan skor kumulatif TERENDAH setelah ronde sebelumnya. Kalau seri, lihat siapa yang bid-nya lebih rendah di ronde sebelumnya. Kalau masih seri, bebas pilih (app bisa tampilkan pilihan manual).

### Fase Bid (tiap awal ronde)
Bid dilakukan dengan kartu fisik (tertutup lalu dibuka bersamaan) — TAPI di app, yang diinput hanya **nilai angka bid** tiap pemain (dropdown 0-13), karena suit/pemenang ditentukan manual di dunia nyata oleh pemain.

- App tidak perlu tahu suit bid tiap pemain atau siapa pemenangnya. App hanya butuh: 4 angka bid.
- Setelah 4 angka bid diinput, app HARUS cek total:
  - **Jika total ≠ 13**: app otomatis tentukan **"Main Atas"** (jika total > 13) atau **"Main Bawah"** (jika total < 13). Lanjut ke input suit trump (lihat di bawah).
  - **Jika total = 13**: tampilkan pesan peringatan dengan teks PERSIS: **"CILOKO 13 MODYARRR KABEHHH DIAMPUTT!!"** (styling harus terasa seperti emergency warning — misal background merah/orange, animasi flash/shake). Setelah itu, app minta input ULANG 4 angka bid baru (karena di dunia nyata, pemenang bid sudah memutuskan naik/turun secara manual). Bid baru ini otomatis lagi ditentukan Main Atas (jika totalnya jadi >13) atau Main Bawah (jika totalnya jadi <13) — total baru TIDAK BOLEH 13 lagi (asumsikan user akan input dengan benar, tapi kalau mau aman, bisa validasi ulang).

- Setelah bid final (dan status Main Atas/Bawah diketahui), input **suit trump ronde ini** — dropdown dengan 5 opsi: **Sekop, Hati, Keriting, Wajik, No Truf**. Field ini HANYA untuk catatan histori (ditampilkan di tabel riwayat), TIDAK dipakai untuk kalkulasi skor apapun.

### Input Hasil Trick
Setelah bid & trump dicatat, baru main kartu fisik (tidak ada UI untuk ini). Di akhir ronde, input hasil:

- Untuk TIAP pemain, input via dropdown **selisih trick dari bid**, dengan opsi (urutan tampilan dari atas ke bawah, dari positif terbesar ke negatif terbesar): `+13, +12, +11, +10, +9, +8, +7, +6, +5, +4, +3, +2, +1, BOOK, -1, -2, -3, -4, -5, -6, -7, -8, -9, -10, -11, -12, -13`.
  - "BOOK" = selisih 0 (trick aktual = bid persis).
  - Trick aktual = bid pemain + nilai selisih yang dipilih.
- Setelah 4 nilai trick aktual dihitung dari dropdown, app HARUS validasi total trick ke-4 pemain = 13.
  - Jika TIDAK sama dengan 13: tampilkan pesan dengan teks PERSIS: **"NGITUNG YANG BENER WOYYYY!!"** (styling emergency warning juga), lalu minta input ulang ke-4 dropdown selisih trick dari awal.

### Formula Skor (per pemain, per ronde) — HARUS PERSIS seperti ini, jangan diubah:

```
bid = nilai bid pemain (setelah adjust kalau CILOKO 13)
trick = trick aktual pemain (dari bid + selisih dropdown)
diff = trick - bid

KASUS KHUSUS bid == 0:
  jika trick == 0  → skor = +5
  jika trick > 0   → skor = -(2*trick + 3)

KASUS bid > 0, Main Atas:
  jika trick == bid → skor = +bid          (ini disebut "Book")
  jika trick < bid  → skor = -2 * (bid - trick)
  jika trick > bid  → skor = -1 * (trick - bid)

KASUS bid > 0, Main Bawah (kebalikan dari Main Atas):
  jika trick == bid → skor = +bid          (tetap "Book")
  jika trick > bid  → skor = -2 * (trick - bid)
  jika trick < bid  → skor = -1 * (bid - trick)
```

- TIDAK ADA bonus untuk menang semua 13 trick ("sapu bersih").
- Skor ronde ditambahkan ke skor kumulatif tiap pemain (akumulasi terus dari ronde ke ronde).

### Kondisi Akhir Game
- Game SELESAI begitu ADA pemain dengan skor kumulatif **≥ +20 ATAU ≤ -20** (termasuk pas 20 atau -20, bukan harus lewat).
- Pemenang = pemain dengan skor kumulatif TERTINGGI saat game berakhir (bisa lebih dari satu pemain melewati ambang batas di ronde yang sama — yang skornya lebih tinggi yang menang).
- Setelah game selesai, tampilkan halaman/summary "Game Over" dengan nama pemenang dan skor final semua pemain, plus opsi "Main Lagi" (reset).
- **Saat game selesai, simpan game ini ke riwayat lintas-game di `localStorage`** (lihat fitur Multi-game Leaderboard di bawah) sebelum direset.

## Tampilan & Fitur yang Diperlukan

### 1. Halaman Setup
- Input 4 nama pemain (text input, ini SATU-SATUNYA input yang boleh free-text).
- Tombol "Mulai Game".

### 2. Tab "Game" — Input per Ronde

**a. Player Score Ticker (persistent mini-scoreboard)**
- Pinned di paling atas tab Game, SELALU terlihat (sticky/fixed position, tidak ikut scroll) — tidak perlu pindah ke tab History untuk lihat skor.
- Tampilkan 4 nama pemain + skor kumulatif mereka saat ini, dalam bentuk mini-card/pill yang ringkas (misal 4 kotak kecil berjajar, warna beda per pemain).
- Update otomatis live setiap kali ronde baru disubmit.

**b. Form Input Ronde**
- Tampilkan: nomor ronde saat ini, nama dealer ronde ini.
- Mini stopwatch/timer berjalan otomatis sejak form ronde ini muncul (lihat fitur Round Timer di Stats).
- Dropdown bid (0-13) untuk tiap 4 pemain.
- Logic CILOKO 13 seperti dijelaskan di atas.
- Dropdown trump suit (Sekop/Hati/Keriting/Wajik/No Truf) — 1 dropdown saja untuk ronde itu (bukan per pemain).
- Tampilkan label "Main Atas" atau "Main Bawah" otomatis (read-only, hasil kalkulasi).
- Dropdown selisih trick (-13 s/d +13, BOOK) untuk tiap 4 pemain.
- Logic validasi total trick =13 seperti dijelaskan di atas.
- Tombol "Submit Ronde" → hitung skor, update skor kumulatif & ticker, stop timer ronde ini, lanjut ke ronde berikutnya (atau tampilkan Game Over kalau ada yang sudah capai ambang batas).

**c. Round Edit (koreksi ronde sebelumnya)**
- Di tab Game (atau lewat tombol kecil "Edit Ronde Sebelumnya"), sediakan cara untuk membuka ULANG ronde mana pun yang sudah disubmit sebelumnya (pilih dari daftar nomor ronde) dan mengoreksi bid/trick-nya kalau ada salah input.
- Setelah ronde lama diedit dan disimpan ulang, app HARUS **re-kalkulasi seluruh skor kumulatif dari ronde yang diedit itu sampai ronde terakhir** (karena skor kumulatif berantai), lalu update ticker, chart, dan semua statistik yang terpengaruh.
- Re-validasi juga aturan CILOKO 13 dan total trick=13 untuk ronde yang diedit itu.
- Beri konfirmasi sebelum menyimpan perubahan (karena ini bisa mengubah status game-over kalau skor berubah drastis — misal kalau setelah edit, game ternyata seharusnya sudah selesai lebih awal atau belum selesai, app harus menyesuaikan).

**d. Score Update Notification (popup setelah submit ronde)**
- Setiap kali "Submit Ronde" ditekan dan berhasil (bukan kena warning CILOKO/NGITUNG), tampilkan **card animasi popup** (slide-in dari atas atau tengah) berjudul "Score Update" yang menunjukkan skor ronde tiap 4 pemain.
- Pemain yang dapat "Book" (trick==bid) ditandai dengan highlight **✓ BOOK** (misal badge hijau).
- Card ini **otomatis hilang setelah 3 detik** (auto-dismiss, dengan fade-out animation), atau bisa di-tap untuk tutup lebih cepat.

### 3. Tab "History"
- **Tabel** menampilkan history tiap ronde: nomor ronde, dealer, bid tiap pemain, trick tiap pemain, skor ronde tiap pemain, skor kumulatif tiap pemain, trump suit ronde itu, status Main Atas/Bawah, **durasi ronde** (dari Round Timer).
- Tiap baris ronde di tabel punya tombol kecil **"Edit"** yang membuka fitur Round Edit di atas.
- **Line chart** menunjukkan skor kumulatif tiap pemain (garis berbeda warna per pemain) dari ronde 1 sampai ronde terakhir yang sudah dimainkan. Pakai library chart (misal `recharts` atau `chart.js`).
- **Best Round Highlight**: untuk TIAP pemain, tandai secara visual (ikon 🏆 trophy + callout/border berbeda warna) ronde di mana pemain itu mencatat **skor ronde tertinggi** sepanjang game ini. Kalau satu pemain punya beberapa ronde dengan skor tertinggi yang sama, tandai semuanya.
- **Export/Backup**: tombol "Export / Share" yang men-generate:
  - Versi **teks** (ringkasan history + skor final, format rapi siap di-paste ke WhatsApp), dengan tombol "Copy to Clipboard" dan/atau native share (`navigator.share` kalau didukung browser).
  - Versi **gambar** (screenshot/snapshot dari tabel & chart, misal pakai library seperti `html2canvas`, lalu bisa di-download atau langsung dibagikan via share sheet HP).

### 4. Tab "Stats"
Hitung dan tampilkan otomatis berdasarkan seluruh histori game **yang sedang berjalan**:
- Total ronde yang sudah dimainkan.
- **Book Rate (%)** per pemain = (jumlah ronde dengan trick==bid) / (total ronde) × 100.
- Distribusi trump suit: berapa kali Sekop, Hati, Keriting, Wajik, dan No Truf jadi trump.
- Berapa kali Main Atas vs Main Bawah terjadi.
- Bid terbesar yang pernah terjadi, dan nama pemain yang melakukan bid itu.
- Bid terbesar yang BERHASIL "Book" (trick==bid), dan nama pemainnya.
- **"KING OF NGOCOK"**: nama pemain yang paling sering jadi dealer (TIDAK menghitung dealer ronde pertama, karena itu dipilih bebas bukan hasil "hukuman").
- Rata-rata selisih (trick - bid) per pemain (indikator akurasi/agresivitas bid).
- Jumlah ronde dengan bid=0 per pemain, dan berapa kali sukses dapat skor +5 dari bid=0 itu.
- Skor tertinggi dan terendah yang pernah didapat SATU pemain dalam SATU ronde (single round swing).
- Rata-rata nilai bid tertinggi per pemain (siapa yang paling sering bid agresif).
- "Comeback tracker": selisih skor terbesar yang berhasil dikejar oleh seorang pemain dari posisi skor terbawah ke posisi tertinggi dalam game yang sama.
- Jumlah ronde dengan trump = No Truf.
- Win-rate per posisi dealer: dari semua ronde di mana pemain X jadi dealer, berapa persen ronde itu pemain X juga berhasil "Book".

**Tambahan — Streak Indicator:**
- Untuk tiap pemain, hitung **longest BOOK streak** (rekor jumlah ronde "Book" berturut-turut terbanyak sepanjang game) dan **current active streak** (jumlah ronde Book berturut-turut yang masih berjalan sampai ronde terakhir).
- Pemain dengan current streak ≥ 2 diberi badge **🔥** di samping namanya (di Stats, dan idealnya juga di Player Score Ticker kalau memungkinkan).

**Tambahan — Bid Accuracy Stats:**
- Per pemain, hitung breakdown:
  - **Book Rate** (sudah ada di atas, tetap tampilkan di sini juga sebagai bagian dari accuracy breakdown).
  - **Over-bid tendency**: persentase ronde di mana trick aktual < bid (pemain "kelebihan pasang target").
  - **Under-bid tendency**: persentase ronde di mana trick aktual > bid (pemain "kurang pasang target" / terlalu konservatif).
- **"Best Bidder" crown 👑**: pemain dengan Book Rate tertinggi sepanjang game ini diberi badge crown di Stats.

**Tambahan — Round Timer Stats:**
- Tampilkan ronde **tercepat** dan **terlama** (durasi dari mulai form ronde dibuka sampai "Submit Ronde" ditekan), beserta nomor rondenya.
- Rata-rata durasi per ronde juga boleh ditampilkan sebagai bonus.

**Tambahan — Multi-Game Leaderboard 🏆 (lintas-game, persist di `localStorage`):**
- Setiap kali satu game selesai (skor kumulatif ada yang capai ≥20/≤-20), simpan ringkasan game itu (tanggal, nama 4 pemain, skor final masing-masing, siapa pemenangnya) ke `localStorage` sebagai riwayat permanen lintas-game.
- Sediakan section/halaman terpisah "Leaderboard" (bisa jadi sub-tab di dalam Stats, atau diakses dari halaman Setup) yang menampilkan, berdasarkan SEMUA game yang pernah disimpan:
  - **Total wins** per nama pemain (berapa kali nama itu jadi pemenang game, di game manapun).
  - **Total games played** per nama pemain.
  - **Average final score** per nama pemain (rata-rata skor akhir lintas semua game yang pernah dia ikuti).
  - Urutkan leaderboard berdasarkan total wins (descending) sebagai default.
- Sediakan juga tombol untuk **clear/reset riwayat leaderboard** kalau pemain mau mulai bersih (dengan konfirmasi sebelum menghapus).

## PWA / "Add to Home Screen"
- Sediakan banner/prompt di dalam app (misal muncul setelah beberapa detik pertama kali buka, atau ada tombol kecil permanen) yang **mengarahkan user cara install app ke home screen**:
  - Untuk Android/Chrome: bisa pakai event `beforeinstallprompt` untuk munculkan tombol "Install App" native kalau browser mendukung.
  - Untuk iOS/Safari (yang tidak mendukung `beforeinstallprompt`): tampilkan instruksi manual bergambar/teks: "Tap tombol Share → 'Add to Home Screen'".
- Banner ini boleh di-dismiss oleh user dan tidak muncul lagi terus-menerus (simpan status "sudah di-dismiss" di `localStorage`).

## Desain Visual
- Gunakan palet warna cerah dan kontras tinggi (misal kombinasi warna-warna vibrant: ungu, kuning, teal, coral) — hindari desain monoton/abu-abu/flat-default.
- Tombol besar dan jelas, mudah ditekan di mobile (minimum touch target 44px).
- Animasi sederhana untuk transisi antar ronde dan untuk pesan warning (CILOKO 13 dan NGITUNG YANG BENER) supaya terasa "emergency" — misal shake animation, warna flashing merah-orange.
- Animasi popup "Score Update" sebaiknya terasa cepat dan menyenangkan (slide + fade), kontras dengan animasi warning yang terasa "darurat".
- Pastikan layout responsive dan nyaman dipakai dalam mode portrait di HP.

Tolong bangun aplikasi ini step by step: mulai dari struktur project, lalu state management untuk game/round/player data (termasuk localStorage persistence untuk game aktif dan riwayat lintas-game), lalu komponen UI tiap tab (Game/History/Stats), lalu logic kalkulasi skor dan re-kalkulasi saat edit ronde, baru terakhir styling, chart, PWA setup, dan fitur export. Setelah selesai, jalankan dan test alurnya end-to-end (input nama → beberapa ronde dengan variasi kasus normal, CILOKO 13, dan validasi trick salah → coba edit salah satu ronde lama dan pastikan skor kumulatif & chart re-kalkulasi benar → cek semua statistik termasuk streak, bid accuracy, dan round timer muncul benar → cek game over trigger dengan benar dan tersimpan ke leaderboard → cek export ke teks/gambar berfungsi → cek PWA install prompt muncul).
