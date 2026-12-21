import { redirect, notFound } from 'next/navigation';
import { sql } from '@/lib/db';
import { getUser } from '@/lib/auth';
import { isId } from '@/lib/pages';
import { listerMesTomes } from '@/lib/mesTomes';
import { pagesDuNumero } from '@/lib/doublePage';
import Editor from '@/components/Editor';
import { idsDesSections, lireCodesPersonnage } from '@/lib/personnages';
import { lignesDe } from '@/lib/couleursPersonnage';
import { normeCode } from '@/lib/possession';

// Combinaison d'un personnage à appliquer (la mienne ou une partagée). Chaque couleur garde le nom que je lui ai donné
// dans ma fiche pour ce crayon, sinon celui de la combinaison, sinon le nom de sa catégorie.
async function combinaisonAAppliquer(userId, ficheId, personnageId) {
  const [f] = ficheId === 'moi'
    ? await sql`SELECT personnage_id, codes FROM personnage_fiches WHERE user_id = ${userId} AND personnage_id = ${parseInt(personnageId, 10) || 0}`
    : await sql`SELECT personnage_id, codes FROM personnage_fiches WHERE id = ${parseInt(ficheId, 10) || 0} AND (partagee OR user_id = ${userId})`;
  if (!f) return null;
  const [[p], [mienne]] = await Promise.all([
    sql`SELECT id, nom FROM personnages WHERE id = ${f.personnage_id}`,
    sql`SELECT codes FROM personnage_fiches WHERE user_id = ${userId} AND personnage_id = ${f.personnage_id}`,
  ]);
  if (!p) return null;
  const mesNoms = new Map();
  for (const r of lignesDe(lireCodesPersonnage(mienne?.codes))) {
    if (r.num && r.label && !mesNoms.has(normeCode(r.num))) mesNoms.set(normeCode(r.num), r.label);
  }
  const rows = lignesDe(lireCodesPersonnage(f.codes)).filter((r) => r.num || r.label)
    .map((r) => ({ label: mesNoms.get(normeCode(r.num)) || r.label || r.groupe, num: r.num, hex: r.hex, nom: r.nom, gamme: r.gamme, code: r.code, marque: r.marque }));
  return rows.length ? { personnage: { id: p.id, nom: p.nom }, rows } : null;
}

export default async function Fiche({ params, searchParams }) {
  const { id } = await params;
  const q = await searchParams;
  const user = await getUser();
  if (!user) redirect('/login');

  const [mesTomes, [moi], faites] = await Promise.all([
    listerMesTomes(user.id),
    sql`select types_pratiques from users where id = ${user.id}`,
    sql`select lower(tome) as t, page_no, id from pages where user_id = ${user.id} and tome <> '' and page_no <> ''`,
  ]);
  const bibliotheque = mesTomes.map((t) => ({
    nom: t.nom, autreNom: t.autreNom, type: t.type, total: t.total || null,
    faites: [...new Set(faites.filter((x) => x.t === t.nom.toLowerCase() && String(x.id) !== String(id))
      .flatMap((x) => { const n = pagesDuNumero(x.page_no); return n.length ? n.map(String) : [String(x.page_no).trim()]; }))],
  }));

  let page = null;
  if (id !== 'new') {
    if (!isId(id)) notFound();
    const r = await sql`select id, title, tome, page_no, memo, codes, difficulty, publiee, type_coloriage, modifie, image_type is not null as has_image, octet_length(image_b64) as img_size, octet_length(vignette_b64) as vign_size, palette_id
      from pages where id = ${id} and user_id = ${user.id}`;
    if (!r.length) notFound();
    page = r[0];
  }
  const [tomeCatalogue] = page?.tome ? await sql`
    select c.id, c.nom, exists (select 1 from user_tomes u where u.tome_id = c.id and u.user_id = ${String(user.id)}) as possede
    from tome_catalog c where lower(c.nom) = lower(${page.tome})
    order by possede desc limit 1` : [];
  const idsSections = page && Array.isArray(page.codes) ? idsDesSections(page.codes) : [];
  if (idsSections.length) {
    const noms = new Map((await sql`select id, nom from personnages where id = any(${idsSections}::int[])`).map((x) => [x.id, x.nom]));
    page.codes = page.codes.map((g) => {
      const pid = parseInt(g?.personnage?.id, 10);
      return pid ? { ...g, personnage: noms.has(pid) ? { id: pid, nom: noms.get(pid) } : null } : g;
    });
  }
  const initial = page ? null : { tome: String(q?.tome || '').slice(0, 60), page_no: String(q?.page || '').slice(0, 10) };
  const idPalette = parseInt(q?.palette, 10) || page?.palette_id || null;
  const [palette] = idPalette ? await sql`
    select id, nom, couleurs from palettes where id = ${idPalette} and (user_id = ${user.id} or partagee)` : [];
  const combinaison = q?.combinaison ? await combinaisonAAppliquer(user.id, String(q.combinaison), q.personnage).catch(() => null) : null;
  return (
    <Editor page={page} initial={initial} bibliotheque={bibliotheque} mesTypes={moi?.types_pratiques || []}
      tomeCatalogue={tomeCatalogue || null} palette={palette || null} combinaison={combinaison} />
  );
}
