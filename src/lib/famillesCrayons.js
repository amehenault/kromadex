// Familles de crayons interchangeables pour les équivalences.
// Acrylique, gel acrylique et gel se remplacent entre eux ; l'alcool, jamais avec l'acrylique.
export const NOMS_FAMILLES = {
  acrylique: 'acrylique, gel acrylique et gel',
  alcool: 'alcool',
  bois: 'crayons de couleur',
  eau: 'feutres à l’eau',
};

export function familleCrayon(sorte, marque = '') {
  const s = String(sorte || '').toLowerCase();
  if (/alcool/.test(s)) return 'alcool';
  if (/crayons? de couleur/.test(s)) return 'bois';
  if (/eau|super tips/.test(s)) return 'eau';
  if (/acryl|gel|high gloss|série pro/.test(s) || /tooli/i.test(marque)) return 'acrylique';
  return null;
}

// Catégories affichées dans Ma collection, dans cet ordre : acrylique, acrylique gel, gel, bois, alcool, eau.
export const CATEGORIES_CRAYONS = [
  ['acrylique', 'Acrylique'],
  ['acrylique_gel', 'Acrylique gel'],
  ['gel', 'Gel'],
  ['bois', 'Bois'],
  ['alcool', 'Alcool'],
  ['eau', 'À l’eau'],
  ['autre', 'Autres'],
];

export function categorieCrayon(sorte, marque = '') {
  const s = String(sorte || '').toLowerCase();
  if (/alcool/.test(s)) return 'alcool';
  if (/crayons? de couleur|bois/.test(s)) return 'bois';
  if (/eau|super tips/.test(s)) return 'eau';
  if (/gel/.test(s)) return /acryl/.test(s) ? 'acrylique_gel' : 'gel';
  if (/acryl|high gloss|série pro/.test(s) || /tooli/i.test(marque)) return 'acrylique';
  return 'autre';
}
