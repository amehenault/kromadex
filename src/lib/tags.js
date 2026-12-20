// Tags (personnages, sujets) : tout vient de ce que les membres écrivent.

// Clé de comparaison : sans accents, sans majuscules, sans espaces ni tirets. « Hei-Hei », « hei hei » et « HeiHei » donnent la même clé.
export const cleTag = (s) => String(s || '').normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().replace(/[^a-z0-9]+/g, '');

// Adresse lisible d'un tag : /tag/hei-hei
export const slugTag = (s) => String(s || '').normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase()
  .replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '') || 'tag';

// Couleur pâle de la palette, toujours la même pour un même tag.
const PALES = ['#CDF4EA', '#DDEEFC', '#E7D2F7', '#FCD6E2', '#FDD4BC', '#FDF1C1', '#B3EDE1', '#C7E3FB', '#D4BAE8', '#FBBDD1'];
export function couleurTag(s) {
  const c = cleTag(s);
  let h = 0;
  for (let i = 0; i < c.length; i++) h = (h * 31 + c.charCodeAt(i)) >>> 0;
  return PALES[h % PALES.length];
}

// Une ou deux initiales : « Flynn Rider » → FR, « Pascal » → PA.
export function initialesTag(s) {
  const mots = String(s || '').normalize('NFD').replace(/[\u0300-\u036f]/g, '').match(/[A-Za-z0-9]+/g) || [];
  if (!mots.length) return '?';
  if (mots.length === 1) return mots[0].slice(0, 2).toUpperCase();
  return (mots[0][0] + mots[1][0]).toUpperCase();
}
