import { sql } from '@/lib/db';

// Épreuves « Faire le tome » : la colonne tome se crée d'elle-même, rien à lancer à la main dans Neon.
let colonnePrete = null;
export function assurerColonneTome() {
  colonnePrete ||= sql`ALTER TABLE defis ADD COLUMN IF NOT EXISTS tome text NOT NULL DEFAULT ''`
    .then(() => true)
    .catch((e) => { console.error('Colonne tome (defis) :', e); colonnePrete = null; return false; });
  return colonnePrete;
}

// Tome choisi dans le formulaire : seulement un tome du catalogue dont on connaît le nombre de pages.
export async function tomeEpreuve(c) {
  if (!c.faire_tome) return { tome: '' };
  const nom = String(c.tome || '').trim();
  if (!nom) return { erreur: 'Choisis le tome à faire' };
  const [t] = await sql`SELECT nom FROM tome_catalog WHERE lower(nom) = lower(${nom}) AND nb_pages > 0 LIMIT 1`;
  if (!t) return { erreur: 'Ce tome n’est pas au catalogue ou son nombre de pages est inconnu' };
  return { tome: t.nom };
}
