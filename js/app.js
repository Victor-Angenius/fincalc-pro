import { renderBar } from './chart.js';

const $ = (id) => document.getElementById(id);

const fmtAngka = (n) => Math.round(n).toLocaleString('id-ID');
const formatIDR = (n) => 'Rp ' + fmtAngka(n);
const fmtDesimal = (n) => String(n).replace('.', ',');
const ambilAngka = (s) => Number(String(s).replace(/\D/g, '')) || 0;
const ambilDesimal = (s) => parseFloat(String(s).replace(',', '.')) || 0;
const esc = (t) => String(t).replace(/[&<>"']/g, (c) =>
  ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

const elNama = $('namaKlien');
const elHarga = $('hargaProperti');
const elDp = $('uangMuka');
const elBunga = $('sukuBunga');
const elTenor = $('tenorTahun');
const sliderDp = $('sliderDp');
const sliderBunga = $('sliderBunga');
const sliderTenor = $('sliderTenor');
const btn = $('btnSimpan');
const statusMsg = $('statusMsg');

let menyimpan = false;

const kolomError = {
  harga: ['errHarga', 'boxHarga', elHarga],
  dp: ['errDp', 'boxDp', elDp],
  bunga: ['errBunga', 'boxBunga', elBunga],
  tenor: ['errTenor', 'boxTenor', elTenor]
};

// Format ribuan saat mengetik, posisi kursor tetap
function formatRupiahInput(el) {
  const pos = el.selectionStart ?? el.value.length;
  const digitSebelum = el.value.slice(0, pos).replace(/\D/g, '').length;
  const angka = ambilAngka(el.value.slice(0, 13 + 5));
  el.value = angka ? fmtAngka(angka) : '';
  let i = 0, hitung = 0;
  while (i < el.value.length && hitung < digitSebelum) {
    if (/\d/.test(el.value[i])) hitung++;
    i++;
  }
  el.setSelectionRange(i, i);
}

function baca() {
  return {
    harga: ambilAngka(elHarga.value),
    dp: ambilAngka(elDp.value),
    bunga: ambilDesimal(elBunga.value),
    tenor: parseInt(elTenor.value, 10) || 0
  };
}

function cek(s) {
  const e = {};
  if (s.harga <= 0) e.harga = 'Isi harga jual lebih dari Rp 0.';
  if (s.harga > 0 && s.dp >= s.harga) e.dp = 'DP harus lebih kecil dari harga jual.';
  if (s.bunga <= 0) e.bunga = 'Isi bunga lebih dari 0%.';
  if (s.tenor < 1) e.tenor = 'Isi tenor minimal 1 tahun.';
  return e;
}

function hitung({ harga, dp, bunga, tenor }) {
  const pokok = harga - dp;
  const r = bunga / 100 / 12;
  const n = tenor * 12;
  const faktor = Math.pow(1 + r, n);
  const cicilan = (pokok * r * faktor) / (faktor - 1);
  const total = cicilan * n;
  return { pokok, cicilan, total, totalBunga: total - pokok };
}

function tampilkanError(err) {
  for (const [kunci, [idErr, idBox, input]] of Object.entries(kolomError)) {
    $(idErr).textContent = err[kunci] || '';
    $(idBox).classList.toggle('salah', Boolean(err[kunci]));
    input.setAttribute('aria-invalid', err[kunci] ? 'true' : 'false');
  }
}

function render() {
  const s = baca();
  const err = cek(s);
  const valid = Object.keys(err).length === 0;
  tampilkanError(err);

  const persenDp = s.harga > 0 ? Math.min(100, (s.dp / s.harga) * 100) : 0;
  $('badgeDp').textContent = fmtDesimal(Math.round(persenDp * 10) / 10) + '% dari harga';

  // Slider ikut input angka, kecuali sedang digeser
  if (document.activeElement !== sliderDp) sliderDp.value = Math.round(persenDp);
  if (document.activeElement !== sliderBunga) sliderBunga.value = s.bunga;
  if (document.activeElement !== sliderTenor) sliderTenor.value = s.tenor;

  btn.disabled = !valid || menyimpan;

  if (!valid) {
    $('displayCicilan').textContent = '0';
    $('displayDurasi').textContent = 'Lengkapi data simulasi dulu.';
    $('displayPokok').textContent = $('displayBunga').textContent = $('displayTotal').textContent = 'Rp 0';
    renderBar(0, 0);
    return;
  }

  const h = hitung(s);
  $('displayCicilan').textContent = fmtAngka(h.cicilan);
  $('displayDurasi').textContent =
    `selama ${s.tenor} tahun, bunga ${fmtDesimal(s.bunga)}% per tahun`;
  $('displayPokok').textContent = formatIDR(h.pokok);
  $('displayBunga').textContent = formatIDR(h.totalBunga);
  $('displayTotal').textContent = formatIDR(h.total + s.dp);
  renderBar(h.pokok, h.totalBunga);
}

// Input angka
elHarga.addEventListener('input', () => { formatRupiahInput(elHarga); render(); });
elDp.addEventListener('input', () => { formatRupiahInput(elDp); render(); });
elBunga.addEventListener('input', () => {
  elBunga.value = elBunga.value.replace(/[^\d.,]/g, '').slice(0, 5);
  render();
});
elTenor.addEventListener('input', () => {
  elTenor.value = elTenor.value.replace(/\D/g, '').slice(0, 2);
  render();
});

// Slider
sliderDp.addEventListener('input', () => {
  const harga = ambilAngka(elHarga.value);
  const dp = Math.round((sliderDp.value / 100) * harga);
  elDp.value = dp ? fmtAngka(dp) : '0';
  render();
});
sliderBunga.addEventListener('input', () => {
  elBunga.value = fmtDesimal(sliderBunga.value);
  render();
});
sliderTenor.addEventListener('input', () => {
  elTenor.value = sliderTenor.value;
  render();
});

// Riwayat dari Cloudflare D1
let halamanRiwayat = 1;

async function muatRiwayat(halaman = 1) {
  const body = $('riwayatBody');
  const paging = $('paging');
  const kosong = (teks) => {
    body.innerHTML = `<tr><td colspan="4" class="kosong">${teks}</td></tr>`;
    paging.hidden = true;
  };
  try {
    const res = await fetch('/hitung?halaman=' + halaman);
    if (!res.ok) throw new Error('gagal');
    const { data, total, perHalaman } = await res.json();
    const totalHalaman = Math.max(1, Math.ceil(total / perHalaman));

    if (halaman > totalHalaman) return muatRiwayat(totalHalaman);
    if (!data.length) {
      kosong('Belum ada simulasi tersimpan. Isi data di atas, lalu klik Simpan simulasi.');
      return;
    }

    halamanRiwayat = halaman;
    body.innerHTML = data.map((item) => `
      <tr>
        <th scope="row">${esc(item.nama_klien)}</th>
        <td class="num">${formatIDR(item.pokok_pinjaman)}</td>
        <td class="num">${esc(item.tenor_tahun)} tahun</td>
        <td class="num cicilan-sel">${formatIDR(item.cicilan_bulanan)}</td>
      </tr>`).join('');

    paging.hidden = totalHalaman <= 1;
    $('infoHalaman').textContent = `Halaman ${halaman} dari ${totalHalaman}`;
    $('btnPrev').disabled = halaman <= 1;
    $('btnNext').disabled = halaman >= totalHalaman;
  } catch {
    kosong('Riwayat belum bisa dimuat. Coba muat ulang halaman.');
  }
}

$('btnPrev').addEventListener('click', () => muatRiwayat(halamanRiwayat - 1));
$('btnNext').addEventListener('click', () => muatRiwayat(halamanRiwayat + 1));

function setStatus(teks, kelas) {
  statusMsg.textContent = teks;
  statusMsg.className = 'status' + (kelas ? ' ' + kelas : '');
}

// Simpan ke server
$('formKpr').addEventListener('submit', async (e) => {
  e.preventDefault();
  const s = baca();
  if (Object.keys(cek(s)).length) return;

  menyimpan = true;
  btn.disabled = true;
  btn.textContent = 'Menyimpan…';
  setStatus('');

  try {
    const res = await fetch('/hitung', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        namaKlien: elNama.value.trim() || 'Rencana Properti',
        hargaProperti: s.harga,
        uangMuka: s.dp,
        sukuBunga: s.bunga,
        tenorTahun: s.tenor
      })
    });
    const data = await res.json().catch(() => ({}));
    if (!res.ok) throw new Error(data.error || 'Server menolak data.');
    setStatus('Simulasi tersimpan.', 'ok');
    muatRiwayat();
  } catch (err) {
    setStatus(
      err instanceof TypeError ? 'Tidak bisa terhubung ke server.' : 'Gagal menyimpan: ' + err.message,
      'gagal'
    );
  } finally {
    menyimpan = false;
    btn.textContent = 'Simpan simulasi';
    render();
  }
});

render();
muatRiwayat();
