import { sql } from '@/lib/db';
import { enTetesImage } from '@/lib/images';
import { PROPRIO_CATALOGUE } from '@/lib/catalogueTomes';

export const dynamic = 'force-dynamic';

// Couverture d'un tome ou d'un livre ajouté depuis l'espace admin (rangée dans tome_covers sous le propriétaire « catalogue »).
export async function GET(req) {
  const ean = new URL(req.url).searchParams.get('ean') || '';
  if (!ean) return new Response(null, { status: 404 });
  const [r] = await sql`SELECT image_b64 FROM tome_covers WHERE user_id = ${PROPRIO_CATALOGUE} AND tome_name = ${ean}`;
  if (!r?.image_b64) return new Response(null, { status: 404 });
  const contenu = Buffer.from(r.image_b64, 'base64');
  return new Response(contenu, { headers: enTetesImage(contenu, 'public, max-age=86400') });
}
