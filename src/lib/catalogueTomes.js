// Catalogue des tomes et livres : partagé par la route admin et scripts/seed-tomes.mjs (pas d'import « @/ » ici).

// Les couvertures ajoutées depuis l'admin sont rangées dans tome_covers sous ce propriétaire, avec l'EAN comme nom.
export const PROPRIO_CATALOGUE = 'catalogue';

// Applique db/tomes.json à la base. Un tome renommé dans le fichier (même EAN) emporte avec lui les coloriages,
// tirages, objectifs, couvertures et tomes masqués qui portaient l'ancien nom.
export async function synchroniserCatalogue(sql, tomes) {
  const actuels = new Map((await sql`SELECT ean, nom FROM tome_catalog`).map((t) => [t.ean, t.nom]));
  const renommes = tomes
    .filter((t) => actuels.has(t.ean) && actuels.get(t.ean) && actuels.get(t.ean) !== t.nom)
    .map((t) => [actuels.get(t.ean), t.nom]);

  const requetes = [];
  for (const [ancien, nouveau] of renommes) {
    requetes.push(
      sql`UPDATE pages SET tome = ${nouveau} WHERE lower(tome) = lower(${ancien})`,
      sql`UPDATE roue_tirages SET tome = ${nouveau} WHERE lower(tome) = lower(${ancien})`,
      sql`UPDATE objectifs_perso SET tome = ${nouveau} WHERE lower(tome) = lower(${ancien})`,
      sql`UPDATE user_tomes_masques SET nom = ${nouveau} WHERE lower(nom) = lower(${ancien})`,
      sql`UPDATE tome_covers SET tome_name = ${nouveau} WHERE user_id <> ${PROPRIO_CATALOGUE} AND lower(tome_name) = lower(${ancien})`,
    );
  }
  for (const t of tomes) {
    requetes.push(sql`
      INSERT INTO tome_catalog (ean, nom, autre_nom, titre, type, editeur, collection, nb_pages, couverture, url)
      VALUES (${t.ean}, ${t.nom}, ${t.autre_nom || ''}, ${t.titre}, ${t.type}, ${t.editeur || ''}, ${t.collection || ''}, ${t.nb_pages}, ${t.couverture || null}, ${t.url})
      ON CONFLICT (ean) DO UPDATE SET nom = excluded.nom, autre_nom = excluded.autre_nom, titre = excluded.titre, type = excluded.type,
        editeur = excluded.editeur, collection = excluded.collection, url = excluded.url,
        couverture = COALESCE(excluded.couverture, tome_catalog.couverture),
        nb_pages = CASE WHEN tome_catalog.nb_pages_manuel THEN tome_catalog.nb_pages ELSE excluded.nb_pages END`);
  }
  await sql.transaction(requetes);
  const nouveaux = tomes.filter((t) => !actuels.has(t.ean)).map((t) => t.nom);
  return { total: tomes.length, renommes, nouveaux };
}
