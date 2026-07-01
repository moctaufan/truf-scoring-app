import React from 'react'

// Static reference content — the official rules for this Truf house-rule
// variant (see the `truf-rules` skill), plus a guide for how each rule maps
// to a screen/action in this app. Nothing here reads game state.
export default function RulesTab() {
  return (
    <div className="rules-tab">
      <section className="rules-section">
        <h3>🎴 Aturan Truf (4 Pemain, Tanpa Partner)</h3>
        <p>
          52 kartu standar (tanpa joker), 4 pemain main sendiri-sendiri (tidak ada partner). Setiap pemain
          dapat 13 kartu, tidak ada kartu sisa.
        </p>
      </section>

      <section className="rules-section">
        <h4>1. Dealer</h4>
        <ul>
          <li>Dealer pertama: bebas pilih (biasanya pemain pertama yang namanya diinput).</li>
          <li>
            Dealer ronde berikutnya: pemain dengan <b>skor kumulatif terendah</b> setelah ronde sebelumnya
            (jadi dealer itu "hukuman" giliran ngocok/bagi kartu).
          </li>
          <li>Kalau seri skor terendah → yang bid-nya lebih rendah di ronde sebelumnya jadi dealer.</li>
          <li>Masih seri juga → bebas pilih di antara yang seri.</li>
        </ul>
      </section>

      <section className="rules-section">
        <h4>2. Fase Bid (di meja, pakai kartu fisik)</h4>
        <p>
          Semua pemain bid bersamaan dengan menaruh <b>1 kartu</b> atau <b>2 kartu</b> tertutup, lalu dibuka
          bareng.
        </p>
        <ul>
          <li>
            <b>Bid 1 kartu</b>: suit kartu = calon trump ronde ini. Nilai bid dari rank kartu (A=1, 2-10
            sesuai angka, J/Q/K=0).
          </li>
          <li>
            <b>Bid 2 kartu</b>: nilai bid = jumlah rank kedua kartu, <b>minimal 7</b> (kalau kurang dari 7,
            bid tidak sah — semua pemain bid ulang dari awal tanpa kartu dikocok ulang). Suit sama → calon
            trump suit itu. Suit beda → jadi <b>"No Truf"</b>.
          </li>
          <li>Bid minimal 0, maksimal 13.</li>
        </ul>
      </section>

      <section className="rules-section">
        <h4>3. Penentuan Trump & Pemenang Bid</h4>
        <ul>
          <li>Pemenang bid = nilai bid tertinggi.</li>
          <li>
            Kalau nilai bid sama, menang berdasarkan ranking suit:{' '}
            <b>Sekop &gt; Hati &gt; Keriting &gt; Wajik &gt; No Truf</b>.
          </li>
          <li>Trump ronde ini = suit dari bid pemenang. Kalau pemenangnya "No Truf", ronde ini tanpa trump sama sekali.</li>
          <li>Trump ditentukan ulang setiap ronde, tidak tetap dari ronde sebelumnya.</li>
        </ul>
      </section>

      <section className="rules-section">
        <h4>4. Main Atas / Main Bawah & CILOKO 13</h4>
        <p>Jumlahkan ke-4 nilai bid pemain:</p>
        <ul>
          <li>Total &gt; 13 → <b>Main Atas</b></li>
          <li>Total &lt; 13 → <b>Main Bawah</b></li>
          <li>
            Total = 13 → <b>CILOKO 13</b>. Pemenang bid harus menaikkan (minimal +2 total, otomatis jadi
            Main Atas) atau menurunkan (minimal -2 total, dasar 0 per pemain, otomatis jadi Main Bawah)
            keempat bid secara rata. Trump & pemenang bid tidak berubah, hanya nilai bid yang diinput ulang.
          </li>
        </ul>
      </section>

      <section className="rules-section">
        <h4>5. Aturan Main Kartu</h4>
        <p className="rules-note">
          Bagian ini terjadi di meja dengan kartu fisik — aplikasi tidak butuh data ini, ditulis di sini
          hanya sebagai referensi aturan lengkap.
        </p>
        <ul>
          <li>Harus ikut suit yang dipimpin kalau masih punya kartu suit itu.</li>
          <li>
            Kalau tidak punya suit yang dipimpin, boleh buang kartu apa saja termasuk trump (trump menang
            lawan kartu bukan-trump) — kecuali ronde <b>No Truf</b>, trick dimenangkan murni oleh kartu
            tertinggi dari suit yang dipimpin.
          </li>
          <li>Trick pertama dipimpin oleh pemenang bid; trick selanjutnya dipimpin pemenang trick sebelumnya.</li>
        </ul>
      </section>

      <section className="rules-section">
        <h4>6. Rumus Skor (per pemain, per ronde)</h4>
        <p>
          <code>bid</code> = nilai bid pemain (setelah penyesuaian CILOKO 13 kalau ada). <code>trick</code> =
          jumlah trick yang didapat pemain itu.
        </p>
        <table className="data-table rules-table">
          <thead>
            <tr>
              <th>Kondisi</th>
              <th>Skor</th>
            </tr>
          </thead>
          <tbody>
            <tr>
              <td>bid = 0, trick = 0</td>
              <td>+5</td>
            </tr>
            <tr>
              <td>bid = 0, trick &gt; 0</td>
              <td>−(2 × trick + 3)</td>
            </tr>
            <tr>
              <td>bid &gt; 0, trick = bid ("Book")</td>
              <td>+bid</td>
            </tr>
            <tr>
              <td>Main Atas, trick &lt; bid</td>
              <td>−2 × (bid − trick)</td>
            </tr>
            <tr>
              <td>Main Atas, trick &gt; bid</td>
              <td>−1 × (trick − bid)</td>
            </tr>
            <tr>
              <td>Main Bawah, trick &gt; bid</td>
              <td>−2 × (trick − bid)</td>
            </tr>
            <tr>
              <td>Main Bawah, trick &lt; bid</td>
              <td>−1 × (bid − trick)</td>
            </tr>
          </tbody>
        </table>
        <p className="rules-note">Tidak ada bonus untuk menang semua 13 trick ("sapu bersih").</p>
      </section>

      <section className="rules-section">
        <h4>7. Akhir Game</h4>
        <ul>
          <li>Game selesai begitu ada pemain dengan skor kumulatif <b>≥ +20 atau ≤ -20</b>.</li>
          <li>Pemenang = skor kumulatif tertinggi saat game berakhir (meski negatif).</li>
        </ul>
      </section>

      <section className="rules-section">
        <h4>8. Istilah</h4>
        <ul>
          <li><b>CILOKO 13</b>: total bid ke-4 pemain pas 13.</li>
          <li><b>Book</b>: trick yang didapat persis sama dengan bid.</li>
          <li>
            <b>KING OF NGOCOK</b>: pemain yang paling sering jadi dealer sepanjang game (dealer ronde
            pertama tidak dihitung, karena itu dipilih bebas bukan "hukuman").
          </li>
        </ul>
      </section>

      <section className="rules-section rules-howto">
        <h3>📱 Cara Pakai Aplikasi Ini</h3>
        <p>
          Aturan di atas tetap dimainkan dengan kartu fisik di meja. Aplikasi ini <b>hanya mencatat hasil
          akhirnya</b> — tidak perlu input suit kartu bid atau simulasi jalannya trick.
        </p>
        <ol>
          <li>
            <b>Setup</b>: masukkan nama 4 pemain. Nama pertama otomatis jadi dealer ronde 1.
          </li>
          <li>
            <b>Tab Game → Input Bid</b>: setelah bid kartu fisik dibuka di meja, masukkan angka bid
            masing-masing pemain (0-13) di dropdown. Aplikasi otomatis menghitung Main Atas/Bawah dari
            total bid.
          </li>
          <li>
            <b>CILOKO 13</b>: kalau total bid pas 13, aplikasi menampilkan peringatan dan minta input ulang
            4 bid — sesuaikan dengan keputusan naik/turun yang sudah disepakati di meja.
          </li>
          <li>
            <b>Trump & Mode</b>: pilih suit trump ronde ini (atau "No Truf") dari dropdown — ini cuma
            catatan riwayat, tidak memengaruhi skor.
          </li>
          <li>
            <b>Input Hasil Trick</b>: setelah kartu dimainkan habis, untuk tiap pemain pilih{' '}
            <b>selisih trick terhadap bid</b> (BOOK = pas, atau +/- sekian). Aplikasi menghitung trick
            aktual dan otomatis validasi totalnya harus 13 (kalau salah, muncul peringatan "NGITUNG YANG
            BENER WOYYYY!!" dan input diulang).
          </li>
          <li>
            <b>Submit Ronde</b>: skor langsung dihitung pakai rumus di atas, muncul popup Score Update, dan
            dealer ronde berikutnya otomatis ditentukan.
          </li>
          <li>
            <b>Salah input?</b> Tombol <b>← Back</b> di tiap step bisa kembali ke langkah sebelumnya pada
            ronde yang sedang berjalan. Untuk ronde yang sudah ke-submit, buka tab <b>History</b> dan tekan{' '}
            <b>Edit</b> di baris rondenya.
          </li>
          <li>
            <b>Tab History</b>: lihat tabel semua ronde, grafik skor kumulatif, ronde terbaik tiap pemain
            (🏆), dan export riwayat ke teks/gambar.
          </li>
          <li>
            <b>Tab Stats</b>: lihat statistik permainan ini (book rate, streak, bid accuracy, dll), serta
            sub-tab <b>Leaderboard</b> untuk rekap menang-kalah lintas semua game yang pernah dimainkan di
            HP ini.
          </li>
          <li>
            <b>End Game & Restart</b>: kalau mau menyudahi game saat ini sebelum mencapai ambang ±20 (misal
            waktu sudah malam), tombol ini di tab Game akan menyimpan skor saat ini ke leaderboard dan
            langsung kembali ke halaman input nama pemain untuk game baru.
          </li>
        </ol>
      </section>
    </div>
  )
}
