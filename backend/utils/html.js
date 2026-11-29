// Échappement HTML et marqueur de contenu HTML « sûr » pour les cellules de tableau
const esc = (s) => String(s ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
const raw = (html) => ({ raw: html });

module.exports = { esc, raw };
