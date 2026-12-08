const SCRIPTS = [
  {
    id: '01',
    name: '01_perhitungan_dasar.py',
    needsMatplotlib: false,
    code: `import numpy as np

# Data jumlah kendaraan per divisi
# baris = Divisi 1, 2, 3; kolom = sepeda motor, mobil minibus, truk pickup
P = np.array([
    [10,  5,  5],
    [15, 10,  5],
    [ 5, 10, 15]
])

# Biaya perawatan per unit per bulan (satuan: ribu rupiah)
# baris = jenis kendaraan; kolom = jasa servis, suku cadang, oli & pelumas
A = np.array([
    [100, 150,  50],
    [250, 400, 150],
    [400, 600, 250]
])

# Anggaran perawatan bulanan (satuan: ribu rupiah)
S = np.array([20000, 29000, 12000])

# Perhitungan biaya perawatan
K = P @ A

# Total tiap komponen biaya dan pemeriksaan anggaran
total = K.sum(axis=0)
selisih = S - total

print("Biaya perawatan per divisi (K):")
print(K)
print("Total biaya per komponen:", total)
print("Selisih anggaran (S - total):", selisih)`,
  },
  {
    id: '02',
    name: '02_pengembangan.py',
    needsMatplotlib: false,
    code: `import numpy as np

# --- Kode dasar dari 01_perhitungan_dasar.py ---
P = np.array([[10, 5, 5], [15, 10, 5], [5, 10, 15]])
A = np.array([[100, 150, 50], [250, 400, 150], [400, 600, 250]])
S = np.array([20000, 29000, 12000])
K = P @ A
total = K.sum(axis=0)
selisih = S - total

# --- Validasi data sebelum simulasi ---
if P.shape[1] != A.shape[0]:
    raise ValueError("Ukuran matriks tidak sesuai")
if np.any(P < 0) or np.any(A < 0) or np.any(S < 0):
    raise ValueError("Data tidak boleh negatif")

# --- Skenario: jumlah kendaraan Divisi 2 naik 20% ---
P_baru = P.copy()
P_baru[1] = np.rint(P_baru[1] * 1.20).astype(int)
K_baru = P_baru @ A
total_baru = K_baru.sum(axis=0)
selisih_baru = S - total_baru
tambahan = total_baru - total
kekurangan = np.maximum(-selisih_baru, 0)

print("SKENARIO DIVISI 2 NAIK 20%")
print("Matriks P baru:\\n", P_baru)
print("Biaya baru (K'):\\n", K_baru)
print("Total baru:", total_baru)
print("Tambahan biaya:", tambahan)
print("Selisih anggaran baru:", selisih_baru)
print("Tambahan anggaran minimal:", kekurangan)

# --- Validasi terhadap hasil manual Progres 2 ---
manual_awal = np.array([19250, 29500, 11500])
manual_baru = np.array([20450, 31350, 12200])
assert np.array_equal(total, manual_awal)
assert np.array_equal(total_baru, manual_baru)
assert np.array_equal(tambahan, np.array([1200, 1850, 700]))
assert int(kekurangan.sum()) == 3000
print("VALIDASI: hasil sesuai perhitungan manual Progres 2")

# --- Pengujian anggaran alternatif ---
S_uji = np.array([21000, 32000, 12500])
print("Selisih dengan anggaran alternatif:", S_uji - total_baru)`,
  },
  {
    id: '03',
    name: '03_progres_3_lengkap.py',
    needsMatplotlib: false,
    code: `import numpy as np

P = np.array([
    [10,  5,  5],
    [15, 10,  5],
    [ 5, 10, 15]
])

A = np.array([
    [100, 150,  50],
    [250, 400, 150],
    [400, 600, 250]
])

S = np.array([20000, 29000, 12000])

# BAGIAN C - IMPLEMENTASI DASAR
K = P @ A
total = K.sum(axis=0)
selisih = S - total

print("Bagian C - Implementasi Dasar")
print("Biaya perawatan per divisi (K):")
print(K)
print("Total biaya per komponen:", total)
print("Selisih anggaran (S - total):", selisih)

# BAGIAN D - PENGEMBANGAN
if P.shape[1] != A.shape[0]:
    raise ValueError("Ukuran matriks tidak sesuai")
if np.any(P < 0) or np.any(A < 0) or np.any(S < 0):
    raise ValueError("Data tidak boleh negatif")

P_baru = P.copy()
P_baru[1] = np.rint(P_baru[1] * 1.20).astype(int)
K_baru = P_baru @ A
total_baru = K_baru.sum(axis=0)
selisih_baru = S - total_baru
tambahan = total_baru - total
kekurangan = np.maximum(-selisih_baru, 0)

print("\\nBagian D - Pengembangan")
print("\\nSKENARIO DIVISI 2 NAIK 20%")
print("Matriks P baru:\\n", P_baru)
print("Biaya baru (K'):\\n", K_baru)
print("Total baru:", total_baru)
print("Tambahan biaya:", tambahan)
print("Selisih anggaran baru:", selisih_baru)
print("Tambahan anggaran minimal:", kekurangan)

manual_awal = np.array([19250, 29500, 11500])
manual_baru = np.array([20450, 31350, 12200])
assert np.array_equal(total, manual_awal)
assert np.array_equal(total_baru, manual_baru)
assert np.array_equal(tambahan, np.array([1200, 1850, 700]))
assert int(kekurangan.sum()) == 3000
print("VALIDASI: hasil sesuai perhitungan manual Progres 2")

S_uji = np.array([21000, 32000, 12500])
print("Selisih dengan anggaran alternatif:", S_uji - total_baru)

print("\\nRINGKASAN PROGRES 3")
print("Total awal T         :", total)
print("Total skenario T'    :", total_baru)
print("Tambahan anggaran    :", kekurangan, "= 3000 ribu rupiah (Rp 3.000.000)")`,
  },
  {
    id: '04',
    name: '04_progres_4_visualisasi.py',
    needsMatplotlib: true,
    code: `from pathlib import Path
import matplotlib
matplotlib.use("Agg")
import matplotlib.pyplot as plt
import numpy as np

OUT = Path("/tmp/Visualisasi")
OUT.mkdir(exist_ok=True)

P = np.array([[10, 5, 5], [15, 10, 5], [5, 10, 15]])
A = np.array([[100, 150, 50], [250, 400, 150], [400, 600, 250]])
S = np.array([20000, 29000, 12000])

K = P @ A
T = K.sum(axis=0)
R = S - T

P_baru = P.copy()
P_baru[1] = np.rint(P_baru[1] * 1.20).astype(int)
T_baru = (P_baru @ A).sum(axis=0)
R_baru = S - T_baru
rekomendasi = np.maximum(0, -R_baru)

assert np.array_equal(T, np.array([19250, 29500, 11500]))
assert np.array_equal(T_baru, np.array([20450, 31350, 12200]))
assert int(rekomendasi.sum()) == 3000

print("PROGRES 4 - VISUALISASI DAN REKOMENDASI")
print("Total awal T          :", T.tolist())
print("Total skenario T'     :", T_baru.tolist())
print("Selisih awal R        :", R.tolist())
print("Selisih skenario R'   :", R_baru.tolist())
print("Rekomendasi tambahan  :", rekomendasi.tolist(), "= 3000 ribu rupiah (Rp 3.000.000)")
print("VALIDASI: angka konsisten dengan Progres 1-3")

plt.rcParams.update({"font.size": 9, "axes.edgecolor": "#9AA9BD"})
komponen = ["Jasa servis", "Suku cadang", "Oli & pelumas"]
x = np.arange(len(komponen))
lebar = 0.36

fig, ax = plt.subplots(figsize=(7.2, 3.8))
b1 = ax.bar(x - lebar / 2, T, lebar, label="Total biaya awal", color="#1F3A5F", edgecolor="#9AA9BD")
b2 = ax.bar(x + lebar / 2, S, lebar, label="Anggaran tersedia", color="#B8C4D4", edgecolor="#9AA9BD")
ax.set_ylabel("Ribu rupiah")
ax.set_title("Gambar 1. Total biaya awal dibanding anggaran per komponen")
ax.set_xticks(x); ax.set_xticklabels(komponen)
ax.legend(frameon=False, fontsize=8)
ax.grid(axis="y", color="#E8EEF6", linewidth=0.7); ax.set_axisbelow(True)
for b in list(b1) + list(b2):
    ax.text(b.get_x() + b.get_width() / 2, b.get_height() + 250, f"{int(b.get_height()):,}",
            ha="center", va="bottom", fontsize=7)
fig.tight_layout()
fig.savefig(OUT / "gambar1_biaya_vs_anggaran.png", dpi=150)
plt.close(fig)

fig, ax = plt.subplots(figsize=(7.2, 3.8))
b1 = ax.bar(x - lebar / 2, R, lebar, label="Selisih awal", color="#B8C4D4", edgecolor="#9AA9BD")
b2 = ax.bar(x + lebar / 2, R_baru, lebar, label="Selisih skenario +20%", color="#1F3A5F", edgecolor="#9AA9BD")
ax.axhline(0, color="#000000", linewidth=0.9)
ax.set_ylabel("Ribu rupiah")
ax.set_title("Gambar 2. Selisih anggaran: kondisi awal versus skenario Divisi 2 +20%")
ax.set_xticks(x); ax.set_xticklabels(komponen)
ax.legend(frameon=False, fontsize=8)
ax.grid(axis="y", color="#E8EEF6", linewidth=0.7); ax.set_axisbelow(True)
for bars in (b1, b2):
    for b in bars:
        y = b.get_height()
        ax.text(b.get_x() + b.get_width() / 2, y + (180 if y >= 0 else -380),
                f"{int(y):,}", ha="center", va="bottom" if y >= 0 else "top", fontsize=7)
fig.tight_layout()
fig.savefig(OUT / "gambar2_selisih_skenario.png", dpi=150)
plt.close(fig)`,
  },
];

const tabGroup = document.querySelector('#tab-group');
const editor = document.querySelector('#code-editor');
const filenameEl = document.querySelector('#editor-filename');
const statusEl = document.querySelector('#runtime-status');
const outEl = document.querySelector('#terminal-out');
const chartsEl = document.querySelector('#charts-wrap');
const execTimeEl = document.querySelector('#exec-time');
const btnRun = document.querySelector('#btn-run');
const btnReset = document.querySelector('#btn-reset');

let activeScript = SCRIPTS[2]; // Default: 03_progres_3_lengkap.py
let pyodide = null;
let matplotlibLoaded = false;

SCRIPTS.forEach((sc) => {
  const btn = document.createElement('button');
  btn.type = 'button';
  btn.className = 'tab-btn';
  btn.textContent = sc.name;
  btn.addEventListener('click', () => selectScript(sc));
  tabGroup.appendChild(btn);
});

function selectScript(sc) {
  activeScript = sc;
  filenameEl.textContent = sc.name;
  editor.value = sc.code;
  chartsEl.innerHTML = '';
  [...tabGroup.children].forEach((b, idx) => {
    b.classList.toggle('is-active', SCRIPTS[idx].id === sc.id);
  });
  if (pyodide) {
    runCurrentScript();
  }
}

btnReset.addEventListener('click', () => {
  editor.value = activeScript.code;
});

btnRun.addEventListener('click', () => runCurrentScript());

function errorSpan(text) {
  const span = document.createElement('span');
  span.className = 'terminal-err';
  span.textContent = text;
  return span;
}

async function initPython() {
  try {
    pyodide = await globalThis.loadPyodide();
    statusEl.textContent = 'Memuat NumPy...';
    await pyodide.loadPackage('numpy');
    statusEl.textContent = 'Python + NumPy Siap';
    statusEl.classList.add('is-ready');
    btnRun.disabled = false;
    await runCurrentScript();
  } catch (err) {
    statusEl.textContent = 'Gagal memuat Pyodide';
    outEl.innerHTML = `<span class="terminal-err">Gagal memuat runtime Python di browser: ${err.message}\nPastikan koneksi internet aktif untuk mengunduh Pyodide + NumPy.</span>`;
  }
}

async function runCurrentScript() {
  if (!pyodide) return;
  btnRun.disabled = true;
  chartsEl.innerHTML = '';
  outEl.textContent = `Menjalankan ${activeScript.name}...`;
  const t0 = performance.now();

  try {
    if (activeScript.needsMatplotlib && !matplotlibLoaded) {
      statusEl.textContent = 'Memuat Matplotlib...';
      await pyodide.loadPackage('matplotlib');
      matplotlibLoaded = true;
      statusEl.textContent = 'Python + NumPy + Matplotlib Siap';
    }

    // Capture stdout & stderr
    await pyodide.runPythonAsync(`
import sys, io
_buf_out = io.StringIO()
_buf_err = io.StringIO()
sys.stdout = _buf_out
sys.stderr = _buf_err
`);

    const userCode = editor.value;
    await pyodide.runPythonAsync(userCode);

    const stdout = await pyodide.runPythonAsync('_buf_out.getvalue()');
    const stderr = await pyodide.runPythonAsync('_buf_err.getvalue()');

    outEl.textContent = stdout || '(Selesai tanpa output)';
    if (stderr) {
      outEl.append('\n', errorSpan(stderr));
    }

    // Render any generated PNG charts in /tmp/Visualisasi
    if (activeScript.needsMatplotlib) {
      const imgsJson = await pyodide.runPythonAsync(`
import base64, json
from pathlib import Path
_imgs = []
_out_dir = Path("/tmp/Visualisasi")
if _out_dir.exists():
    for _p in sorted(_out_dir.glob("*.png")):
        _imgs.append({"name": _p.name, "b64": base64.b64encode(_p.read_bytes()).decode()})
json.dumps(_imgs)
`);
      const imgs = JSON.parse(imgsJson);
      imgs.forEach((item) => {
        const img = document.createElement('img');
        img.src = `data:image/png;base64,${item.b64}`;
        img.alt = item.name;
        chartsEl.appendChild(img);
      });
    }

    const elapsed = Math.round(performance.now() - t0);
    execTimeEl.textContent = `Selesai dalam ${elapsed} ms`;
  } catch (err) {
    outEl.replaceChildren(errorSpan(err.message));
    execTimeEl.textContent = 'Error';
  } finally {
    btnRun.disabled = false;
  }
}

selectScript(activeScript);
initPython();
