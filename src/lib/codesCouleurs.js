// Le code d'une ligne va aussi aux autres lignes de la même lettre, sauf aux lignes désynchronisées
// (une ligne désynchronisée ne change qu'elle-même).
export function appliquerCode(groupes, rowId, num, hex, extra = {}) {
  const crayon = { num, hex, nom: extra?.nom || '', gamme: extra?.gamme || '', code: extra?.code || '', marque: extra?.marque || '' };
  const cible = groupes.flatMap((g) => g.rows || []).find((r) => r.id === rowId);
  const sym = cible?.desync ? '' : cible?.sym || '';
  const ancien = cible?.num || '';
  return groupes.map((g) => ({
    ...g,
    rows: (g.rows || []).map((r) => (r.id === rowId || (sym && !r.desync && r.sym === sym && [ancien, ''].includes(r.num || '')) ? { ...r, ...crayon } : r)),
  }));
}

export function codeDuSymbole(groupes, sym, saufId) {
  if (!sym) return null;
  const r = groupes.flatMap((g) => g.rows || []).find((x) => x.id !== saufId && !x.desync && x.sym === sym && x.num);
  return r ? { num: r.num, hex: r.hex || '', nom: r.nom || '', gamme: r.gamme || '', code: r.code || '', marque: r.marque || '' } : null;
}

const norme = (s) => String(s || '').toLowerCase().replace(/\s+/g, ' ').trim();
const vierge = (g) => (g?.rows || []).every((r) => !norme(r.label) && !norme(r.num));

// Applique la combinaison d'un personnage à un coloriage : dans sa sous-catégorie liée à ce personnage
// (remplie si elle est vide, sinon complétée sans doublon de crayon), ou dans une nouvelle sous-catégorie.
// Un crayon qui a déjà une lettre ailleurs dans le coloriage reprend cette lettre ; sinon la lettre est à choisir.
export function appliquerCombinaison(groupes, { personnage, rows }, uid) {
  const symDe = new Map();
  for (const r of groupes.flatMap((g) => g.rows || [])) {
    if (r.num && r.sym && !symDe.has(norme(r.num))) symDe.set(norme(r.num), r.sym);
  }
  const i = groupes.findIndex((g) => String(g.personnage?.id) === String(personnage.id));
  const cible = i >= 0 ? groupes[i] : null;
  const deja = new Set((cible && !vierge(cible) ? cible.rows : []).map((r) => norme(r.num)).filter(Boolean));
  const nouvelles = rows.filter((r) => !r.num || !deja.has(norme(r.num)))
    .map((r) => ({ id: uid(), label: r.label || '', sym: symDe.get(norme(r.num)) || '', num: r.num || '', hex: r.hex || '', nom: r.nom || '', gamme: r.gamme || '', code: r.code || '', marque: r.marque || '' }));
  if (cible) return groupes.map((g, j) => (j === i ? { ...g, rows: vierge(g) ? nouvelles : [...g.rows, ...nouvelles] } : g));
  const section = { id: uid(), name: personnage.nom || '', personnage, rows: nouvelles };
  const seuleVide = groupes.length === 1 && vierge(groupes[0]) && !norme(groupes[0].name) && !groupes[0].personnage;
  return seuleVide ? [section] : [...groupes, section];
}
