import { NextResponse } from 'next/server';
import { sql } from '@/lib/db';
import { getUser } from '@/lib/auth';
import { imageDuFormulaire, ErreurImage, reponseErreurImage, COTE } from '@/lib/images';
import { lireCodesPersonnage, aDesCouleurs, crayonsDe } from '@/lib/personnages';
import { partPossedee, TOLERANCE_MANQUANTS } from '@/lib/possession';

export const dynamic = 'force-dynamic';

const MAX_PERSONNAGES = 500;
const txt = (v, n) => String(v ?? '').replace(/\s+/g, ' ').trim().slice(0, n);
const motif = (q) => `%${q.replace(/[\\%_]/g, (c) => `\\${c}`)}%`;

export async function GET(req) {
  const user = await getUser();
  if (!user) return NextResponse.json({ error: 'Non autorisé' }, { status: 401 });
  const q = new URL(req.url).searchParams;
  const moi = user.id;

  if (q.get('vue') === 'mes') {
    const personnages = await sql`
      SELECT pe.id, pe.nom, pe.univers, pe.codes, pe.partagee, pe.maj_le, (pe.image_b64 IS NOT NULL) AS a_image,
             (SELECT count(*)::int FROM page_personnages pp WHERE pp.personnage_id = pe.id) AS nb_coloriages
      FROM personnages pe WHERE pe.user_id = ${moi}
      ORDER BY lower(pe.nom)`;
    return NextResponse.json({ personnages });
  }

  if (q.get('vue') === 'communaute') {
    const recherche = txt(q.get('q'), 60);
    const avecMesCrayons = q.get('mes_crayons') === '1';
    const liste = await sql`
      SELECT pe.id, pe.nom, pe.univers, pe.codes, pe.maj_le, (pe.image_b64 IS NOT NULL) AS a_image,
             u.id AS auteur_id, u.pseudo, u.name, u.role, (u.avatar_b64 IS NOT NULL) AS a_avatar, u.avatar_maj,
             (SELECT count(*)::int FROM personnage_likes l WHERE l.personnage_id = pe.id) AS likes,
             EXISTS (SELECT 1 FROM personnage_likes l WHERE l.personnage_id = pe.id AND l.user_id = ${moi}) AS aime
      FROM personnages pe JOIN users u ON u.id = pe.user_id
      WHERE pe.partagee AND pe.publie_le IS NOT NULL
        AND (${recherche} = '' OR pe.nom ILIKE ${motif(recherche)} OR pe.univers ILIKE ${motif(recherche)})
      ORDER BY likes DESC, pe.publie_le DESC LIMIT 400`;
    let personnages = liste;
    let sansCrayons = false;
    if (avecMesCrayons) {
      const crayons = (await crayonsDe(moi)).filter((c) => c.code);
      sansCrayons = !crayons.length;
      personnages = liste
        .map((p) => ({ ...p, part: partPossedee(p.codes, crayons) }))
        .filter((p) => p.part !== null && p.part >= 1 - TOLERANCE_MANQUANTS)
        .sort((a, b) => b.part - a.part || b.likes - a.likes);
    }
    return NextResponse.json({ personnages: personnages.slice(0, 80), sansCrayons });
  }

  const id = parseInt(q.get('id'), 10) || 0;
  const [personnage] = await sql`
    SELECT pe.id, pe.nom, pe.univers, pe.codes, pe.partagee, pe.maj_le, (pe.image_b64 IS NOT NULL) AS a_image,
           u.id AS auteur_id, u.pseudo, u.name, u.role, (u.avatar_b64 IS NOT NULL) AS a_avatar, u.avatar_maj,
           (SELECT count(*)::int FROM personnage_likes l WHERE l.personnage_id = pe.id) AS likes,
           EXISTS (SELECT 1 FROM personnage_likes l WHERE l.personnage_id = pe.id AND l.user_id = ${moi}) AS aime,
           (pe.user_id = ${moi}) AS mien
    FROM personnages pe JOIN users u ON u.id = pe.user_id
    WHERE pe.id = ${id} AND (pe.user_id = ${moi} OR pe.partagee)`;
  if (!personnage) return NextResponse.json({ error: 'Introuvable' }, { status: 404 });
  personnage.coloriages = await sql`
    SELECT p.id, p.title, p.tome, p.page_no, p.codes, OCTET_LENGTH(p.image_b64) AS img_size
    FROM page_personnages pp JOIN pages p ON p.id = pp.page_id
    WHERE pp.personnage_id = ${id} AND (${personnage.mien}::boolean OR p.publiee)
    ORDER BY lower(p.tome), p.page_no, p.created_at`;
  return NextResponse.json({ personnage });
}

export async function POST(req) {
  const user = await getUser();
  if (!user) return NextResponse.json({ error: 'Non autorisé' }, { status: 401 });
  const moi = user.id;

  if ((req.headers.get('content-type') || '').includes('application/json')) {
    const corps = await req.json().catch(() => ({}));
    if (corps.like) {
      const id = parseInt(corps.like, 10) || 0;
      if (!(await sql`SELECT 1 FROM personnages WHERE id = ${id} AND partagee`).length) return NextResponse.json({ error: 'Introuvable' }, { status: 404 });
      const retire = await sql`DELETE FROM personnage_likes WHERE user_id = ${moi} AND personnage_id = ${id} RETURNING 1`;
      if (!retire.length) await sql`INSERT INTO personnage_likes (user_id, personnage_id) VALUES (${moi}, ${id}) ON CONFLICT DO NOTHING`;
      const [{ n }] = await sql`SELECT count(*)::int AS n FROM personnage_likes WHERE personnage_id = ${id}`;
      return NextResponse.json({ aime: !retire.length, likes: n });
    }
    const [{ n }] = await sql`SELECT count(*)::int AS n FROM personnages WHERE user_id = ${moi}`;
    if (n >= MAX_PERSONNAGES) return NextResponse.json({ error: `${MAX_PERSONNAGES} personnages au maximum` }, { status: 400 });
    if (corps.copier) {
      const id = parseInt(corps.copier, 10) || 0;
      const [copie] = await sql`
        INSERT INTO personnages (user_id, nom, univers, codes, image_b64, image_type, vignette_b64, partagee)
        SELECT ${moi}, nom, univers, codes, image_b64, image_type, vignette_b64, false FROM personnages
        WHERE id = ${id} AND (partagee OR user_id = ${moi})
        RETURNING id`;
      if (!copie) return NextResponse.json({ error: 'Introuvable' }, { status: 404 });
      return NextResponse.json({ ok: true, id: copie.id });
    }
    const nom = txt(corps.nom, 80);
    if (!nom) return NextResponse.json({ error: 'Écris le nom du personnage' }, { status: 400 });
    const [cree] = await sql`INSERT INTO personnages (user_id, nom, univers) VALUES (${moi}, ${nom}, ${txt(corps.univers, 80)}) RETURNING id, nom`;
    return NextResponse.json({ ok: true, id: cree.id, nom: cree.nom });
  }

  try {
    const f = await req.formData();
    const id = parseInt(f.get('id'), 10) || 0;
    const nom = txt(f.get('nom'), 80);
    if (!nom) return NextResponse.json({ error: 'Écris le nom du personnage' }, { status: 400 });
    const univers = txt(f.get('univers'), 80);
    const codes = lireCodesPersonnage(f.get('codes'));
    const partagee = f.get('partagee') === '1';
    const publier = partagee && aDesCouleurs(codes);
    const image = await imageDuFormulaire(f.get('image'), { coteMax: COTE.couverture });
    const vignette = await imageDuFormulaire(f.get('vignette'), { coteMax: 400 });
    const retirerImage = f.get('retirer_image') === '1';

    const [maj] = await sql`
      UPDATE personnages SET nom = ${nom}, univers = ${univers}, codes = ${JSON.stringify(codes)}::jsonb, partagee = ${partagee},
        publie_le = CASE WHEN ${publier}::boolean THEN COALESCE(publie_le, now()) ELSE publie_le END, maj_le = now(),
        image_b64 = CASE WHEN ${Boolean(image)}::boolean THEN ${image?.b64 ?? null} WHEN ${retirerImage}::boolean THEN NULL ELSE image_b64 END,
        image_type = CASE WHEN ${Boolean(image)}::boolean THEN ${image?.type ?? null} WHEN ${retirerImage}::boolean THEN NULL ELSE image_type END,
        vignette_b64 = CASE WHEN ${Boolean(vignette)}::boolean THEN ${vignette?.b64 ?? null} WHEN ${Boolean(image) || retirerImage}::boolean THEN NULL ELSE vignette_b64 END
      WHERE id = ${id} AND user_id = ${moi} RETURNING id`;
    if (!maj) return NextResponse.json({ error: 'Personnage introuvable' }, { status: 404 });
    return NextResponse.json({ ok: true, id: maj.id });
  } catch (e) {
    if (e instanceof ErreurImage) return reponseErreurImage(e);
    console.error('Erreur personnage :', e);
    return NextResponse.json({ error: 'Erreur serveur' }, { status: 500 });
  }
}

export async function DELETE(req) {
  const user = await getUser();
  if (!user) return NextResponse.json({ error: 'Non autorisé' }, { status: 401 });
  const { id } = await req.json().catch(() => ({}));
  const retire = await sql`DELETE FROM personnages WHERE id = ${parseInt(id, 10) || 0} AND user_id = ${user.id} RETURNING id`;
  if (!retire.length) return NextResponse.json({ error: 'Personnage introuvable' }, { status: 404 });
  return NextResponse.json({ ok: true });
}
