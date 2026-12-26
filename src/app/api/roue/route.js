import { NextResponse } from 'next/server';
import { sql } from '@/lib/db';
import { getUser } from '@/lib/auth';
import { JOURS_QUETE_DESTIN, JOURS_PROLONGATION, peutProlonger, JOURS_PLANIF_MAX } from '@/lib/destin';
import { FUSEAU_REF, jourQuebec } from '@/lib/temps';

// Date de début choisie (AAAA-MM-JJ) : de demain à 6 mois plus tard, sinon null.
function debutValide(debut) {
  const d = String(debut || '');
  if (!/^\d{4}-\d{2}-\d{2}$/.test(d) || Number.isNaN(Date.parse(d))) return null;
  const demain = jourQuebec(new Date(Date.now() + 86400000));
  const limite = jourQuebec(new Date(Date.now() + JOURS_PLANIF_MAX * 86400000));
  return d >= demain && d <= limite ? d : null;
}

export const dynamic = 'force-dynamic';

export async function POST(req) {
  const user = await getUser();
  if (!user) return NextResponse.json({ error: 'Non autorisé' }, { status: 401 });
  const b = await req.json().catch(() => ({}));

  if (b.quete) {
    // Avec une date choisie avant de faire tourner la Roue : la quête commence ce jour-là (planification utilisée).
    const debut = b.debut ? debutValide(b.debut) : null;
    if (b.debut && !debut) return NextResponse.json({ error: 'Date invalide' }, { status: 400 });
    const maj = debut
      ? await sql`UPDATE roue_tirages SET quete_le = (${debut}::date)::timestamp AT TIME ZONE ${FUSEAU_REF}, planifiee = true
          WHERE id = ${Number(b.quete)} AND user_id = ${user.id} AND quete_le IS NULL RETURNING id`
      : await sql`UPDATE roue_tirages SET quete_le = COALESCE(quete_le, now())
          WHERE id = ${Number(b.quete)} AND user_id = ${user.id} RETURNING id`;
    if (!maj.length) return NextResponse.json({ error: 'Tirage introuvable' }, { status: 404 });
    return NextResponse.json({ ok: true });
  }

  const nom = String(b.tome || '').trim().slice(0, 120);
  const no = String(b.page || '').trim().slice(0, 10);
  if (!nom || !no) return NextResponse.json({ error: 'Tirage invalide' }, { status: 400 });
  const [t] = await sql`INSERT INTO roue_tirages (user_id, tome, page_no) VALUES (${user.id}, ${nom}, ${no}) RETURNING id`;
  await sql`DELETE FROM roue_tirages WHERE user_id = ${user.id} AND quete_le IS NULL AND id NOT IN (
    SELECT id FROM roue_tirages WHERE user_id = ${user.id} ORDER BY tire_le DESC LIMIT 20)`;
  return NextResponse.json({ ok: true, id: t.id });
}

export async function DELETE(req) {
  const user = await getUser();
  if (!user) return NextResponse.json({ error: 'Non autorisé' }, { status: 401 });
  const { quete } = await req.json().catch(() => ({}));
  const retire = await sql`DELETE FROM roue_tirages
    WHERE id = ${Number(quete) || 0} AND user_id = ${user.id} AND quete_le IS NOT NULL AND termine_le IS NULL RETURNING id`;
  if (!retire.length) return NextResponse.json({ error: 'Quête introuvable' }, { status: 404 });
  return NextResponse.json({ ok: true });
}

// Repousse une quête de 5 jours ; l'XP gagnée sera divisée par 2.
export async function PATCH(req) {
  const user = await getUser();
  if (!user) return NextResponse.json({ error: 'Non autorisé' }, { status: 401 });
  const { quete } = await req.json().catch(() => ({}));
  const [q] = await sql`SELECT prolongations FROM roue_tirages
    WHERE id = ${Number(quete) || 0} AND user_id = ${user.id} AND quete_le IS NOT NULL AND termine_le IS NULL`;
  if (!q) return NextResponse.json({ error: 'Quête introuvable' }, { status: 404 });
  if (!peutProlonger(q.prolongations)) return NextResponse.json({ error: 'Cette quête ne peut plus être repoussée.' }, { status: 400 });
  const [maj] = await sql`UPDATE roue_tirages SET prolongations = prolongations + 1
    WHERE id = ${Number(quete)} AND user_id = ${user.id} AND prolongations = ${q.prolongations}
    RETURNING prolongations, quete_le + make_interval(days => ${JOURS_QUETE_DESTIN} + ${JOURS_PROLONGATION} * prolongations) AS fin`;
  if (!maj) return NextResponse.json({ error: 'Réessaie.' }, { status: 409 });
  return NextResponse.json({ ok: true, prolongations: maj.prolongations, fin: maj.fin });
}

// Planifie une quête : elle commence à la date choisie, sans perdre d'XP. Une seule fois par quête.
export async function PUT(req) {
  const user = await getUser();
  if (!user) return NextResponse.json({ error: 'Non autorisé' }, { status: 401 });
  const { quete, debut } = await req.json().catch(() => ({}));
  const d = debutValide(debut);
  if (!d) return NextResponse.json({ error: 'Choisis une date entre demain et dans 6 mois.' }, { status: 400 });
  const [maj] = await sql`UPDATE roue_tirages SET quete_le = (${d}::date)::timestamp AT TIME ZONE ${FUSEAU_REF}, planifiee = true
    WHERE id = ${Number(quete) || 0} AND user_id = ${user.id} AND quete_le IS NOT NULL AND termine_le IS NULL AND NOT planifiee
    RETURNING quete_le AS debut, quete_le + make_interval(days => ${JOURS_QUETE_DESTIN} + ${JOURS_PROLONGATION} * prolongations) AS fin`;
  if (!maj) return NextResponse.json({ error: 'Cette quête a déjà été planifiée.' }, { status: 400 });
  return NextResponse.json({ ok: true, debut: maj.debut, fin: maj.fin });
}
