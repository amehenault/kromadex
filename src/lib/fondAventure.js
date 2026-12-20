import { estHex } from '@/lib/paletteMarque';

// Couleur d'une aventure : celle choisie dans l'admin, sinon le rose pâle d'Activités.
export const couleurAventure = (a) => (estHex(a?.couleur) ? a.couleur : 'var(--section-activites-pale)');

// Fond d'une aventure : l'image de fond sous la couleur choisie en transparence (texte lisible).
// Sans image : la couleur unie.
export function fondAventure(a) {
  const couleur = couleurAventure(a);
  if (!a?.fond) return couleur;
  const voile = `color-mix(in srgb, ${couleur} 55%, transparent)`;
  return `linear-gradient(${voile}, ${voile}), url("/api/aventures/illustration?champ=fond&id=${a.id}&v=${a.fond}") center / cover, ${couleur}`;
}

// Toute la page d'une aventure prend sa couleur : cartes dans la couleur, accents dans un ton foncé de cette couleur.
export function couleursPage(a) {
  if (!estHex(a?.couleur)) return {};
  const fonce = `color-mix(in srgb, ${a.couleur} 45%, var(--gris))`;
  return {
    '--fond-bloc': a.couleur, '--fond-carte': a.couleur, '--accent-doux': a.couleur, '--btn': fonce, '--accent-primaire': fonce,
    '--teinte': fonce, '--teinte-clair': a.couleur, '--teinte-pale': a.couleur, '--teinte-texte': 'var(--blanc)',
  };
}
