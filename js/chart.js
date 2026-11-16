export function renderDonutChart(pokok, bunga) {
  const total = pokok + bunga;
  const persenPokok = total > 0 ? Math.round((pokok / total) * 100) : 50;
  const persenBunga = 100 - persenPokok;

  const radius = 58;
  const keliling = 2 * Math.PI * radius;
  const offsetBunga = keliling - (persenBunga / 100) * keliling;

  const svgContainer = document.getElementById("donutChartBox");
  svgContainer.innerHTML = `
    <svg width="160" height="160" viewBox="0 0 160 160">
      <!-- Lingkaran Dasar (Pokok Pinjaman - Cyan) -->
      <circle cx="80" cy="80" r="${radius}" fill="transparent" stroke="#38bdf8" stroke-width="18" />
      <!-- Lingkaran Bunga (Total Bunga - Orange) -->
      <circle cx="80" cy="80" r="${radius}" fill="transparent" stroke="#f38020" stroke-width="18"
        stroke-dasharray="${keliling}"
        stroke-dashoffset="${offsetBunga}"
        stroke-linecap="round"
        transform="rotate(-90 80 80)"
        style="transition: stroke-dashoffset 0.6s ease;" />
      <text x="80" y="76" text-anchor="middle" fill="#f8fafc" font-size="18" font-weight="800">${persenPokok}%</text>
      <text x="80" y="95" text-anchor="middle" fill="#94a3b8" font-size="10" font-weight="600">POKOK</text>
    </svg>
  `;
}
