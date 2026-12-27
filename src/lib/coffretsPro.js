// Les boîtes Flysea Pro (15 de 22 et 13 de 36) partagent les mêmes numéros : au moment de choisir un crayon,
// on réunit celles du même format en un seul coffret où chaque numéro apparaît une fois, avec les boîtes où il se trouve.
// Les formats restent séparés : G01 à G22 sont des pailletés dans les 22, mais des verts dans les 36.
const MOTIF = /^Pro (22|36) (.+?)(?: \([^)]*\))?$/;

export const formatPro = (marque, gamme) => (marque === 'Flysea' ? (gamme || '').match(MOTIF)?.[1] || null : null);
export const idPro = (format) => `flysea-pro-${format}`;

export function reunirCoffretsPro({ crayons, packs }) {
  const pro = new Map();
  const listePacks = [];
  for (const p of packs) {
    const format = formatPro(p.marque, p.gamme);
    if (!format) { listePacks.push(p); continue; }
    if (![...pro.values()].some((x) => x.format === format)) {
      listePacks.push({ id: idPro(format), marque: p.marque, sorte: p.sorte, gamme: `Pro ${format}` });
    }
    pro.set(p.id, { format, boite: p.gamme.match(MOTIF)[2] });
  }
  if (!pro.size) return { crayons, packs };

  const vus = new Map();
  const listeCrayons = [];
  for (const c of crayons) {
    const infos = pro.get(c.pack);
    if (!infos) { listeCrayons.push(c); continue; }
    const { format, boite } = infos;
    const cle = `${format}|${c.code}`;
    const deja = vus.get(cle);
    if (deja) { if (!deja.boites.includes(boite)) deja.boites.push(boite); continue; }
    const reuni = { ...c, pack: idPro(format), gamme: `Pro ${format}`, boites: [boite] };
    vus.set(cle, reuni);
    listeCrayons.push(reuni);
  }
  return { crayons: listeCrayons, packs: listePacks };
}
