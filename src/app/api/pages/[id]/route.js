import { NextResponse } from 'next/server';
import { revalidatePath } from 'next/cache';
import { sql } from '@/lib/db';
import { getUser } from '@/lib/auth';
import { lirePublication, lirePalette } from '@/lib/pages';
import { accorderXPColoriage, ajusterXPDoublePage, retirerXPColoriage } from '@/lib/xpColoriage';
import { imageDuFormulaire, ErreurImage, reponseErreurImage, COTE } from '@/lib/images';
import { verifierParrainage } from '@/lib/parrainage';
import { signalerDouteusesColoriees } from '@/lib/douteusesColoriees';
import { lierPersonnages } from '@/lib/personnages';
import { nomsColoriageVersFiches } from '@/lib/synchroNoms';

export async function PUT(req, { params }) {
  try {
    const { id } = await params;
    const user = await getUser();
    if (!user) return NextResponse.json({ error: 'Non autorisé' }, { status: 401 });

    const formData = await req.formData();
    const title = formData.get('title');
    const tome = formData.get('tome');
    const page_no = formData.get('page_no');
    const memo = String(formData.get('memo') || '').slice(0, 1000);
    // Étoiles de difficulté (0 à 5) ; gardée telle quelle si le formulaire ne l'envoie pas.
    const difficulte = formData.has('difficulty') ? Math.min(5, Math.max(0, parseInt(formData.get('difficulty'), 10) || 0)) : null;
    const codes = formData.get('codes');
    const file = formData.get('image');
    const pub = lirePublication(formData);
    const changePalette = formData.has('palette_id');
    const paletteId = changePalette ? await lirePalette(formData, user.id) : null;

    const [avant] = await sql`SELECT codes FROM pages WHERE id = ${id} AND user_id = ${user.id}`;
    const image = await imageDuFormulaire(file, { coteMax: COTE.coloriage });
    // Version recadrée (format des cartes). Une nouvelle photo sans recadrage efface l'ancienne vignette.
    const vignette = await imageDuFormulaire(formData.get('vignette'), { coteMax: COTE.coloriage });
    if (image) {
      const base64 = image.b64;
      const imageType = image.type;

      await sql`
        UPDATE pages 
        SET title = ${title}, 
            tome = ${tome}, 
            page_no = ${page_no},
            memo = ${memo},
            difficulty = coalesce(${difficulte}, difficulty),
            codes = ${codes},
            publiee = ${pub.publiee},
            type_coloriage = ${pub.type},
            publiee_le = CASE WHEN ${pub.publiee} THEN COALESCE(publiee_le, now()) ELSE NULL END, 
            image_b64 = ${base64}, 
            image_type = ${imageType},
            vignette_b64 = ${vignette?.b64 ?? null},
            vignette_type = ${vignette?.type ?? null}
        WHERE id = ${id} AND user_id = ${user.id}
      `;
      const [p] = await sql`SELECT 1 FROM pages WHERE id = ${id} AND user_id = ${user.id}`;
      if (p) await accorderXPColoriage(user.id, id).catch(() => {});
    } else {
      await sql`
        UPDATE pages 
        SET title = ${title}, 
            tome = ${tome}, 
            page_no = ${page_no},
            memo = ${memo},
            difficulty = coalesce(${difficulte}, difficulty),
            codes = ${codes},
            publiee = ${pub.publiee},
            type_coloriage = ${pub.type},
            publiee_le = CASE WHEN ${pub.publiee} THEN COALESCE(publiee_le, now()) ELSE NULL END
        WHERE id = ${id} AND user_id = ${user.id}
      `;
      if (vignette) await sql`UPDATE pages SET vignette_b64 = ${vignette.b64}, vignette_type = ${vignette.type} WHERE id = ${id} AND user_id = ${user.id}`;
    }

    await ajusterXPDoublePage(user.id, id).catch(() => {});
    if (pub.publiee) await verifierParrainage(user.id).catch(() => {});
    // Une couleur renommée ici est renommée aussi dans la fiche du personnage lié à sa sous-catégorie.
    if (avant && codes) await nomsColoriageVersFiches(user.id, avant.codes, codes).catch((e) => console.error('Synchro des noms :', e));
    if (formData.has('personnages')) await lierPersonnages(user.id, id, formData.get('personnages'), formData.get('codes')).catch(() => {});
    if (changePalette) await sql`UPDATE pages SET palette_id = ${paletteId} WHERE id = ${id} AND user_id = ${user.id}`;
    await signalerDouteusesColoriees(id).catch((e) => console.error('Couleurs douteuses :', e));
    if (formData.has('modifie')) await sql`UPDATE pages SET modifie = ${formData.get('modifie') === '1'} WHERE id = ${id} AND user_id = ${user.id}`;
    if (tome) await sql`DELETE FROM user_tomes_masques WHERE user_id = ${String(user.id)} AND lower(nom) = lower(${tome})`;
    revalidatePath('/');
    revalidatePath(`/pages/${id}`);
    
    return NextResponse.json({ success: true });
  } catch (err) {
    if (err instanceof ErreurImage) return reponseErreurImage(err);
    console.error('Erreur de sauvegarde :', err);
    return NextResponse.json({ error: 'Erreur serveur' }, { status: 500 });
  }
}

export async function DELETE(req, { params }) {
  try {
    const { id } = await params;
    const user = await getUser();
    if (!user) return NextResponse.json({ error: 'Non autorisé' }, { status: 401 });

    const supprimee = await sql`
      DELETE FROM pages
      WHERE id = ${id} AND user_id = ${user.id}
      RETURNING id
    `;

    if (supprimee.length) await retirerXPColoriage(user.id, id).catch(() => {});

    revalidatePath('/');
    return NextResponse.json({ success: true });
  } catch (err) {
    console.error('Erreur de suppression :', err);
    return NextResponse.json({ error: 'Erreur lors de la suppression' }, { status: 500 });
  }
}