// Les couleurs d'un personnage forment une seule liste : code, pastille et utilisation (« Pelage », « Ombre pelage »…).
// Elles sont gardées dans une seule sous-catégorie sans nom, pour rester lisibles par les mêmes outils que les coloriages.
import { normeCode } from './possession.js';

const estHex = (h) => /^#[0-9a-f]{6}$/i.test(h || '');

// Toutes les lignes, quelle que soit l'ancienne organisation en sections.
export const lignesDe = (groupes) => (Array.isArray(groupes) ? groupes : []).flatMap((g) => g?.rows || []);

export const enGroupe = (lignes) => [{ id: 'couleurs', name: '', rows: lignes }];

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
    resultat.push({ id: nouvelId(), label, num: r.num, hex: estHex(r.hex) ? r.hex : '' });
    ajoutees += 1;
  }
  return { lignes: resultat, ajoutees };
}
