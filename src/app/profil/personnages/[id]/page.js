import { redirect, notFound } from 'next/navigation';
import { sql } from '@/lib/db';
import { getUser } from '@/lib/auth';
import { getUserProfile } from '@/lib/user';
import EditeurPersonnage from './editeurPersonnage';
import { ajouterCouleursDesSections } from '@/lib/personnages';

export const dynamic = 'force-dynamic';

// Un personnage est commun à tout le monde ; les couleurs viennent de ma fiche (créée au besoin).
export default async function PersonnagePage({ params }) {
  const { id } = await params;
  const user = await getUser();
  if (!user) redirect('/login');
  const [p] = await sql`
    SELECT id, user_id, nom, univers, maj_le, EXISTS (SELECT 1 FROM page_personnages ppv JOIN pages pgv ON pgv.id = ppv.page_id WHERE ppv.personnage_id = personnages.id AND pgv.publiee AND pgv.image_b64 IS NOT NULL) AS a_image,
      (image_b64 IS NOT NULL AND image_page_id = (SELECT pg.id FROM page_personnages pp JOIN pages pg ON pg.id = pp.page_id WHERE pp.personnage_id = personnages.id AND pg.publiee AND pg.image_b64 IS NOT NULL ORDER BY pg.publiee_le DESC NULLS LAST, pg.created_at DESC LIMIT 1)) AS image_propre, EXISTS (SELECT 1 FROM page_personnages ppv JOIN pages pgv ON pgv.id = ppv.page_id WHERE ppv.personnage_id = personnages.id AND pgv.publiee AND pgv.image_b64 IS NOT NULL) AS a_image_coloriage
    FROM personnages WHERE id = ${parseInt(id, 10) || 0}`;
  if (!p) notFound();
  await sql`INSERT INTO personnage_fiches (user_id, personnage_id) VALUES (${user.id}, ${p.id}) ON CONFLICT (user_id, personnage_id) DO NOTHING`;
  const coloriages = await sql`
    SELECT pg.id, pg.title, pg.tome, pg.page_no, pg.codes, OCTET_LENGTH(pg.image_b64) AS img_size
    FROM page_personnages pp JOIN pages pg ON pg.id = pp.page_id
    WHERE pp.personnage_id = ${p.id} AND pg.user_id = ${user.id}
    ORDER BY lower(pg.tome), pg.page_no, pg.created_at`;
  await ajouterCouleursDesSections(user.id, p.id, coloriages.map((c) => c.codes), { seulementSiVide: true }).catch(() => false);
  const mesColoriages = await sql`SELECT id, title, tome, page_no FROM pages WHERE user_id = ${user.id} ORDER BY created_at DESC`;
  const [fiche] = await sql`SELECT codes, partagee, maj_le FROM personnage_fiches WHERE user_id = ${user.id} AND personnage_id = ${p.id}`;
  const role = (await getUserProfile(user.id))?.role || '';
  const personnage = {
    id: p.id, nom: p.nom, univers: p.univers, maj_le: p.maj_le, a_image: p.a_image, image_propre: p.image_propre, a_image_coloriage: p.a_image_coloriage,
    codes: fiche.codes, partagee: fiche.partagee, fiche_maj: fiche.maj_le,
    peutRenommer: String(p.user_id) === String(user.id) || role === 'admin',
  };
  return <EditeurPersonnage personnage={JSON.parse(JSON.stringify(personnage))} coloriages={JSON.parse(JSON.stringify(coloriages))} mesColoriages={JSON.parse(JSON.stringify(mesColoriages))} />;
}
