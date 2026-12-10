// Range les couleurs d'un personnage dans la bonne section d'après leur utilisation
// (« ombre peau » va dans Peau, « mèches » dans Cheveux, « robe » dans Vêtements…).
import { normeCode } from './possession.js';

export const SECTIONS_PROPOSEES = ['Peau', 'Cheveux', 'Yeux', 'Lèvres', 'Vêtements', 'Accessoires', 'Arme', 'Animal', 'Arrière-plan'];
export const SECTION_AUTRES = 'Autres';

// Mots (sans accents, au début d'un mot) qui désignent chaque section.
const MOTS = {
  Peau: ['peau', 'teint', 'joue', 'visage', 'nez', 'main', 'doigt', 'bras', 'jambe', 'cou', 'oreille', 'pied', 'blush', 'rougeur', 'carnation', 'skin'],
  Cheveux: ['cheveu', 'chevelure', 'meche', 'frange', 'tresse', 'boucle de cheveu', 'coiffure', 'chignon', 'barbe', 'moustache', 'hair'],
  Yeux: ['yeux', 'oeil', 'iris', 'pupille', 'cil', 'sourcil', 'paupiere', 'regard', 'eye'],
  'Lèvres': ['levre', 'bouche', 'dent', 'langue', 'lip'],
  'Vêtements': ['vetement', 'robe', 'jupe', 'chemise', 'chemisier', 'pantalon', 'manteau', 'cape', 'veste', 'corset', 'corsage', 'manche', 'tunique', 'gant', 'chaussure', 'botte', 'soulier', 'col', 'tablier', 'jupon', 'haut', 'bas', 'tissu', 'dentelle', 'chaussette', 'pull', 'gilet', 'armure', 'costume', 'tenue', 'dress'],
  Accessoires: ['accessoire', 'bijou', 'collier', 'couronne', 'diademe', 'tiare', 'ceinture', 'boucle d', 'bracelet', 'bague', 'noeud', 'ruban', 'chapeau', 'sac', 'carquois', 'broche', 'barrette', 'pendentif', 'lunette', 'baguette', 'sceptre', 'eventail', 'parapluie', 'bandeau'],
  Arme: ['arme', 'arc', 'fleche', 'epee', 'bouclier', 'lance', 'poignard', 'dague', 'hache', 'sabre', 'lame'],
  Animal: ['animal', 'pelage', 'fourrure', 'plume', 'criniere', 'griffe', 'museau', 'queue', 'sabot', 'aile', 'ecaille', 'bec', 'patte', 'truffe'],
  'Arrière-plan': ['fond', 'arriere', 'ciel', 'herbe', 'arbre', 'feuille', 'nuage', 'sol', 'eau', 'decor', 'fleur', 'mur', 'paysage', 'montagne', 'rocher', 'soleil', 'lune', 'etoile'],
};

export const sansAccents = (s) => String(s || '').normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase().replace(/œ/g, 'oe').replace(/æ/g, 'ae');

const contientMot = (texte, mot) => new RegExp(`(^|[^a-z])${mot.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}`).test(texte);

// Nom de section pour une utilisation. Les sections déjà présentes du personnage passent en premier
// (ex. une section « Robe » reçoit « ombre robe »).
export function sectionPour(utilisation, sectionsExistantes = []) {
  const t = sansAccents(utilisation).trim();
  if (!t) return SECTION_AUTRES;
  const perso = sectionsExistantes.filter(Boolean).filter((n) => !SECTIONS_PROPOSEES.includes(n) && n !== SECTION_AUTRES)
    .find((n) => { const m = sansAccents(n).trim(); return m.length > 1 && contientMot(t, m); });
  if (perso) return perso;
  // Le premier mot reconnu dans le texte décide ; à égalité de position, le mot le plus long (« collier » plutôt que « col »).
  let meilleure = null;
  let position = Infinity;
  let longueur = 0;
  for (const [section, mots] of Object.entries(MOTS)) {
    for (const mot of mots) {
      const m = new RegExp(`(^|[^a-z])${mot}`).exec(t);
      if (m && (m.index < position || (m.index === position && mot.length > longueur))) { position = m.index; longueur = mot.length; meilleure = section; }
    }
  }
  return meilleure || SECTION_AUTRES;
}

// Ajoute des couleurs aux sections d'un personnage, sans doublons de code, chacune dans sa section.
// Retourne { groupes, ajoutees }.
export function rangerCouleurs(groupes, lignes, nouvelId) {
  const resultat = (Array.isArray(groupes) ? groupes : []).map((g) => ({ ...g, rows: [...(g.rows || [])] }));
  const deja = new Set(resultat.flatMap((g) => g.rows.map((r) => normeCode(r.num))).filter(Boolean));
  let ajoutees = 0;
  for (const r of lignes) {
    const n = normeCode(r.num);
    if (!n || deja.has(n)) continue;
    deja.add(n);
    const nom = sectionPour(r.label, resultat.map((g) => g.name));
    let cible = resultat.find((g) => sansAccents(g.name).trim() === sansAccents(nom));
    if (!cible) {
      cible = { id: nouvelId(), name: nom, rows: [] };
      const ordre = (x) => { const i = [...SECTIONS_PROPOSEES, SECTION_AUTRES].indexOf(x); return i < 0 ? 50 : i; };
      const avant = resultat.findIndex((g) => ordre(g.name) > ordre(nom));
      if (avant < 0) resultat.push(cible); else resultat.splice(avant, 0, cible);
    }
    cible.rows.push({ id: nouvelId(), label: utilisationSansSection(r.label, cible.name), num: r.num, hex: /^#[0-9a-f]{6}$/i.test(r.hex || '') ? r.hex : '' });
    ajoutees += 1;
  }
  return { groupes: resultat, ajoutees };
}

// Retire le nom de la section de l'utilisation, pour ne pas répéter les mots :
// dans Peau, « Ombre peau » devient « Ombre » et « Peau » devient vide.
const LIAISONS = new Set(['de', 'du', 'des', 'd', 'la', 'le', 'les', 'l', 'et', 'pour']);
export function utilisationSansSection(utilisation, section) {
  const texte = String(utilisation || '').trim();
  const nom = sansAccents(section).trim();
  if (!texte || !nom) return texte;
  const formes = new Set([nom, nom.replace(/[sx]$/, '')]);
  const nettoyer = (mot) => sansAccents(mot).replace(/^[^a-z0-9]+|[^a-z0-9]+$/g, '');
  let mots = texte.split(/\s+/).filter((m) => !formes.has(nettoyer(m)) && !formes.has(nettoyer(m).replace(/[sx]$/, '')));
  if (mots.length === texte.split(/\s+/).length) return texte;
  while (mots.length && LIAISONS.has(nettoyer(mots.at(-1)).replace(/'.*$/, ''))) mots.pop();
  while (mots.length && LIAISONS.has(nettoyer(mots[0]).replace(/'.*$/, ''))) mots.shift();
  const reste = mots.join(' ');
  return reste ? reste.charAt(0).toUpperCase() + reste.slice(1) : '';
}
