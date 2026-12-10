import { NextResponse } from 'next/server';
import { revalidatePath } from 'next/cache';
import { sql } from '@/lib/db';
import { exigerPoste } from '@/lib/roles';
import { imageDuFormulaire, ErreurImage, reponseErreurImage } from '@/lib/images';
import { PROPRIO_CATALOGUE, synchroniserCatalogue } from '@/lib/catalogueTomes';
import tomesJson from '../../../../../db/tomes.json';

export const dynamic = 'force-dynamic';

export async function GET() {
  const { erreur } = await exigerPoste('admin');
  if (erreur) return erreur;
  const lignes = await sql`SELECT id, ean, nom, type, collection, nb_pages, nb_pages_manuel, couverture
    FROM tome_catalog ORDER BY type, lower(nom)`;
  // Ce qui reste à appliquer de db/tomes.json : tomes absents, renommés ou dont le nombre de pages a changé.
  const parEan = new Map(lignes.map((t) => [t.ean, t]));
  const enAttente = tomesJson.filter((t) => {
    const b = parEan.get(t.ean);
    return !b || b.nom !== t.nom || (!b.nb_pages_manuel && b.nb_pages !== t.nb_pages);
  }).length;
  const tomes = lignes.map(({ ean, ...t }) => t);
  return NextResponse.json({ tomes, enAttente });
}

export async function PUT(req) {
  const { erreur } = await exigerPoste('admin');
  if (erreur) return erreur;
  const { id, nbPages } = await req.json().catch(() => ({}));
  const n = parseInt(nbPages, 10);
  if (!(n >= 1 && n <= 500)) return NextResponse.json({ error: 'Entre un nombre entre 1 et 500' }, { status: 400 });
  const [t] = await sql`UPDATE tome_catalog SET nb_pages = ${n}, nb_pages_manuel = true WHERE id = ${Number(id)} RETURNING id, nb_pages`;
  if (!t) return NextResponse.json({ error: 'Tome introuvable' }, { status: 404 });
  return NextResponse.json({ ok: true, nb_pages: t.nb_pages });
}

// Ajout d'un tome mystère ou d'un livre cozy, avec sa couverture.
export async function POST(req) {
  const { erreur } = await exigerPoste('admin');
  if (erreur) return erreur;
  try {
    const f = await req.formData();
    const type = f.get('type') === 'cozy' ? 'cozy' : f.get('type') === 'mystere' ? 'mystere' : null;
    const nom = String(f.get('nom') || '').trim().slice(0, 120);
    const auteur = String(f.get('auteur') || '').trim().slice(0, 80);
    const n = parseInt(f.get('nbPages'), 10);
    if (!type) return NextResponse.json({ error: 'Choisis le type.' }, { status: 400 });
    if (!nom) return NextResponse.json({ error: 'Écris le nom.' }, { status: 400 });
    if (!(n >= 1 && n <= 500)) return NextResponse.json({ error: 'Entre un nombre entre 1 et 500.' }, { status: 400 });
    const [doublon] = await sql`SELECT 1 FROM tome_catalog WHERE lower(nom) = lower(${nom}) LIMIT 1`;
    if (doublon) return NextResponse.json({ error: 'Ce nom existe déjà dans le catalogue.' }, { status: 400 });

    const image = await imageDuFormulaire(f.get('image'), { coteMax: 600 });
    const ean = `admin-${Date.now()}`;
    const couverture = image ? `/api/tomes/couverture?ean=${ean}` : null;
    const requetes = [sql`
      INSERT INTO tome_catalog (ean, nom, titre, type, editeur, collection, nb_pages, nb_pages_manuel, couverture)
      VALUES (${ean}, ${nom}, ${nom}, ${type}, ${auteur}, ${auteur}, ${n}, true, ${couverture})`];
    if (image) {
      requetes.push(sql`INSERT INTO tome_covers (user_id, tome_name, image_b64, image_type, updated_at)
        VALUES (${PROPRIO_CATALOGUE}, ${ean}, ${image.b64}, ${image.type}, NOW())`);
    }
    await sql.transaction(requetes);
    revalidatePath('/profil');
    const [t] = await sql`SELECT id, nom, type, collection, nb_pages, nb_pages_manuel, couverture FROM tome_catalog WHERE ean = ${ean}`;
    return NextResponse.json({ ok: true, tome: t });
  } catch (err) {
    if (err instanceof ErreurImage) return reponseErreurImage(err);
    console.error('Erreur POST /api/tomes/admin :', err);
    return NextResponse.json({ error: 'Erreur du serveur, réessaie.' }, { status: 500 });
  }
}

// Applique db/tomes.json à la base (remplace npm run db:tomes, faisable depuis le cellulaire).
export async function PATCH() {
  const { erreur } = await exigerPoste('admin');
  if (erreur) return erreur;
  try {
    const r = await synchroniserCatalogue(sql, tomesJson);
    revalidatePath('/profil');
    return NextResponse.json({ ok: true, renommes: r.renommes.length, nouveaux: r.nouveaux.length });
  } catch (err) {
    console.error('Erreur PATCH /api/tomes/admin :', err);
    return NextResponse.json({ error: 'Erreur du serveur, réessaie.' }, { status: 500 });
  }
}
