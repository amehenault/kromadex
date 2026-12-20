import { NextResponse } from 'next/server';
import { revalidatePath } from 'next/cache';
import { sql } from '@/lib/db';
import { getUser } from '@/lib/auth';
import { imageDuFormulaire, ErreurImage, reponseErreurImage } from '@/lib/images';
import { PROPRIO_CATALOGUE } from '@/lib/catalogueTomes';
import { isbn13 } from '@/lib/isbn';

export const dynamic = 'force-dynamic';

const AJOUTS_PAR_JOUR = 20;

// Base commune : un membre ajoute un livre manquant (code-barres, titre, couverture)
// ou la couverture d'un livre qui n'en a pas encore.
export async function POST(req) {
  const user = await getUser();
  if (!user) return NextResponse.json({ error: 'Non autorisé' }, { status: 401 });
  try {
    const f = await req.formData();
    const image = await imageDuFormulaire(f.get('image'), { coteMax: 600 });

    if (f.get('action') === 'couverture') {
      if (!image) return NextResponse.json({ error: 'Choisis une photo de la couverture.' }, { status: 400 });
      const [t] = await sql`SELECT id, ean, couverture FROM tome_catalog WHERE id = ${Number(f.get('id'))}`;
      if (!t) return NextResponse.json({ error: 'Livre introuvable.' }, { status: 404 });
      if (t.couverture) return NextResponse.json({ error: 'Ce livre a déjà une couverture.' }, { status: 409 });
      const couverture = `/api/tomes/couverture?ean=${encodeURIComponent(t.ean)}&v=${Date.now()}`;
      await sql.transaction([
        sql`INSERT INTO tome_covers (user_id, tome_name, image_b64, image_type, updated_at)
          VALUES (${PROPRIO_CATALOGUE}, ${t.ean}, ${image.b64}, ${image.type}, NOW())
          ON CONFLICT (user_id, tome_name) DO UPDATE SET image_b64 = excluded.image_b64, image_type = excluded.image_type, updated_at = NOW()`,
        sql`UPDATE tome_catalog SET couverture = ${couverture} WHERE id = ${t.id}`,
      ]);
      revalidatePath('/profil');
      return NextResponse.json({ ok: true, couverture });
    }

    const ean = isbn13(f.get('isbn'));
    const nom = String(f.get('nom') || '').trim().slice(0, 120);
    const editeur = String(f.get('editeur') || '').trim().slice(0, 80);
    const type = f.get('type') === 'cozy' ? 'cozy' : 'mystere';
    const n = parseInt(f.get('nbPages'), 10);
    if (!ean) return NextResponse.json({ error: 'Code-barres invalide : vérifie les 13 chiffres sous le code-barres.' }, { status: 400 });
    if (!nom) return NextResponse.json({ error: 'Écris le titre.' }, { status: 400 });
    if (f.get('nbPages') && !(n >= 1 && n <= 500)) return NextResponse.json({ error: 'Entre un nombre de pages entre 1 et 500.' }, { status: 400 });

    const [existant] = await sql`SELECT id, ean, nom, autre_nom, titre, type, editeur, collection, nb_pages, couverture, url FROM tome_catalog WHERE ean = ${ean} OR lower(nom) = lower(${nom}) LIMIT 1`;
    if (existant) return NextResponse.json({ error: `Ce livre est déjà dans le catalogue : ${existant.nom}.`, tome: existant }, { status: 409 });

    const [{ nb }] = await sql`SELECT count(*)::int AS nb FROM tome_catalog WHERE ajoute_par = ${user.id} AND ajoute_le > now() - interval '1 day'`;
    if (nb >= AJOUTS_PAR_JOUR) return NextResponse.json({ error: 'Limite d’ajouts atteinte pour aujourd’hui.' }, { status: 429 });

    const couverture = image ? `/api/tomes/couverture?ean=${ean}&v=${Date.now()}` : null;
    const requetes = [sql`
      INSERT INTO tome_catalog (ean, nom, titre, type, editeur, collection, nb_pages, nb_pages_manuel, couverture, ajoute_par, ajoute_le)
      VALUES (${ean}, ${nom}, ${nom}, ${type}, ${editeur}, ${editeur}, ${n || null}, ${Boolean(n)}, ${couverture}, ${user.id}, NOW())`];
    if (image) {
      requetes.push(sql`INSERT INTO tome_covers (user_id, tome_name, image_b64, image_type, updated_at)
        VALUES (${PROPRIO_CATALOGUE}, ${ean}, ${image.b64}, ${image.type}, NOW())
        ON CONFLICT (user_id, tome_name) DO UPDATE SET image_b64 = excluded.image_b64, image_type = excluded.image_type, updated_at = NOW()`);
    }
    await sql.transaction(requetes);
    revalidatePath('/profil');
    const [tome] = await sql`SELECT id, ean, nom, autre_nom, titre, type, editeur, collection, nb_pages, couverture, url FROM tome_catalog WHERE ean = ${ean}`;
    return NextResponse.json({ ok: true, tome: { ...tome, moyenne: null, nb_avis: 0 } });
  } catch (err) {
    if (err instanceof ErreurImage) return reponseErreurImage(err);
    console.error('Erreur POST /api/tomes/communaute :', err);
    return NextResponse.json({ error: 'Erreur du serveur, réessaie.' }, { status: 500 });
  }
}
