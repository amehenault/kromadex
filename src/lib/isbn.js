// Codes-barres des livres : ISBN-10, ISBN-13 ou EAN-13, avec ou sans tirets ni espaces.

export const normaliserIsbn = (s) => String(s || '').toUpperCase().replace(/[^0-9X]/g, '');

function valide13(c) {
  if (!/^\d{13}$/.test(c)) return false;
  const somme = [...c].reduce((t, ch, i) => t + Number(ch) * (i % 2 ? 3 : 1), 0);
  return somme % 10 === 0;
}

function valide10(c) {
  if (!/^\d{9}[\dX]$/.test(c)) return false;
  const somme = [...c].reduce((t, ch, i) => t + (ch === 'X' ? 10 : Number(ch)) * (10 - i), 0);
  return somme % 11 === 0;
}

// Ramène tout code valide à 13 chiffres (la forme gardée dans le catalogue), sinon null.
export function isbn13(s) {
  const c = normaliserIsbn(s);
  if (valide13(c)) return c;
  if (!valide10(c)) return null;
  const base = `978${c.slice(0, 9)}`;
  const somme = [...base].reduce((t, ch, i) => t + Number(ch) * (i % 2 ? 3 : 1), 0);
  return base + ((10 - (somme % 10)) % 10);
}
