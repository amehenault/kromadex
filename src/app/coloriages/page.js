import { redirect } from 'next/navigation';
import Link from 'next/link';
import Dices from '@/components/DesLances';
import { sql } from '@/lib/db';
import { getUser } from '@/lib/auth';
import Library from '@/components/Library';

export const dynamic = 'force-dynamic';
export const revalidate = 0;

export default async function MesColoriages() {
  const user = await getUser();
  if (!user) redirect('/login');

  const pages = await sql`
    SELECT p.id, p.title, p.tome, p.page_no, p.memo, p.codes, p.difficulty, p.rating, p.image_type IS NOT NULL AS has_image, OCTET_LENGTH(p.image_b64) AS img_size, OCTET_LENGTH(p.vignette_b64) AS vign_size,
           COALESCE((SELECT t.nb_pages FROM tomes_perso t WHERE t.user_id = ${String(user.id)} AND lower(t.nom) = lower(p.tome) AND t.nb_pages > 0 LIMIT 1),
                    (SELECT c.nb_pages FROM tome_catalog c WHERE lower(c.nom) = lower(p.tome) AND c.nb_pages > 0 LIMIT 1)) AS nb_pages,
           -- Rareté : moyenne des étoiles de difficulté de tous les membres qui ont colorié cette page de ce tome.
           (SELECT avg(o.difficulty)::float FROM pages o WHERE o.difficulty > 0 AND p.tome <> '' AND p.page_no <> ''
              AND lower(trim(o.tome)) = lower(trim(p.tome)) AND trim(o.page_no) = trim(p.page_no)) AS difficulte_moyenne,
           p.mots_cles || ARRAY(
             SELECT m.mot FROM mots_cles m JOIN tome_catalog c ON c.id = m.tome_id
             WHERE lower(c.nom) = lower(p.tome) AND (m.page_no = ANY(string_to_array(p.page_no, '-')) OR m.page_no = '')) AS mots
    FROM pages p
    WHERE p.user_id = ${user.id}
    ORDER BY p.created_at DESC
  `;

  return (
    <>
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: '10px', marginBottom: 'var(--espace-3)' }}>
        <h2 style={{ margin: 0, fontSize: '1.2rem' }}>Coloriages</h2>
        <Link href="/roue" className="btn alt" style={{ display: 'inline-flex', alignItems: 'center', gap: '6px', minHeight: '44px' }}>
          <Dices size={18} aria-hidden="true" /> Roue du Destin
        </Link>
      </div>
      <Library pages={JSON.parse(JSON.stringify(pages))} />
    </>
  );
}
