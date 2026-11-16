import { renderDonutChart } from './chart.js';

const formatIDR = (num) => "Rp " + Math.round(num).toLocaleString("id-ID");

// DKV Color palette for dynamic theming
const colors = {
  purple: '#a855f7',
  pink: '#f472b6',
  teal: '#2dd4bf',
  gold: '#f59e0b'
};

// Sinkronisasi Slider dengan Input Angka secara Real-Time
const elHarga = document.getElementById("hargaProperti");
const elDp = document.getElementById("uangMuka");
const elBunga = document.getElementById("sukuBunga");
const elTenor = document.getElementById("tenorTahun");

// Status items
const badgeDp = document.getElementById("badgeDp");
const badgeBunga = document.getElementById("badgeBunga");
const badgeTenor = document.getElementById("badgeTenor");

// Preview elements
const displayCicilan = document.getElementById("displayCicilan");
const displayPokok = document.getElementById("displayPokok");
const displayBunga = document.getElementById("displayBunga");

// Font weight for DKV feel
document.documentElement.style.setProperty('--brand-purple', colors.purple);
document.documentElement.style.setProperty('--brand-pink', colors.pink);

function updatePreviewLokal() {
  const harga = parseFloat(elHarga.value) || 0;
  const dp = parseFloat(elDp.value) || 0;
  const bunga = parseFloat(elBunga.value) || 0;
  const tenor = parseInt(elTenor.value) || 1;

  // Update badges with DKV-style colors
  badgeDp.innerText = formatIDR(dp);
  badgeDp.style.color = colors.purple;
  badgeBunga.innerText = bunga + "% / thn";
  badgeBunga.style.color = colors.purple;
  badgeTenor.innerText = tenor + " Tahun";
  badgeTenor.style.color = colors.purple;

  if (harga > dp && bunga > 0) {
    const pokok = harga - dp;
    const r = (bunga / 100) / 12;
    const n = tenor * 12;
    const faktor = Math.pow(1 + r, n);
    const cicilan = (pokok * r * faktor) / (faktor - 1);
    const totalBayar = cicilan * n;
    const totalBunga = totalBayar - pokok;

    // Update metric displays with gradient-inspired styling
    displayCicilan.innerText = formatIDR(cicilan);
    displayCicilan.style.color = colors.purple;

    displayPokok.innerText = formatIDR(pokok);
    displayPokok.style.color = colors.teal;

    displayBunga.innerText = formatIDR(totalBunga);
    displayBunga.style.color = colors.pink;

    renderDonutChart(pokok, totalBunga);
  }
}

// Pasang event listener untuk interaksi mulus DKV
[elHarga, elDp, elBunga, elTenor].forEach(el => {
  el.addEventListener("input", updatePreviewLokal);
});

// Sinkronisasi slider DP dengan input DP - dengan animasi lancar
document.getElementById("sliderDp").addEventListener("input", (e) => {
  const harga = parseFloat(elHarga.value) || 500000000;
  elDp.value = Math.round((e.target.value / 100) * harga);
  updatePreviewLokal();
});

// Sinkronisasi slider bunga
document.getElementById("sliderBunga").addEventListener("input", (e) => {
  elBunga.value = e.target.value;
  updatePreviewLokal();
});

// Sinkronisasi slider tenor
document.getElementById("sliderTenor").addEventListener("input", (e) => {
  elTenor.value = e.target.value;
  updatePreviewLokal();
});

// Muat Riwayat dari Database Cloudflare D1
async function muatRiwayatD1() {
  try {
    const res = await fetch("/hitung");
    const data = await res.json();
    const grid = document.getElementById("historyGrid");

    if (!data || data.length === 0) {
      grid.innerHTML = "<p style='color: var(--text-secondary); font-size: 0.85rem; text-align: center; padding: 32px;'>Siapkan impian rumah Anda</p>";
      return;
    }

    grid.innerHTML = data.map(item => `
      <div class="history-tile">
        <h4>${item.nama_klien}</h4>
        <p>Pokok: ${formatIDR(item.pokok_pinjaman)} • Tenor ${item.tenor_tahun} Thn</p>
        <span class="tag-cicilan">${formatIDR(item.cicilan_bulanan)} / bln</span>
      </div>
    `).join("");
  } catch (err) {
    console.error(err);
  }
}

// Kirim & Simpan ke Server Cloudflare
document.getElementById("btnSimpan").addEventListener("click", async () => {
  const btn = document.getElementById("btnSimpan");
  const statusMsg = document.getElementById("statusMsg");

  btn.innerText = "Memproses di Edge Server...";
  statusMsg.innerText = "";

  const payload = {
    namaKlien: document.getElementById("namaKlien").value.trim() || "Rencana Properti",
    hargaProperti: parseFloat(elHarga.value),
    uangMuka: parseFloat(elDp.value),
    sukuBunga: parseFloat(elBunga.value),
    tenorTahun: parseInt(elTenor.value)
  };

  const res = await fetch("/hitung", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(payload)
  });

  const data = await res.json();
  btn.innerText = "Simpan Simulasi";

  if (!res.ok) {
    statusMsg.style.color = "#f472b6";
    statusMsg.innerText = "Error: " + data.error;
    return;
  }

  statusMsg.style.color = "#10b981";
  statusMsg.innerText = "Simulasi berhasil diverifikasi server dan disimpan ke database D1!";
  muatRiwayatD1();
});

// Jalankan saat halaman dibuka
updatePreviewLokal();
muatRiwayatD1();