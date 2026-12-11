import { NextResponse } from 'next/server';
import { sql } from '@/lib/db';
import { getUser } from '@/lib/auth';

export const dynamic = 'force-dynamic';

export async function GET(req) {
  try {
    const user = await getUser();
    if (!user) return NextResponse.json({ error: 'Non autorisé' }, { status: 401 });

    const { searchParams } = new URL(req.url);
    const brandIdParam = searchParams.get('brandId');

    if (!brandIdParam) {
      return NextResponse.json({ colors: [] });
    }

    const brandId = parseInt(brandIdParam, 10);

    const colors = await sql`
      SELECT id, brand_id, color_code, color_name, hex_value 
      FROM marker_colors 
      WHERE brand_id = ${brandId}
      ORDER BY
        -- Codes avec lettres d'abord (A, B, R, RA…), classés par lettres puis par numéro (« A9 » avant « A10 »), puis les codes en chiffres seulement.
        (color_code ~ '^[0-9]'), lower(regexp_replace(color_code, '[0-9].*$', '')),
        nullif(substring(color_code from '([0-9]+)[^0-9]*$'), '')::bigint NULLS LAST,
        color_code, id
    `;

    return NextResponse.json({ colors: colors || [] });
  } catch (err) {
    console.error('Erreur API Colors :', err);
    return NextResponse.json({ error: 'Erreur du serveur, réessaie.', colors: [] }, { status: 500 });
  }
}