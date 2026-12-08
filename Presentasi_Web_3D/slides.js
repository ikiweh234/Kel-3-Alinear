export const STATIONS = [
  {
    id: 'tim',
    shortLabel: '1. Tim',
    sceneMode: 'awal',
    boardPos: [2.75, 2.25, 0.0],
    boardRotY: -0.18,
    camera: { pos: [0.3, 2.65, 10.4], target: [0.25, 1.85, 0.4] },
    html: `
      <div class="board-head">
        <span class="board-kicker">Aljabar Linear &amp; Matriks: Kelas G / Kelompok 3</span>
        <span class="board-num">1 dari 5</span>
      </div>
      <h1 class="board-title">Analisis Biaya Perawatan Kendaraan Operasional</h1>
      <p class="board-lead">Pemodelan perkalian matriks, implementasi Python (NumPy), simulasi skenario kenaikan armada, dan rekomendasi anggaran pada tiga divisi.</p>
      <table class="board-roster">
        <thead>
          <tr><th>Anggota Kelompok</th><th style="text-align:right">NIM</th></tr>
        </thead>
        <tbody>
          <tr><td>Oktya Salsabella</td><td class="mono">257006111209</td></tr>
          <tr><td>Anisa Rahmawati</td><td class="mono">257006111199</td></tr>
          <tr><td>Fikka Aliysa Putri Taofik</td><td class="mono">257006111203</td></tr>
          <tr><td>Rizki Muhamad Awaludinsyah</td><td class="mono">257006111200</td></tr>
        </tbody>
      </table>
      <div class="board-note"><strong>Catatan:</strong> Data simulasi pembelajaran (bukan data aktual perusahaan). Seluruh biaya dalam satuan <strong>ribu rupiah</strong>. Gulir halaman atau klik area di bawah untuk berpindah stasiun.</div>
    `,
  },
  {
    id: 'data',
    shortLabel: '2. Data P, A, S',
    sceneMode: 'awal',
    boardPos: [-7.2, 2.55, -6.2],
    boardRotY: 0.25,
    camera: { pos: [-5.6, 3.3, 4.8], target: [-6.6, 1.8, -4.4] },
    html: `
      <div class="board-head">
        <span class="board-kicker">Progres 1: Data Awal Armada &amp; Tarif</span>
        <span class="board-num">2 dari 5</span>
      </div>
      <h2 class="board-title">Matriks P, A, dan Vektor Anggaran S</h2>
      <p class="board-lead">Tiga jenis kendaraan (Motor, Minibus, Pickup) tersebar pada Divisi 1–3 dengan tiga komponen biaya perawatan bulanan.</p>
      <div class="board-matrices">
        <div class="m-card">
          <div class="m-title">P (3×3) — Jumlah Kendaraan</div>
          <pre class="m-code">Div 1 : [ 10   5   5 ]
Div 2 : [ 15  10   5 ]
Div 3 : [  5  10  15 ]</pre>
        </div>
        <div class="m-card">
          <div class="m-title">A (3×3) — Tarif/Unit (ribu Rp)</div>
          <pre class="m-code">Motor   : [ 100  150   50 ]
Minibus : [ 250  400  150 ]
Pickup  : [ 400  600  250 ]</pre>
        </div>
        <div class="m-card full">
          <div class="m-title">S — Anggaran Tersedia per Komponen (ribu Rp)</div>
          <pre class="m-code">S = [ 20.000 (Jasa Servis),   29.000 (Suku Cadang),   12.000 (Oli &amp; Pelumas) ]</pre>
        </div>
      </div>
    `,
  },
  {
    id: 'matriks-k',
    shortLabel: '3. Matriks K',
    sceneMode: 'awal',
    boardPos: [11.2, 2.55, -4.4],
    boardRotY: -0.35,
    camera: { pos: [5.4, 3.3, 4.6], target: [8.4, 1.9, -3.8] },
    html: `
      <div class="board-head">
        <span class="board-kicker">Progres 2: Perkalian Matriks &amp; Evaluasi Awal</span>
        <span class="board-num">3 dari 5</span>
      </div>
      <h2 class="board-title">Biaya Per Divisi (K = P × A) &amp; Selisih (R)</h2>
      <p class="board-lead">Perkalian matriks menghasilkan rincian biaya tiap divisi. Penjumlahan kolom memberi total biaya T untuk diuji terhadap anggaran S.</p>
      <table class="board-table">
        <thead>
          <tr><th>Divisi / Ringkasan</th><th>Jasa Servis</th><th>Suku Cadang</th><th>Oli &amp; Pelumas</th></tr>
        </thead>
        <tbody>
          <tr><td>Divisi 1</td><td class="mono">4.250</td><td class="mono">6.500</td><td class="mono">2.500</td></tr>
          <tr><td>Divisi 2</td><td class="mono">6.000</td><td class="mono">9.250</td><td class="mono">3.500</td></tr>
          <tr><td>Divisi 3</td><td class="mono">9.000</td><td class="mono">13.750</td><td class="mono">5.500</td></tr>
          <tr><td>Total Biaya (T)</td><td class="mono">19.250</td><td class="mono">29.500</td><td class="mono">11.500</td></tr>
          <tr><td>Anggaran (S)</td><td class="mono">20.000</td><td class="mono">29.000</td><td class="mono">12.000</td></tr>
          <tr><td>Selisih (R = S − T)</td><td class="mono pos">+750</td><td class="mono neg">−500</td><td class="mono pos">+500</td></tr>
        </tbody>
      </table>
      <div class="board-note"><strong>Temuan Awal:</strong> Komponen <strong>Suku Cadang</strong> sudah defisit <strong>Rp 500.000</strong> pada kondisi awal.</div>
    `,
  },
  {
    id: 'skenario',
    shortLabel: '4. Skenario +20%',
    sceneMode: 'skenario',
    boardPos: [11.2, 2.55, -4.4],
    boardRotY: -0.35,
    camera: { pos: [3.6, 3.6, 5.2], target: [7.8, 1.9, -3.6] },
    html: `
      <div class="board-head">
        <span class="board-kicker">Progres 3: Python NumPy &amp; Skenario Divisi 2 +20%</span>
        <span class="board-num">4 dari 5</span>
      </div>
      <h2 class="board-title">Simulasi Kenaikan Armada Divisi 2</h2>
      <p class="board-lead">Armada Divisi 2 naik 20% dari [15, 10, 5] menjadi [18, 12, 6]. Seluruh hitungan diverifikasi dengan <code>assert</code> terhadap hitungan manual.</p>
      <div class="board-actions">
        <button type="button" class="board-btn is-active" data-sim="skenario">Skenario +20% (T')</button>
        <button type="button" class="board-btn" data-sim="awal">Kondisi Awal (T)</button>
      </div>
      <table class="board-table">
        <thead>
          <tr><th>Komponen</th><th>T' Baru</th><th>Δ Biaya</th><th>Selisih R'</th></tr>
        </thead>
        <tbody>
          <tr><td>Jasa Servis</td><td class="mono">20.450</td><td class="mono">+1.200</td><td class="mono neg">−450</td></tr>
          <tr><td>Suku Cadang</td><td class="mono">31.350</td><td class="mono">+1.850</td><td class="mono neg">−2.350</td></tr>
          <tr><td>Oli &amp; Pelumas</td><td class="mono">12.200</td><td class="mono">+700</td><td class="mono neg">−200</td></tr>
        </tbody>
      </table>
      <div class="board-note"><strong>Validasi Python:</strong> <code>03_progres_3_lengkap.py</code> lolos seluruh <code>assert</code>. Kekurangan anggaran total mencapai <strong>3.000 ribu rupiah (Rp 3.000.000)</strong>.</div>
    `,
  },
  {
    id: 'rekomendasi',
    shortLabel: '5. Rekomendasi',
    sceneMode: 'rekomendasi',
    boardPos: [2.75, 2.25, 0.0],
    boardRotY: -0.18,
    camera: { pos: [0.2, 3.8, 11.8], target: [0.35, 1.7, -1.0] },
    html: `
      <div class="board-head">
        <span class="board-kicker">Progres 4: Rekomendasi Otomatis &amp; Penutup</span>
        <span class="board-num">5 dari 5</span>
      </div>
      <h2 class="board-title">Rekomendasi Tambahan &amp; Anggaran Alternatif</h2>
      <p class="board-lead">Skrip <code>04_progres_4_visualisasi.py</code> menghitung kebutuhan tambahan minimum otomatis dengan <code>np.maximum(0, -R_baru)</code>.</p>
      <table class="board-table">
        <thead>
          <tr><th>Komponen</th><th>Tambahan Min.</th><th>Anggaran Uji S_uji</th><th>Surplus Baru</th></tr>
        </thead>
        <tbody>
          <tr><td>Jasa Servis</td><td class="mono">450</td><td class="mono">21.000</td><td class="mono pos">+550</td></tr>
          <tr><td>Suku Cadang</td><td class="mono">2.350</td><td class="mono">32.000</td><td class="mono pos">+650</td></tr>
          <tr><td>Oli &amp; Pelumas</td><td class="mono">200</td><td class="mono">12.500</td><td class="mono pos">+300</td></tr>
        </tbody>
      </table>
      <div class="board-note"><strong>Kesimpulan:</strong> Tambahan minimum <strong>Rp 3.000.000</strong> menutup seluruh defisit skenario, sedangkan <strong>S_uji = [21.000, 32.000, 12.500]</strong> memberi cadangan aman di semua komponen.</div>
    `,
  },
];
