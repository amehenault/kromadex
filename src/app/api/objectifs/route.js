import { NextResponse } from 'next/server';
import { sql } from '@/lib/db';
import { getUser } from '@/lib/auth';
import { listerObjectifs, terminerObjectif, assurerColonnes, MAX_OBJECTIFS_ACTIFS } from '@/lib/objectifs';

export const dynamic = 'force-dynamic';

export async function GET() {
  const user = await getUser();
  if (!user) return NextResponse.json({ error: 'Non autorisé' }, { status: 401 });
  return NextResponse.json({ objectifs: await listerObjectifs(user.id) });
}

export async function POST(req) {
  const user = await getUser();
  if (!user) return NextResponse.json({ error: 'Non autorisé' }, { status: 401 });
  const b = await req.json().catch(() => ({}));
  const genre = ['annee', 'mois', 'tome'].includes(b.genre) ? b.genre : 'libre';
  if (genre !== 'libre') {
    const cible = parseInt(b.cible, 10);
    const tomeChoisi = String(b.tome || '').trim().slice(0, 60);
    const anneeActuelle = Number(new Date().toLocaleString('en-CA', { timeZone: 'America/Toronto', year: 'numeric' }));
    const annee = parseInt(b.annee, 10) || anneeActuelle;
    if (genre === 'tome') {
      if (!tomeChoisi) return NextResponse.json({ error: 'Choisis le tome ou le livre' }, { status: 400 });
      if (!(cible >= 1 && cible <= 100)) return NextResponse.json({ error: 'Le pourcentage doit être entre 1 et 100' }, { status: 400 });
    } else if (!(cible >= 1 && cible <= 9999)) {
      return NextResponse.json({ error: 'Écris un nombre de coloriages' }, { status: 400 });
    }
    if (genre === 'annee' && (annee < anneeActuelle || annee > anneeActuelle + 5)) return NextResponse.json({ error: 'Choisis cette année ou une année à venir' }, { status: 400 });
    if (!(await assurerColonnes())) return NextResponse.json({ error: 'Les objectifs mesurés ne sont pas encore disponibles, réessaie dans un instant.' }, { status: 503 });
    const [{ n }] = await sql`SELECT count(*)::int AS n FROM objectifs_perso WHERE user_id = ${user.id} AND termine_le IS NULL`;
    if (n >= MAX_OBJECTIFS_ACTIFS) return NextResponse.json({ error: `Tu as déjà ${MAX_OBJECTIFS_ACTIFS} objectifs en cours` }, { status: 400 });
    await sql`INSERT INTO objectifs_perso (user_id, texte, tome, page_no, genre, cible, annee)
              VALUES (${user.id}, '', ${genre === 'tome' ? tomeChoisi : ''}, '', ${genre}, ${cible}, ${genre === 'annee' ? annee : null})`;
    return NextResponse.json({ objectifs: await listerObjectifs(user.id) });
  }
  const texte = String(b.texte || '').trim().slice(0, 200);
  const tome = String(b.tome || '').trim().slice(0, 60);
  const page = String(b.page_no || '').trim().slice(0, 10);
  if (!texte && !(tome && page)) return NextResponse.json({ error: 'Écris ton objectif ou choisis un tome et une page' }, { status: 400 });
  if (page && !/^\d+$/.test(page)) return NextResponse.json({ error: 'Le numéro de page doit être un nombre' }, { status: 400 });
  const [{ n }] = await sql`SELECT count(*)::int AS n FROM objectifs_perso WHERE user_id = ${user.id} AND termine_le IS NULL`;
  if (n >= MAX_OBJECTIFS_ACTIFS) return NextResponse.json({ error: `Tu as déjà ${MAX_OBJECTIFS_ACTIFS} objectifs en cours` }, { status: 400 });
  await sql`INSERT INTO objectifs_perso (user_id, texte, tome, page_no) VALUES (${user.id}, ${texte}, ${tome}, ${tome ? page : ''})`;
  return NextResponse.json({ objectifs: await listerObjectifs(user.id) });
}

export async function PATCH(req) {
  const user = await getUser();
  if (!user) return NextResponse.json({ error: 'Non autorisé' }, { status: 401 });
  const { id } = await req.json().catch(() => ({}));
  const r = await terminerObjectif(user.id, id);
  if (!r) return NextResponse.json({ error: 'Objectif introuvable' }, { status: 404 });
  return NextResponse.json({ ...r, objectifs: await listerObjectifs(user.id) });
}

export async function DELETE(req) {
  const user = await getUser();
  if (!user) return NextResponse.json({ error: 'Non autorisé' }, { status: 401 });
  const { id } = await req.json().catch(() => ({}));
  await sql`DELETE FROM objectifs_perso WHERE id = ${Number(id) || 0} AND user_id = ${user.id}`;
  return NextResponse.json({ objectifs: await listerObjectifs(user.id) });
}
