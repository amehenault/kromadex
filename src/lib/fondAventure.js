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

// Toute la page d'une aventure prend sa couleur : tout est un ton de cette couleur, plus pâle ou plus foncé.
export function couleursPage(a) {
  if (!estHex(a?.couleur)) return {};
  const c = a.couleur;
  const tresPale = `color-mix(in srgb, ${c} 35%, var(--blanc))`;
  const pale = `color-mix(in srgb, ${c} 55%, var(--blanc))`;
  const clair = `color-mix(in srgb, ${c} 75%, var(--gris))`;
  const moyen = `color-mix(in srgb, ${c} 58%, var(--gris))`;
  const fonce = `color-mix(in srgb, ${c} 42%, var(--gris))`;
  return {
    '--av': c, '--av-pale': pale, '--av-clair': clair, '--av-moyen': moyen, '--av-fonce': fonce,
    '--av-tres-pale': tresPale, '--boite-claire': tresPale,
    '--fond-bloc': c, '--fond-carte': c, '--accent-doux': tresPale, '--btn': fonce, '--accent-primaire': fonce,
    '--couleur-principale': clair, '--couleur-secondaire': fonce, '--danger': fonce, '--av-intermediaire': moyen,
  };
}
