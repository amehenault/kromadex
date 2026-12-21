// Les couleurs d'un personnage : chacune a son utilisation (« Pelage », « Ombre pelage »…), son code
// et un groupe parmi six. Elles sont gardées en sous-catégories (une par groupe), comme les coloriages.
import { normeCode } from './possession.js';

export const GROUPES = ['Peau ou Pelage', 'Corps', 'Cheveux', 'Vêtements', 'Accessoires', 'Autres'];
export const AUTRES = 'Autres';

const estHex = (h) => /^#[0-9a-f]{6}$/i.test(h || '');

// Mots (sans accents, au début d'un mot) qui désignent chaque groupe.
const MOTS = {
  'Peau ou Pelage': ['peau', 'teint', 'joue', 'blush', 'rougeur', 'carnation', 'pelage', 'fourrure', 'poil', 'plume', 'ecaille', 'skin', 'fur'],
  Corps: ['corps', 'yeux', 'oeil', 'iris', 'pupille', 'cil', 'sourcil', 'paupiere', 'langue', 'levre', 'bouche', 'dent', 'nez', 'oreille', 'main', 'doigt', 'ongle',
    'bras', 'jambe', 'pied', 'ventre', 'queue', 'museau', 'truffe', 'griffe', 'aile', 'patte', 'sabot', 'bec', 'corne', 'eye'],
  Cheveux: ['cheveu', 'chevelure', 'meche', 'frange', 'tresse', 'chignon', 'coiffure', 'barbe', 'moustache', 'criniere', 'hair'],
  'Vêtements': ['vetement', 'chandail', 'chemise', 'chemisier', 'robe', 'jupe', 'jupon', 'pantalon', 'short', 'manteau', 'cape', 'veste', 'gilet', 'pull',
    'chaussure', 'botte', 'soulier', 'sandale', 'chaussette', 'tunique', 'gant', 'corset', 'corsage', 'manche', 'col', 'tablier', 'tissu', 'dentelle',
    'costume', 'armure', 'tenue', 'uniforme', 'dress'],
  Accessoires: ['accessoire', 'collier', 'medaille', 'bijou', 'couronne', 'diademe', 'tiare', 'ceinture', 'boucle d', 'bracelet', 'bague', 'noeud', 'ruban',
    'chapeau', 'casquette', 'sac', 'carquois', 'broche', 'barrette', 'pendentif', 'lunette', 'baguette', 'sceptre', 'arc', 'fleche', 'epee', 'arme', 'bouclier',
    'lance', 'dague', 'foulard', 'echarpe', 'bandeau', 'parapluie', 'eventail', 'balai'],
};

export const sansAccents = (s) => String(s || '').normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase().replace(/œ/g, 'oe').replace(/æ/g, 'ae');

// Groupe d'une utilisation : le premier mot reconnu décide (« Ombre chandail » va dans Vêtements) ;
// à égalité, le mot le plus long (« collier » plutôt que « col »). Rien de reconnu : Autres.
export function groupePour(utilisation) {
  const t = sansAccents(utilisation).trim();
  let meilleur = AUTRES;
  let position = Infinity;
  let longueur = 0;
  for (const [groupe, mots] of Object.entries(MOTS)) {
    for (const mot of mots) {
      const m = new RegExp(`(^|[^a-z])${mot}`).exec(t);
      if (m && (m.index < position || (m.index === position && mot.length > longueur))) {
        position = m.index; longueur = mot.length; meilleur = groupe;
      }
    }
  }
  return meilleur;
}

// Toutes les lignes, chacune avec son groupe (celui de sa sous-catégorie, sinon détecté d'après l'utilisation).
export const lignesDe = (groupes) => (Array.isArray(groupes) ? groupes : []).flatMap((g) => (g?.rows || []).map((r) => ({
  ...r,
  groupe: GROUPES.includes(g?.name) ? g.name : GROUPES.includes(r?.groupe) ? r.groupe : groupePour(r?.label),
})));

// Range les lignes en sous-catégories, dans l'ordre des groupes ; les groupes vides sont omis.
// Nuance d'une couleur d'après son utilisation : les plus pâles d'abord, puis la couleur de base, puis les ombres.
export function nuance(label) {
  const t = sansAccents(label);
  if (/\btres (fonce|sombre)/.test(t)) return 3;
  if (/\b(fonce|sombre)/.test(t)) return 2;
  if (/\bombre/.test(t)) return 1;
  if (/\btres clair/.test(t)) return -3;
  if (/\b(lumiere|reflet|eclat|brillance|highlight)/.test(t)) return -2;
  if (/\bclair/.test(t)) return -1;
  return 0;
}

// La partie colorée (« Ombre foncée de la peau » → « peau »), sans les mots de nuance.
const MOTS_NUANCE = /\b(ombres?|foncee?s?|sombres?|tres|claire?s?|lumieres?|reflets?|eclats?|brillances?|highlights?|de|la|le|les|du|des|d|l|plus|et)\b/g;
export const partieDe = (label) => sansAccents(label).replace(/['’]/g, ' ').replace(MOTS_NUANCE, ' ').replace(/\s+/g, ' ').trim()
  .replace(/s\b/g, '');

// Range les couleurs d'un groupe : chaque partie ensemble (dans l'ordre où elle apparaît), de la plus pâle à la plus foncée.
export function ordonner(lignes) {
  const premiere = new Map();
  lignes.forEach((r, i) => { const p = partieDe(r.label); if (!premiere.has(p)) premiere.set(p, i); });
  return lignes.map((r, i) => ({ r, i, p: premiere.get(partieDe(r.label)), n: nuance(r.label) }))
    .sort((a, b) => a.p - b.p || a.n - b.n || a.i - b.i)
    .map((x) => x.r);
}

// Place une couleur parmi celles de la même partie de son groupe (de la plus pâle à la plus foncée),
// sans toucher à l'ordre des autres. Sans autre couleur de la même partie, elle reste où elle est.
export function placer(lignes, id) {
  const r = lignes.find((x) => x.id === id);
  if (!r || !String(r.label || '').trim()) return lignes;
  const reste = lignes.filter((x) => x !== r);
  const p = partieDe(r.label);
  const n = nuance(r.label);
  const soeurs = reste.filter((x) => x.groupe === r.groupe && String(x.label || '').trim() && partieDe(x.label) === p);
  if (!soeurs.length) return lignes;
  const avant = [...soeurs].reverse().find((x) => nuance(x.label) <= n);
  const i = avant ? reste.indexOf(avant) + 1 : reste.indexOf(soeurs[0]);
  return [...reste.slice(0, i), r, ...reste.slice(i)];
}

// Les couleurs gardent l'ordre choisi par la personne.
export const enGroupes = (lignes) => GROUPES
  .map((name, i) => ({ id: `groupe-${i}`, name, rows: lignes.filter((r) => (GROUPES.includes(r.groupe) ? r.groupe : AUTRES) === name).map(({ groupe, ...r }) => r) }))
  .filter((g) => g.rows.length);

// Ajoute les couleurs d'un coloriage : seulement celles qui ont une utilisation, sans doublon de code.
// Chacune est placée avec les couleurs de la même partie, sans changer l'ordre des autres.
export function ajouterCouleurs(lignes, nouvelles, nouvelId) {
  let resultat = [...lignes];
  const deja = new Set(resultat.map((r) => normeCode(r.num)).filter(Boolean));
  let ajoutees = 0;
  for (const r of nouvelles) {
    const n = normeCode(r.num);
    const label = String(r.label || '').trim();
    if (!n || !label || deja.has(n)) continue;
    deja.add(n);
    const id = nouvelId();
    const crayon = Object.fromEntries(['nom', 'gamme', 'code', 'marque'].filter((k) => r[k]).map((k) => [k, r[k]]));
    resultat = placer([...resultat, { id, label, num: r.num, hex: estHex(r.hex) ? r.hex : '', ...crayon, groupe: groupePour(label) }], id);
    ajoutees += 1;
  }
  return { lignes: resultat, ajoutees };
}
