// Outils de couleur pour les cartes de codes : texte lisible sur une couleur, et une teinte plus foncée.
export const estHex = (h) => /^#[0-9a-f]{6}$/i.test(h || '');

const rvb = (hex) => { const n = parseInt(hex.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; };

// Texte noir sur les couleurs claires, blanc sur les foncées.
export function texteSur(hex) {
  if (!estHex(hex)) return 'var(--texte-principal)';
  const [r, v, b] = rvb(hex);
  return (0.299 * r + 0.587 * v + 0.114 * b) / 255 > 0.6 ? '#0b1f2a' : '#fff';
}

// La même couleur, un peu plus foncée (bandeau du symbole).
export function assombrir(hex, k = 0.14) {
  if (!estHex(hex)) return hex;
  return `#${rvb(hex).map((c) => Math.round(c * (1 - k)).toString(16).padStart(2, '0')).join('')}`;
}

// Combien de symboles différents utilisent ce même crayon dans le coloriage.
export function foisDuCrayon(groupes, num) {
  const n = String(num || '').trim().toLowerCase();
  if (!n) return 0;
  const syms = new Set();
  for (const r of (Array.isArray(groupes) ? groupes : []).flatMap((g) => g.rows || [])) {
    if (String(r.num || '').trim().toLowerCase() === n) syms.add(r.sym || `ligne-${r.id}`);
  }
  return syms.size;
}
