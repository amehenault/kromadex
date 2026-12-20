// Fond d'une carte d'aventure : l'image de fond choisie dans l'admin, sous la couleur pâle
// de la sorte d'aventure en transparence (texte lisible). Sans image : couleur unie.
export function fondAventure(a) {
  if (!a?.fond) return 'var(--teinte-pale)';
  const voile = 'color-mix(in srgb, var(--teinte-pale) 60%, transparent)';
  return `linear-gradient(${voile}, ${voile}), url("/api/aventures/illustration?champ=fond&id=${a.id}&v=${a.fond}") center / cover, var(--teinte-pale)`;
}
