// Dessine les graphiques Chart.js à partir des données JSON de la page
const COLORS = ["#2b5cd9", "#e8833a", "#2fa37a", "#c0392b", "#8e44ad", "#16a5b8"];

JSON.parse(document.getElementById("charts-data").textContent).forEach((c) => {
  const multi = c.type === "doughnut";
  new Chart(document.getElementById(c.id), {
    type: c.type,
    data: {
      labels: c.labels,
      datasets: c.datasets.map((d, i) => ({ ...d, backgroundColor: multi ? COLORS : COLORS[i % 6], borderColor: COLORS[i % 6], tension: 0.3 })),
    },
    options: { responsive: true, plugins: { legend: { display: c.datasets.length > 1 || multi } } },
  });
});
