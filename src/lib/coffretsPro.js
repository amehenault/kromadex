// Les coffrets Flysea Pro (13 boîtes de 36) partagent les mêmes numéros : au moment de choisir un crayon,
// on les réunit en un seul coffret où chaque numéro apparaît une fois, avec les boîtes où il se trouve.
export const ID_PRO = 'flysea-pro';
const MOTIF = /^Pro 36 (.+?)(?: \([^)]*\))?$/;

export const estCoffretPro = (marque, gamme) => marque === 'Flysea' && MOTIF.test(gamme || '');
const nomBoite = (gamme) => gamme.match(MOTIF)[1];

export function reunirCoffretsPro({ crayons, packs }) {
  const pro = new Map(packs.filter((p) => estCoffretPro(p.marque, p.gamme)).map((p) => [p.id, p]));
  if (!pro.size) return { crayons, packs };

  const parCode = new Map();
  const autres = [];
  for (const c of crayons) {
    if (!pro.has(c.pack)) { autres.push(c); continue; }
    const boite = nomBoite(pro.get(c.pack).gamme);
    const deja = parCode.get(c.code);
    if (deja) { if (!deja.boites.includes(boite)) deja.boites.push(boite); }
    else parCode.set(c.code, { ...c, pack: ID_PRO, gamme: 'Pro 36', boites: [boite] });
  }

  const premier = packs.findIndex((p) => pro.has(p.id));
  const reuni = { id: ID_PRO, marque: 'Flysea', sorte: packs[premier].sorte, gamme: 'Pro 36' };
  return {
    crayons: [...autres, ...parCode.values()],
    packs: packs.flatMap((p, i) => (i === premier ? [reuni] : pro.has(p.id) ? [] : [p])),
  };
}
