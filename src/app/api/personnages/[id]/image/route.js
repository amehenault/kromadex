import { sql } from '@/lib/db';
import { getUser } from '@/lib/auth';
import { enTetesImage } from '@/lib/images';

export const dynamic = 'force-dynamic';

// Vignette d'un personnage : l'image choisie (et recadrée) pour ce personnage,
// sinon la photo du dernier coloriage publié avec lui.
export async function GET(req, { params }) {
  const { id } = await params;
  const user = await getUser();
  if (!user) return new Response(null, { status: 404 });
  const n = parseInt(id, 10) || 0;
  let [r] = await sql`SELECT image_b64, 'p' || extract(epoch FROM maj_le)::bigint AS version FROM personnages WHERE id = ${n} AND image_b64 IS NOT NULL`;
  if (!r) {
    [r] = await sql`
      SELECT pg.image_b64, 'c' || pg.id || '-' || extract(epoch FROM coalesce(pg.publiee_le, pg.created_at))::bigint AS version
      FROM page_personnages pp JOIN pages pg ON pg.id = pp.page_id
      WHERE pp.personnage_id = ${n} AND pg.publiee AND pg.image_b64 IS NOT NULL
      ORDER BY pg.publiee_le DESC NULLS LAST, pg.created_at DESC LIMIT 1`;
  }
  if (!r) return new Response(null, { status: 404 });
  // Le navigateur revérifie à chaque fois : une nouvelle image apparaît tout de suite, sinon il garde la sienne (304).
  const etag = `"${r.version}"`;
  if (req.headers.get('if-none-match') === etag) {
    return new Response(null, { status: 304, headers: { ETag: etag, 'Cache-Control': 'private, no-cache' } });
  }
  const contenu = Buffer.from(r.image_b64, 'base64');
  const entetes = enTetesImage(contenu, 'private, no-cache');
  if (!entetes) return new Response(null, { status: 404 });
  return new Response(contenu, { headers: { ...entetes, ETag: etag } });
}
