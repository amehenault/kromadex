import { NextResponse } from 'next/server';
import { revalidatePath } from 'next/cache';
import { sql } from '@/lib/db';
import { getUser } from '@/lib/auth';
import { lirePublication, lirePalette } from '@/lib/pages';
import { accorderSerie } from '@/lib/series';
import { accorderXPColoriage } from '@/lib/xpColoriage';
import { imageDuFormulaire, ErreurImage, reponseErreurImage, COTE } from '@/lib/images';
import { enregistrerMotsEnAttente } from '@/lib/motsCles';
import { verifierParrainage } from '@/lib/parrainage';
import { signalerDouteusesColoriees } from '@/lib/douteusesColoriees';
import { lierPersonnages } from '@/lib/personnages';

export async function POST(req) {
  try {
    const user = await getUser();
    if (!user) return NextResponse.json({ error: 'Non autorisé' }, { status: 401 });

    const formData = await req.formData();
    const title = formData.get('title') || '';
    const tome = formData.get('tome') || '';
    const page_no = formData.get('page_no') || '';
    const memo = String(formData.get('memo') || '').slice(0, 1000);
    // Étoiles de difficulté (0 à 5) ; gardée telle quelle si le formulaire ne l'envoie pas.
    const difficulte = formData.has('difficulty') ? Math.min(5, Math.max(0, parseInt(formData.get('difficulty'), 10) || 0)) : null;
    const codesRaw = formData.get('codes');
    const file = formData.get('image');
    const pub = lirePublication(formData);
    const paletteId = await lirePalette(formData, user.id);

    let codes = '[]';
    if (codesRaw) {
      try {
        const parsed = typeof codesRaw === 'string' ? JSON.parse(codesRaw) : codesRaw;
        codes = JSON.stringify(parsed);
      } catch (e) {
        codes = String(codesRaw);
      }
    }

    const image = await imageDuFormulaire(file, { coteMax: COTE.coloriage });
    const vignette = image ? await imageDuFormulaire(formData.get('vignette'), { coteMax: COTE.coloriage }) : null;
    const base64 = image?.b64 ?? null;
    const imageType = image?.type ?? null;

    const [nouvelle] = await sql`
      INSERT INTO pages (user_id, title, tome, page_no, memo, difficulty, codes, image_b64, image_type, vignette_b64, vignette_type, publiee, type_coloriage, publiee_le, palette_id)
      VALUES (${user.id}, ${title}, ${tome}, ${page_no}, ${memo}, ${difficulte ?? 0}, ${codes}::jsonb, ${base64}, ${imageType}, ${vignette?.b64 ?? null}, ${vignette?.type ?? null},
              ${pub.publiee}, ${pub.type}, ${pub.publiee ? new Date().toISOString() : null}, ${paletteId})
      RETURNING id
    `;
    if (formData.get('modifie') === '1') await sql`UPDATE pages SET modifie = true WHERE id = ${nouvelle.id} AND user_id = ${user.id}`;

    if (image) await accorderXPColoriage(user.id, nouvelle.id).catch(() => {});
    if (image && pub.publiee) await verifierParrainage(user.id).catch(() => {});
    if (image) await signalerDouteusesColoriees(nouvelle.id).catch((e) => console.error('Couleurs douteuses :', e));

    if (tome) await sql`DELETE FROM user_tomes_masques WHERE user_id = ${String(user.id)} AND lower(nom) = lower(${tome})`;
    if (formData.has('personnages')) await lierPersonnages(user.id, nouvelle.id, formData.get('personnages'), formData.get('codes')).catch(() => {});
    await accorderSerie(user.id, 'coloriage').catch(() => {});
    let attente = [];
    try { attente = JSON.parse(String(formData.get('mots_cles_attente') || '[]')); } catch {}
    await enregistrerMotsEnAttente(user.id, { id: nouvelle.id, tome, page_no }, attente).catch(() => {});
    revalidatePath('/');
    return NextResponse.json({ success: true, id: nouvelle.id });
  } catch (err) {
    if (err instanceof ErreurImage) return reponseErreurImage(err);
    console.error('Erreur lors de la création :', err);
    return NextResponse.json({ error: 'Erreur serveur' }, { status: 500 });
  }
}