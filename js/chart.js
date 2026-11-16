// Batang pembagian pokok vs bunga (bidang datar, bukan donat)
export function renderBar(pokok, bunga) {
  const total = pokok + bunga;
  const persenPokok = total > 0 ? Math.round((pokok / total) * 100) : 0;
  const persenBunga = total > 0 ? 100 - persenPokok : 0;

  const set = (id, persen) => {
    const el = document.getElementById(id);
    el.style.flexGrow = persen;
    el.textContent = persen >= 8 ? persen + "%" : "";
  };
  set("segPokok", persenPokok);
  set("segBunga", persenBunga);

  return { persenPokok, persenBunga };
}
