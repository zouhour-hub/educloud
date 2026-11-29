// Fonctions statistiques : moyenne, régression linéaire, corrélation
const sum = (a) => a.reduce((x, y) => x + y, 0);
const mean = (a) => (a.length ? sum(a) / a.length : 0);
const num = (x, d = 2) => (x === null || x === undefined ? "-" : Number(x).toFixed(d));

function forecast(values, n) {
  if (!values.length) return Array(n).fill(0);
  if (values.length < 2) return Array(n).fill(values[0]);
  const N = values.length, xs = values.map((_, i) => i), mx = mean(xs), my = mean(values);
  const a = sum(xs.map((x, i) => (x - mx) * (values[i] - my))) / (sum(xs.map((x) => (x - mx) ** 2)) || 1);
  const b = my - a * mx;
  return Array.from({ length: n }, (_, i) => Math.max(0, a * (N + i) + b));
}
function corr(x, y) {
  if (x.length < 3) return 0;
  const mx = mean(x), my = mean(y);
  const d = Math.sqrt(sum(x.map((v) => (v - mx) ** 2)) * sum(y.map((v) => (v - my) ** 2)));
  return d ? sum(x.map((v, i) => (v - mx) * (y[i] - my))) / d : 0;
}
const chart = (id, type, title, labels, datasets) => ({ id, type, title, labels, datasets });

module.exports = { sum, mean, num, forecast, corr, chart };
