// Les couleurs de la marque Kromadex (mêmes valeurs que src/styles/root.css), pour les choix de couleur dans l'admin.
export const PALETTE_MARQUE = [
  { nom: 'Rouge violet', hex: '#B1356B' }, { nom: 'Rose', hex: '#D0769D' }, { nom: 'Rose pâle', hex: '#E9B8CD' },
  { nom: 'Fuchsia', hex: '#731862' }, { nom: 'Mauve', hex: '#AA579B' }, { nom: 'Mauve pâle', hex: '#D7A4CD' },
  { nom: 'Bleu violet', hex: '#311F5B' }, { nom: 'Bleu violet clair', hex: '#705D9C' }, { nom: 'Bleu', hex: '#B3A7D0' },
  { nom: 'Vert turquoise', hex: '#339D85' }, { nom: 'Turquoise', hex: '#73C4B1' }, { nom: 'Turquoise pâle', hex: '#B5E3D8' },
  { nom: 'Jaune', hex: '#B5CD57' }, { nom: 'Jaune clair', hex: '#D1E191' }, { nom: 'Jaune pâle', hex: '#E8F1C7' },
  { nom: 'Blanc', hex: '#F7F3EA' }, { nom: 'Gris foncé', hex: '#0B1F2A' },
];
export const estHex = (v) => /^#[0-9A-F]{6}$/i.test(String(v || ''));
