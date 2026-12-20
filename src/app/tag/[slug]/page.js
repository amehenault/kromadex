import { redirect, notFound } from 'next/navigation';
import { sql } from '@/lib/db';
import { getUser } from '@/lib/auth';
import { cleTag } from '@/lib/tags';
import GalerieTag from './galerieTag';

export const dynamic = 'force-dynamic';

// Page d'un tag : son nom (écrit par les membres) et les coloriages publiés qui l'utilisent.
export default async function PageTag({ params }) {
  const user = await getUser();
  if (!user) redirect('/login');
  const { slug } = await params;
  const cle = cleTag(decodeURIComponent(slug));
  if (!cle) notFound();

  // Plusieurs fiches peuvent donner la même clé : on garde la plus utilisée.
  const candidats = await sql`
    SELECT p.id, p.nom, p.univers, (SELECT count(*)::int FROM page_personnages pp WHERE pp.personnage_id = p.id) AS usage_count
    FROM personnages p`;
  const tag = candidats.filter((p) => cleTag(p.nom) === cle).sort((a, b) => b.usage_count - a.usage_count)[0];
  if (!tag) notFound();

  const publications = await sql`
    SELECT pg.id, pg.title, pg.tome, pg.page_no, OCTET_LENGTH(pg.image_b64) AS img_size, pg.publiee_le,
           u.pseudo, u.name, (pg.user_id = ${user.id}) AS mienne
    FROM page_personnages pp JOIN pages pg ON pg.id = pp.page_id JOIN users u ON u.id = pg.user_id
    WHERE pp.personnage_id = ${tag.id} AND pg.publiee AND pg.image_b64 IS NOT NULL
    ORDER BY pg.publiee_le DESC NULLS LAST, pg.created_at DESC LIMIT 200`;

  return <GalerieTag tag={JSON.parse(JSON.stringify(tag))} publications={JSON.parse(JSON.stringify(publications))} />;
}
