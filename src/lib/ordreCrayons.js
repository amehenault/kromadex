// Ordre des crayons d'un coffret : on compare les codes caractère par caractère, sans tenir compte des majuscules.
// À chaque position, les lettres passent avant les chiffres (« Ga » < « GYa » < « GY1 » < « 12 »),
// et les nombres se comparent en entier (« A9 » avant « A10 »). Les tirets et espaces sont ignorés.
const estChiffre = (c) => c >= '0' && c <= '9';
const nettoyer = (code) => String(code ?? '').normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase().replace(/[^a-z0-9]/g, '');

export function comparerCodes(a, b) {
  const x = nettoyer(a);
  const y = nettoyer(b);
  let i = 0;
  let j = 0;
  while (i < x.length || j < y.length) {
    if (i >= x.length) return -1;
    if (j >= y.length) return 1;
    const cx = x[i];
    const cy = y[j];
    const nx = estChiffre(cx);
    const ny = estChiffre(cy);
    if (nx !== ny) return nx ? 1 : -1;
    if (nx) {
      let fi = i; while (fi < x.length && estChiffre(x[fi])) fi += 1;
      let fj = j; while (fj < y.length && estChiffre(y[fj])) fj += 1;
      const na = x.slice(i, fi).replace(/^0+(?=\d)/, '');
      const nb = y.slice(j, fj).replace(/^0+(?=\d)/, '');
      if (na.length !== nb.length) return na.length - nb.length;
      if (na !== nb) return na < nb ? -1 : 1;
      i = fi; j = fj;
    } else {
      if (cx !== cy) return cx < cy ? -1 : 1;
      i += 1; j += 1;
    }
  }
  return String(a ?? '').localeCompare(String(b ?? ''), 'fr');
}

// Trie une liste d'objets par code, sans changer l'ordre des groupes (ex. coffrets) déjà établi.
export function trierParCode(liste, champ = 'color_code', groupe = null) {
  const rang = new Map();
  if (groupe) for (const el of liste) if (!rang.has(groupe(el))) rang.set(groupe(el), rang.size);
  return [...liste].sort((a, b) =>
    (groupe ? rang.get(groupe(a)) - rang.get(groupe(b)) : 0)
    || comparerCodes(a[champ], b[champ])
    || (Number(a.id) || 0) - (Number(b.id) || 0));
}
