import { NextResponse } from 'next/server';
import { sql } from '@/lib/db';
import { getUser } from '@/lib/auth';
import { exigerPoste } from '@/lib/roles';
import { traiterImage, ErreurImage } from '@/lib/images';

export const dynamic = 'force-dynamic';

export async function GET(req) {
  const user = await getUser();
  if (!user) return new NextResponse('Non autorisé', { status: 401 });
  const params = new URL(req.url).searchParams;
  const id = Number(params.get('id')) || 0;
  // champ=fond : le fond de l'aventure ; sinon l'illustration (image du dragon des épopées).
  const [a] = params.get('champ') === 'fond'
    ? await sql`SELECT fond_b64 AS b64, fond_type AS type FROM aventures WHERE id = ${id} AND fond_b64 IS NOT NULL`
    : await sql`SELECT illustration_b64 AS b64, illustration_type AS type FROM aventures WHERE id = ${id} AND illustration_b64 IS NOT NULL`;
  if (!a) return new NextResponse('Introuvable', { status: 404 });
  return new NextResponse(Buffer.from(a.b64, 'base64'), {
    headers: { 'Content-Type': a.type, 'Cache-Control': 'private, max-age=31536000, immutable', 'X-Content-Type-Options': 'nosniff' },
  });
}

export async function POST(req) {
  const { erreur } = await exigerPoste('admin');
  if (erreur) return erreur;
  const f = await req.formData().catch(() => null);
  const id = Number(f?.get('id')) || 0;
  const fichier = f?.get('image');
  if (!id || !fichier || typeof fichier !== 'object') return NextResponse.json({ error: 'Image manquante' }, { status: 400 });
  try {
    const fond = f.get('champ') === 'fond';
    const img = await traiterImage(Buffer.from(await fichier.arrayBuffer()), { coteMax: fond ? 1200 : 900, qualite: 82 });
    const maj = fond
      ? await sql`UPDATE aventures SET fond_b64 = ${img.b64}, fond_type = ${img.type}, fond_maj = now() WHERE id = ${id} RETURNING id`
      : await sql`UPDATE aventures SET illustration_b64 = ${img.b64}, illustration_type = ${img.type}, illustration_maj = now() WHERE id = ${id} RETURNING id`;
    if (!maj.length) return NextResponse.json({ error: 'Aventure introuvable' }, { status: 404 });
    return NextResponse.json({ ok: true });
  } catch (e) {
    if (e instanceof ErreurImage) return NextResponse.json({ error: e.message }, { status: e.status });
    throw e;
  }
}

export async function DELETE(req) {
  const { erreur } = await exigerPoste('admin');
  if (erreur) return erreur;
  const { id, champ } = await req.json().catch(() => ({}));
  if (champ === 'fond') await sql`UPDATE aventures SET fond_b64 = NULL, fond_type = NULL, fond_maj = now() WHERE id = ${Number(id) || 0}`;
  else await sql`UPDATE aventures SET illustration_b64 = NULL, illustration_type = NULL, illustration_maj = now() WHERE id = ${Number(id) || 0}`;
  return NextResponse.json({ ok: true });
}
