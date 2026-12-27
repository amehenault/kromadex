import { NextResponse } from 'next/server';
import { sql } from '@/lib/db';
import { getUser } from '@/lib/auth';
import { trierParCode } from '@/lib/ordreCrayons';

export const dynamic = 'force-dynamic';

// La colonne quantite est créée au besoin (une fois par démarrage du serveur) : rien à lancer à la main dans Neon.
let colonnePrete = null;
const assurerQuantite = () => {
  colonnePrete ||= sql`ALTER TABLE crayons_a_racheter ADD COLUMN IF NOT EXISTS quantite int NOT NULL DEFAULT 1`
    .then(() => true)
    .catch((e) => { console.error('Colonne quantite (crayons_a_racheter) :', e); colonnePrete = null; return false; });
  return colonnePrete;
};

export async function GET() {
  const user = await getUser();
  if (!user) return NextResponse.json({ error: 'Non autorisé' }, { status: 401 });
  await assurerQuantite();
  const requete = (avecQuantite) => sql`
    SELECT mc.id, mc.color_code AS code, mc.color_name AS nom, mc.hex_value AS hex, mb.id AS pack,
           concat_ws(' - ', nullif(trim(mb.brand_name), ''), nullif(trim(mb.sub_type), ''), nullif(trim(mb.range_name), '')) AS nom_pack,
           trim(mb.brand_name) AS marque, nullif(trim(mb.sub_type), '') AS sorte, nullif(trim(mb.range_name), '') AS coffret,
           ${avecQuantite ? sql`r.quantite` : sql`1`} AS quantite
    FROM crayons_a_racheter r
    JOIN marker_colors mc ON mc.id = r.color_id
    JOIN marker_brands mb ON mb.id = mc.brand_id
    WHERE r.user_id = ${user.id}
    ORDER BY mb.brand_name, mb.range_name, mc.id`;
  // Tant que la colonne quantite n'existe pas encore en base, chaque crayon compte pour 1.
  const crayons = await requete(true).catch((e) => (e?.code === '42703' ? requete(false) : Promise.reject(e)));
  return NextResponse.json({ crayons: trierParCode(crayons, 'code', (c) => c.pack) });
}

export async function POST(req) {
  const user = await getUser();
  if (!user) return NextResponse.json({ error: 'Non autorisé' }, { status: 401 });
  const { colorId, action, quantite } = await req.json().catch(() => ({}));
  const id = parseInt(colorId, 10);
  if (!id) return NextResponse.json({ error: 'Crayon introuvable.' }, { status: 400 });
  if (action === 'QTE') {
    const n = Math.min(99, Math.max(1, parseInt(quantite, 10) || 1));
    await assurerQuantite();
    try {
      await sql`UPDATE crayons_a_racheter SET quantite = ${n} WHERE user_id = ${user.id} AND color_id = ${id}`;
    } catch (e) {
      if (e?.code === '42703') return NextResponse.json({ error: 'La quantité n’est pas encore activée.' }, { status: 503 });
      throw e;
    }
    const [ligne] = await sql`SELECT quantite FROM crayons_a_racheter WHERE user_id = ${user.id} AND color_id = ${id}`;
    if (!ligne) return NextResponse.json({ error: 'Ce crayon n’est plus dans ta liste.' }, { status: 404 });
    return NextResponse.json({ success: true, quantite: ligne.quantite });
  }
  if (action === 'REMOVE') {
    await sql`DELETE FROM crayons_a_racheter WHERE user_id = ${user.id} AND color_id = ${id}`;
  } else {
    const [c] = await sql`SELECT id FROM marker_colors WHERE id = ${id}`;
    if (!c) return NextResponse.json({ error: 'Crayon introuvable.' }, { status: 404 });
    await sql`INSERT INTO crayons_a_racheter (user_id, color_id) VALUES (${user.id}, ${id}) ON CONFLICT DO NOTHING`;
  }
  return NextResponse.json({ success: true });
}
