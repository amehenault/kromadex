// Les boîtes Flysea Pro (15 de 22 et 13 de 36) partagent les mêmes numéros : au moment de choisir un crayon,
// on réunit celles du même format en un seul coffret où chaque numéro apparaît une fois, avec les boîtes où il se trouve.
// Les formats restent séparés : G01 à G22 sont des pailletés dans les 22, mais des verts dans les 36.
// Le format vient de la sorte (« Série Pro paquet de 22 ») et la boîte, du nom (« Set de 22 Bleu »). Le Set de 330 reste à part.

const lireBoite = (marque, sorte, gamme) => {
  const format = marque === 'Flysea' && (sorte || '').match(/^Série Pro paquet de (22|36)/)?.[1];
  const boite = format && (gamme || '').match(new RegExp(`^Set de ${format} (.+)$`))?.[1];
  return boite ? { format, boite } : null;
};
export const formatPro = (marque, sorte, gamme) => lireBoite(marque, sorte, gamme)?.format || null;
export const idPro = (format) => `flysea-pro-${format}`;

export function reunirCoffretsPro({ crayons, packs }) {
  const pro = new Map();
  const listePacks = [];
  for (const p of packs) {
    const infos = lireBoite(p.marque, p.sorte, p.gamme);
    if (!infos) { listePacks.push(p); continue; }
    const { format } = infos;
    if (![...pro.values()].some((x) => x.format === format)) {
      listePacks.push({ id: idPro(format), marque: p.marque, sorte: p.sorte, gamme: '' });
    }
    pro.set(p.id, infos);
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
    const reuni = { ...c, pack: idPro(format), gamme: '', boites: [boite] };
    vus.set(cle, reuni);
    listeCrayons.push(reuni);
  }
  return { crayons: listeCrayons, packs: listePacks };
}
