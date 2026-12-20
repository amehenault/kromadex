import { sql } from '@/lib/db';
import { getUser } from '@/lib/auth';
import { enTetesImage } from '@/lib/images';

export const dynamic = 'force-dynamic';

// Vignette d'un personnage : la photo du dernier coloriage publié par un membre avec ce personnage.
// Aucune image n'est stockée pour le personnage lui-même.
export async function GET(req, { params }) {
  const { id } = await params;
  const user = await getUser();
  if (!user) return new Response(null, { status: 404 });
  const [r] = await sql`
    SELECT pg.image_b64 FROM page_personnages pp JOIN pages pg ON pg.id = pp.page_id
    WHERE pp.personnage_id = ${parseInt(id, 10) || 0} AND pg.publiee AND pg.image_b64 IS NOT NULL
    ORDER BY pg.publiee_le DESC NULLS LAST, pg.created_at DESC LIMIT 1`;
  if (!r) return new Response(null, { status: 404 });
  const contenu = Buffer.from(r.image_b64, 'base64');
  const entetes = enTetesImage(contenu, 'private, max-age=300');
  if (!entetes) return new Response(null, { status: 404 });
  return new Response(contenu, { headers: entetes });
}
