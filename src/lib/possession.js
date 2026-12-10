// Comparaison entre un code de couleur noté (ex. « 805 Guangna ») et les crayons d'une personne.
export const normeCode = (s) => String(s || '').toLowerCase().replace(/\s+/g, ' ').trim();

export function jePossede(num, crayons) {
  const n = normeCode(num);
  if (!n) return false;
  return crayons.some((c) => {
    const code = normeCode(c.code);
    if (!code) return false;
    if (n === code) return true;
    return n.startsWith(`${code} `) && n.includes(normeCode(c.marque));
  });
}

// Codes distincts d'une liste de sous-catégories { rows: [{ num }] }.
export function codesDistincts(groupes) {
  const vus = new Set();
  for (const g of Array.isArray(groupes) ? groupes : []) {
    for (const r of g.rows || []) {
      const n = normeCode(r.num);
      if (n) vus.add(n);
    }
  }
  return [...vus];
}

// Part des couleurs qu'on possède (de 0 à 1), null s'il n'y a aucune couleur.
export function partPossedee(groupes, crayons) {
  const codes = codesDistincts(groupes);
  if (!codes.length) return null;
  return codes.filter((n) => jePossede(n, crayons)).length / codes.length;
}

// On tolère jusqu'à 5 % de crayons manquants.
export const TOLERANCE_MANQUANTS = 0.05;
