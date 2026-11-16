export function renderDonutChart(pokok, bunga) {
  const total = pokok + bunga;
  const persenPokok = total > 0 ? Math.round((pokok / total) * 100) : 50;
  const persenBunga = 100 - persenPokok;

  const radius = 58;
  const keliling = 2 * Math.PI * radius;
  // Offset bunga mulai dari 90 derajat (atas)
  const offsetPokok = keliling * (100 - persenPokok) / 100;
  const offsetBunga = kelilling * persenBunga / 100;

  const svgContainer = document.getElementById("donutChartBox");
  svgContainer.innerHTML = `
    <svg width="160" height="160" viewBox="0 0 160 160">
      <!-- Lingkaran Dasar (Provide context background) -->
      <circle cx="80" cy="80" r="${radius}" fill="none" stroke="#e2e8f0" stroke-width="16" stroke-linecap="round"/>
      
      <!-- Lingkaran Pokok Pinjaman - Animasi reveal -->
      <circle cx="80" cy="80" r="${radius}" fill="none" stroke="#a855f7" stroke-width="16"
        stroke-dasharray="${keliling}"
        stroke-dashoffset="${offsetPokok}"
        stroke-linecap="round"
        transform="rotate(-90 80 80)"
        style="transition: stroke-dashoffset 0.8s cubic-bezier(0.4, 0, 0.2, 1);"
      />
      
      <!-- Lingkaran Bunga - Animasi reveal -->
      <circle cx="80" cy="80" r="${radius}" fill="none" stroke="#f472b6" stroke-width="16"
        stroke-dasharray="${keliling}"
        stroke-dashoffset="${offsetBunga}"
        stroke-linecap="round"
        transform="rotate(-90 80 80)"
        style="transition: stroke-dashoffset 0.8s cubic-bezier(0.4, 0, 0.2, 1) 0.1s;"
      />

      <!-- Teks Persentase Pokok -->
      <text x="80" y="72" text-anchor="middle" fill="#2d1b4e" font-size="22" font-weight="700">
        ${persenPokok}%
      </text>

      <!-- Label Pokok -->
      <text x="80" y="92" text-anchor="middle" fill="#6a4c9c" font-size="10" font-weight="500">
        POKOK
      </text>

      <!-- Teks Persentase Bunga -->
      <text x="80" y="110" text-anchor="middle" fill="#2d1b4e" font-size="16" font-weight="600">
        ${persenBunga}%
      </text>

      <!-- Label Bunga -->
      <text x="80" y="130" text-anchor="middle" fill="#6a4c9c" font-size="10" font-weight="500">
        BUNGA
      </text>
    </svg>
  `;
}