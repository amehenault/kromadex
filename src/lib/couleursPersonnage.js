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
export const enGroupes = (lignes) => GROUPES
  .map((name, i) => ({ id: `groupe-${i}`, name, rows: lignes.filter((r) => (GROUPES.includes(r.groupe) ? r.groupe : AUTRES) === name).map(({ groupe, ...r }) => r) }))
  .filter((g) => g.rows.length);

// Ajoute les couleurs d'un coloriage : seulement celles qui ont une utilisation, sans doublon de code.
export function ajouterCouleurs(lignes, nouvelles, nouvelId) {
  const resultat = [...lignes];
  const deja = new Set(resultat.map((r) => normeCode(r.num)).filter(Boolean));
  let ajoutees = 0;
  for (const r of nouvelles) {
    const n = normeCode(r.num);
    const label = String(r.label || '').trim();
    if (!n || !label || deja.has(n)) continue;
    deja.add(n);
    resultat.push({ id: nouvelId(), label, num: r.num, hex: estHex(r.hex) ? r.hex : '', groupe: groupePour(label) });
    ajoutees += 1;
  }
  return { lignes: resultat, ajoutees };
}
