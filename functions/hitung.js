export async function onRequestPost(context) {
  const body = await context.request.json();
  const namaKlien = body.namaKlien || "Rencana Properti";
  const harga = Number(body.hargaProperti);
  const dp = Number(body.uangMuka);
  const bungaTahunan = Number(body.sukuBunga);
  const tenorTahun = Number(body.tenorTahun);

  if (namaKlien.includes("<") || namaKlien.includes(">")) {
    return new Response(JSON.stringify({ error: "Karakter berbahaya terdeteksi." }), { status: 403 });
  }
  if (dp >= harga || harga <= 0 || tenorTahun <= 0 || bungaTahunan <= 0) {
    return new Response(JSON.stringify({ error: "Pastikan DP lebih kecil dari harga properti." }), { status: 400 });
  }

  const pokokPinjaman = harga - dp;
  const r = (bungaTahunan / 100) / 12;
  const n = tenorTahun * 12;
  const faktor = Math.pow(1 + r, n);
  const cicilanBulanan = (pokokPinjaman * r * faktor) / (faktor - 1);

  await context.env.KPR_DB.prepare(
    "INSERT INTO simulasi_kpr (nama_klien, pokok_pinjaman, tenor_tahun, cicilan_bulanan) VALUES (?, ?, ?, ?)"
  ).bind(namaKlien, pokokPinjaman, tenorTahun, Math.round(cicilanBulanan)).run();

  return new Response(JSON.stringify({ success: true }), {
    headers: { "content-type": "application/json;charset=UTF-8" }
  });
}

export async function onRequestGet(context) {
  const { results } = await context.env.KPR_DB.prepare(
    "SELECT * FROM simulasi_kpr ORDER BY id DESC LIMIT 6"
  ).all();

  return new Response(JSON.stringify(results), {
    headers: {
      "content-type": "application/json;charset=UTF-8",
      "Cache-Control": "public, max-age=10"
    }
  });
}
