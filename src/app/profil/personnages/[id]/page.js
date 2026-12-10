import { redirect, notFound } from 'next/navigation';
import { sql } from '@/lib/db';
import { getUser } from '@/lib/auth';
import EditeurPersonnage from './editeurPersonnage';
import { ajouterCouleursDesSections } from '@/lib/personnages';

export const dynamic = 'force-dynamic';

export default async function PersonnagePage({ params }) {
  const { id } = await params;
  const user = await getUser();
  if (!user) redirect('/login');
  const [personnage] = await sql`
    SELECT id, nom, univers, codes, partagee, maj_le, (image_b64 IS NOT NULL) AS a_image
    FROM personnages WHERE id = ${parseInt(id, 10) || 0} AND user_id = ${user.id}`;
  if (!personnage) notFound();
  const coloriages = await sql`
    SELECT p.id, p.title, p.tome, p.page_no, p.codes, OCTET_LENGTH(p.image_b64) AS img_size
    FROM page_personnages pp JOIN pages p ON p.id = pp.page_id
    WHERE pp.personnage_id = ${personnage.id} AND p.user_id = ${user.id}
    ORDER BY lower(p.tome), p.page_no, p.created_at`;
  if (await ajouterCouleursDesSections(user.id, personnage.id, coloriages.map((c) => c.codes), { seulementSiVide: true }).catch(() => false)) {
    personnage.codes = (await sql`SELECT codes FROM personnages WHERE id = ${personnage.id}`)[0].codes;
  }
  return <EditeurPersonnage personnage={JSON.parse(JSON.stringify(personnage))} coloriages={JSON.parse(JSON.stringify(coloriages))} />;
}
