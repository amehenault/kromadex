import { redirect, notFound } from 'next/navigation';
import { sql } from '@/lib/db';
import { getUser } from '@/lib/auth';
import { isId } from '@/lib/pages';
import { listerMesTomes } from '@/lib/mesTomes';
import { pagesDuNumero } from '@/lib/doublePage';
import Editor from '@/components/Editor';
import { idsDesSections } from '@/lib/personnages';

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
    const r = await sql`select id, title, tome, page_no, memo, codes, publiee, type_coloriage, image_type is not null as has_image, octet_length(image_b64) as img_size, palette_id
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
    const noms = new Map((await sql`select id, nom from personnages where user_id = ${user.id} and id = any(${idsSections}::int[])`).map((x) => [x.id, x.nom]));
    page.codes = page.codes.map((g) => {
      const pid = parseInt(g?.personnage?.id, 10);
      return pid ? { ...g, personnage: noms.has(pid) ? { id: pid, nom: noms.get(pid) } : null } : g;
    });
  }
  const personnages = page ? await sql`
    select pe.id, pe.nom from page_personnages pp join personnages pe on pe.id = pp.personnage_id
    where pp.page_id = ${page.id} and pe.user_id = ${user.id} order by lower(pe.nom)` : [];
  const initial = page ? null : { tome: String(q?.tome || '').slice(0, 60), page_no: String(q?.page || '').slice(0, 10) };
  const idPalette = parseInt(q?.palette, 10) || page?.palette_id || null;
  const [palette] = idPalette ? await sql`
    select id, nom, couleurs from palettes where id = ${idPalette} and (user_id = ${user.id} or partagee)` : [];
  return (
    <Editor page={page} initial={initial} bibliotheque={bibliotheque} mesTypes={moi?.types_pratiques || []}
      tomeCatalogue={tomeCatalogue || null} palette={palette || null} personnages={personnages.filter((p) => !idsSections.includes(p.id))} />
  );
}
