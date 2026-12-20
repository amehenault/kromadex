import { sql } from '@/lib/db';
import { getUser } from '@/lib/auth';
import { enTetesImage } from '@/lib/images';

export const dynamic = 'force-dynamic';

// Vignette d'un personnage : la photo du dernier coloriage publié par un membre avec ce personnage,
// recadrée si quelqu'un l'a rognée. Aucune autre image n'est jamais montrée.
export async function GET(req, { params }) {
  const { id } = await params;
  const user = await getUser();
  if (!user) return new Response(null, { status: 404 });
  const n = parseInt(id, 10) || 0;
  // Le dernier coloriage publié avec ce personnage ; son recadrage s'il y en a un (sauf avec ?brut=1, pour recadrer à nouveau).
  const [page] = await sql`
    SELECT pg.id, pg.image_b64, extract(epoch FROM coalesce(pg.publiee_le, pg.created_at))::bigint AS quand
    FROM page_personnages pp JOIN pages pg ON pg.id = pp.page_id
    WHERE pp.personnage_id = ${n} AND pg.publiee AND pg.image_b64 IS NOT NULL
    ORDER BY pg.publiee_le DESC NULLS LAST, pg.created_at DESC LIMIT 1`;
  if (!page) return new Response(null, { status: 404 });
  let r = { image_b64: page.image_b64, version: `c${page.id}-${page.quand}` };
  if (!new URL(req.url).searchParams.has('brut')) {
    const [rogne] = await sql`SELECT image_b64, extract(epoch FROM maj_le)::bigint AS quand FROM personnages
      WHERE id = ${n} AND image_b64 IS NOT NULL AND image_page_id = ${page.id}`;
    if (rogne) r = { image_b64: rogne.image_b64, version: `r${page.id}-${rogne.quand}` };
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
