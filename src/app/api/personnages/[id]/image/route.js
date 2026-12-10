import { sql } from '@/lib/db';
import { getUser } from '@/lib/auth';
import { enTetesImage } from '@/lib/images';

export const dynamic = 'force-dynamic';

export async function GET(req, { params }) {
  const { id } = await params;
  const user = await getUser();
  if (!user) return new Response(null, { status: 404 });
  const rond = new URL(req.url).searchParams.has('rond');
  const [r] = await sql`SELECT CASE WHEN ${rond}::boolean THEN COALESCE(vignette_b64, image_b64) ELSE image_b64 END AS image_b64 FROM personnages
    WHERE id = ${parseInt(id, 10) || 0} AND image_b64 IS NOT NULL AND (user_id = ${user.id} OR partagee)`;
  if (!r) return new Response(null, { status: 404 });
  const contenu = Buffer.from(r.image_b64, 'base64');
  const versionnee = new URL(req.url).searchParams.has('v');
  const entetes = enTetesImage(contenu, versionnee ? 'private, max-age=86400' : 'private, no-cache');
  if (!entetes) return new Response(null, { status: 404 });
  return new Response(contenu, { headers: entetes });
}
