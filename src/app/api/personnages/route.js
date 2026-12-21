import { NextResponse } from 'next/server';
import { sql } from '@/lib/db';
import { getUser } from '@/lib/auth';
import { getUserProfile } from '@/lib/user';
import { prevenir } from '@/lib/push';
import { imageDuFormulaire, ErreurImage, reponseErreurImage, COTE } from '@/lib/images';
import { lireCodesPersonnage, crayonsDe, ecrireFiche, personnagesSemblables, fusionnerPersonnages, cleNom } from '@/lib/personnages';
import { ajouterCouleurs, lignesDe, enGroupes } from '@/lib/couleursPersonnage';
import { partPossedee, TOLERANCE_MANQUANTS } from '@/lib/possession';
import { randomUUID } from 'node:crypto';
import { nomsFicheVersColoriages } from '@/lib/synchroNoms';

export const dynamic = 'force-dynamic';

const MAX_PERSONNAGES = 500;
const txt = (v, n) => String(v ?? '').replace(/\s+/g, ' ').trim().slice(0, n);
const motif = (q) => `%${q.replace(/[\\%_]/g, (c) => `\\${c}`)}%`;
const RAISONS = { double: 'En double', inapproprie: 'Inapproprié' };


async function roleDe(userId) {
  return (await getUserProfile(userId))?.role || '';
}

export async function GET(req) {
  const user = await getUser();
  if (!user) return NextResponse.json({ error: 'Non autorisé' }, { status: 401 });
  const q = new URL(req.url).searchParams;
  const moi = user.id;
  const vue = q.get('vue');

  // Mes personnages : ceux dont j'ai une fiche.
  if (vue === 'mes') {
    const personnages = await sql`
      SELECT p.id, p.nom, p.univers, p.maj_le, EXISTS (SELECT 1 FROM page_personnages ppv JOIN pages pgv ON pgv.id = ppv.page_id WHERE ppv.personnage_id = p.id AND pgv.publiee AND pgv.image_b64 IS NOT NULL) AS a_image, f.id AS fiche_id, COALESCE(f.codes, '[]'::jsonb) AS codes, COALESCE(f.partagee, false) AS partagee,
             (SELECT count(*)::int FROM page_personnages pp JOIN pages pg ON pg.id = pp.page_id WHERE pp.personnage_id = p.id AND pg.user_id = ${moi}) AS nb_coloriages,
             (SELECT count(*)::int FROM page_personnages pp WHERE pp.personnage_id = p.id) AS nb_total,
             d.page_no, d.nb_pages
      -- Tous les personnages, avec ma fiche quand j'en ai une.
      FROM personnages p LEFT JOIN personnage_fiches f ON f.personnage_id = p.id AND f.user_id = ${moi}
      -- Le coloriage montré sur la carte (dernier publié) : son numéro de page et le nombre de pages de son tome.
      LEFT JOIN LATERAL (
        SELECT pg.page_no, (SELECT c.nb_pages FROM tome_catalog c WHERE lower(c.nom) = lower(pg.tome) AND c.nb_pages > 0 LIMIT 1) AS nb_pages
        FROM page_personnages pp JOIN pages pg ON pg.id = pp.page_id
        WHERE pp.personnage_id = p.id AND pg.publiee AND pg.image_b64 IS NOT NULL
        ORDER BY pg.publiee_le DESC NULLS LAST, pg.created_at DESC LIMIT 1) d ON true
      ORDER BY lower(p.nom)`;
    return NextResponse.json({ personnages });
  }

  // Ma fiche d'un personnage (ses couleurs), pour l'importer dans un coloriage.
  if (vue === 'fiche') {
    const [f] = await sql`SELECT codes FROM personnage_fiches WHERE user_id = ${moi} AND personnage_id = ${parseInt(q.get('personnage'), 10) || 0}`;
    return NextResponse.json({ codes: f ? lireCodesPersonnage(f.codes) : [] });
  }

  // Tous les personnages, pour les lier à un coloriage.
  if (vue === 'tous') {
    const personnages = await sql`
      SELECT p.id, p.nom, p.univers, p.maj_le, EXISTS (SELECT 1 FROM page_personnages ppv JOIN pages pgv ON pgv.id = ppv.page_id WHERE ppv.personnage_id = p.id AND pgv.publiee AND pgv.image_b64 IS NOT NULL) AS a_image,
             EXISTS (SELECT 1 FROM personnage_fiches f WHERE f.personnage_id = p.id AND f.user_id = ${moi}) AS mien,
             (SELECT count(*)::int FROM page_personnages pp WHERE pp.personnage_id = p.id) AS usage_count
      FROM personnages p ORDER BY usage_count DESC, lower(p.nom) LIMIT 2000`;
    return NextResponse.json({ personnages });
  }

  // Les ensembles partagés par les autres pour un personnage.
  if (vue === 'ensembles') {
    const ensembles = await sql`
      SELECT f.id AS fiche_id, f.codes, u.id AS auteur_id, u.pseudo, u.name, u.role, (u.avatar_b64 IS NOT NULL) AS a_avatar, u.avatar_maj,
             (SELECT count(*)::int FROM personnage_fiche_likes l WHERE l.fiche_id = f.id) AS likes,
             EXISTS (SELECT 1 FROM personnage_fiche_likes l WHERE l.fiche_id = f.id AND l.user_id = ${moi}) AS aime
      FROM personnage_fiches f JOIN users u ON u.id = f.user_id
      WHERE f.personnage_id = ${parseInt(q.get('personnage'), 10) || 0} AND f.user_id <> ${moi} AND f.partagee AND f.publie_le IS NOT NULL
      ORDER BY likes DESC, f.publie_le DESC LIMIT 100`;
    return NextResponse.json({ ensembles });
  }

  if (vue === 'semblables') {
    return NextResponse.json({ personnages: await personnagesSemblables(txt(q.get('nom'), 80), parseInt(q.get('sauf'), 10) || 0) });
  }

  // Combinaisons de couleurs partagées par la communauté.
  if (vue === 'communaute') {
    const recherche = txt(q.get('q'), 60);
    const liste = await sql`
      SELECT f.id AS fiche_id, p.id, p.nom, p.univers, p.maj_le, EXISTS (SELECT 1 FROM page_personnages ppv JOIN pages pgv ON pgv.id = ppv.page_id WHERE ppv.personnage_id = p.id AND pgv.publiee AND pgv.image_b64 IS NOT NULL) AS a_image, f.codes, u.id AS auteur_id, u.pseudo, u.name, u.role, (u.avatar_b64 IS NOT NULL) AS a_avatar, u.avatar_maj,
             (SELECT count(*)::int FROM personnage_fiche_likes l WHERE l.fiche_id = f.id) AS likes,
             EXISTS (SELECT 1 FROM personnage_fiche_likes l WHERE l.fiche_id = f.id AND l.user_id = ${moi}) AS aime
      FROM personnage_fiches f JOIN personnages p ON p.id = f.personnage_id JOIN users u ON u.id = f.user_id
      WHERE f.partagee AND f.publie_le IS NOT NULL
        AND (${recherche} = '' OR p.nom ILIKE ${motif(recherche)} OR p.univers ILIKE ${motif(recherche)})
      ORDER BY likes DESC, f.publie_le DESC LIMIT 400`;
    let fiches = liste;
    let sansCrayons = false;
    if (q.get('mes_crayons') === '1') {
      const crayons = (await crayonsDe(moi)).filter((c) => c.code);
      sansCrayons = !crayons.length;
      fiches = liste.map((p) => ({ ...p, part: partPossedee(p.codes, crayons) }))
        .filter((p) => p.part !== null && p.part >= 1 - TOLERANCE_MANQUANTS)
        .sort((a, b) => b.part - a.part || b.likes - a.likes);
    }
    return NextResponse.json({ personnages: fiches.slice(0, 80), sansCrayons });
  }

  // Signalements et liste complète, pour l'espace admin.
  if (vue === 'admin') {
    const role = await roleDe(moi);
    if (!['admin', 'modo'].includes(role)) return NextResponse.json({ error: 'Accès restreint' }, { status: 403 });
    const [signales, tous] = await Promise.all([
      sql`
        SELECT p.id, p.nom, p.univers, p.maj_le, EXISTS (SELECT 1 FROM page_personnages ppv JOIN pages pgv ON pgv.id = ppv.page_id WHERE ppv.personnage_id = p.id AND pgv.publiee AND pgv.image_b64 IS NOT NULL) AS a_image,
               json_agg(json_build_object('raison', s.raison, 'details', s.details, 'doublon_de', s.doublon_de, 'pseudo', r.pseudo, 'name', r.name) ORDER BY s.cree_le) AS signalements
        FROM personnage_signalements s JOIN personnages p ON p.id = s.personnage_id LEFT JOIN users r ON r.id = s.user_id
        WHERE NOT s.traite GROUP BY p.id ORDER BY max(s.cree_le) DESC`,
      sql`
        SELECT p.id, p.nom, p.univers, p.maj_le, EXISTS (SELECT 1 FROM page_personnages ppv JOIN pages pgv ON pgv.id = ppv.page_id WHERE ppv.personnage_id = p.id AND pgv.publiee AND pgv.image_b64 IS NOT NULL) AS a_image,
               (SELECT count(*)::int FROM personnage_fiches f WHERE f.personnage_id = p.id) AS nb_fiches,
               (SELECT count(*)::int FROM page_personnages pp WHERE pp.personnage_id = p.id) AS nb_coloriages
        FROM personnages p ORDER BY lower(p.nom)`,
    ]);
    return NextResponse.json({ signales, tous, admin: role === 'admin' });
  }

  // Une fiche de la communauté (par son numéro de fiche).
  const ficheId = parseInt(q.get('fiche'), 10) || 0;
  const [fiche] = await sql`
    SELECT f.id AS fiche_id, f.user_id, p.id, p.nom, p.univers, p.maj_le, EXISTS (SELECT 1 FROM page_personnages ppv JOIN pages pgv ON pgv.id = ppv.page_id WHERE ppv.personnage_id = p.id AND pgv.publiee AND pgv.image_b64 IS NOT NULL) AS a_image, f.codes, f.partagee, u.id AS auteur_id, u.pseudo, u.name, u.role, (u.avatar_b64 IS NOT NULL) AS a_avatar, u.avatar_maj,
           (SELECT count(*)::int FROM personnage_fiche_likes l WHERE l.fiche_id = f.id) AS likes,
           EXISTS (SELECT 1 FROM personnage_fiche_likes l WHERE l.fiche_id = f.id AND l.user_id = ${moi}) AS aime,
           (f.user_id = ${moi}) AS mien
    FROM personnage_fiches f JOIN personnages p ON p.id = f.personnage_id JOIN users u ON u.id = f.user_id
    WHERE f.id = ${ficheId} AND (f.user_id = ${moi} OR f.partagee)`;
  if (!fiche) return NextResponse.json({ error: 'Introuvable' }, { status: 404 });
  fiche.coloriages = await sql`
    SELECT pg.id, pg.title, pg.tome, pg.page_no, pg.codes, OCTET_LENGTH(pg.image_b64) AS img_size
    FROM page_personnages pp JOIN pages pg ON pg.id = pp.page_id
    WHERE pp.personnage_id = ${fiche.id} AND pg.user_id = ${fiche.user_id} AND (${fiche.mien}::boolean OR pg.publiee)
    ORDER BY lower(pg.tome), pg.page_no, pg.created_at`;
  delete fiche.user_id;
  return NextResponse.json({ personnage: fiche });
}

export async function POST(req) {
  const user = await getUser();
  if (!user) return NextResponse.json({ error: 'Non autorisé' }, { status: 401 });
  const moi = user.id;

  if ((req.headers.get('content-type') || '').includes('application/json')) {
    const corps = await req.json().catch(() => ({}));

    if (corps.like) {
      const id = parseInt(corps.like, 10) || 0;
      if (!(await sql`SELECT 1 FROM personnage_fiches WHERE id = ${id} AND partagee`).length) return NextResponse.json({ error: 'Introuvable' }, { status: 404 });
      const retire = await sql`DELETE FROM personnage_fiche_likes WHERE user_id = ${moi} AND fiche_id = ${id} RETURNING 1`;
      if (!retire.length) await sql`INSERT INTO personnage_fiche_likes (user_id, fiche_id) VALUES (${moi}, ${id}) ON CONFLICT DO NOTHING`;
      const [{ n }] = await sql`SELECT count(*)::int AS n FROM personnage_fiche_likes WHERE fiche_id = ${id}`;
      return NextResponse.json({ aime: !retire.length, likes: n });
    }

    if (corps.signaler) {
      const id = parseInt(corps.signaler, 10) || 0;
      if (!RAISONS[corps.raison]) return NextResponse.json({ error: 'Choisis une raison' }, { status: 400 });
      const [p] = await sql`SELECT id, nom FROM personnages WHERE id = ${id}`;
      if (!p) return NextResponse.json({ error: 'Ce personnage n’existe plus' }, { status: 404 });
      const doublon = corps.raison === 'double' ? (parseInt(corps.doublon_de, 10) || null) : null;
      if (doublon === id) return NextResponse.json({ error: 'Choisis un autre personnage' }, { status: 400 });
      await sql`INSERT INTO personnage_signalements (personnage_id, user_id, raison, doublon_de, details)
        VALUES (${id}, ${moi}, ${corps.raison}, ${doublon}, ${txt(corps.details, 500)})
        ON CONFLICT (personnage_id, user_id) DO UPDATE SET raison = EXCLUDED.raison, doublon_de = EXCLUDED.doublon_de,
          details = EXCLUDED.details, cree_le = now(), traite = false`;
      prevenir('signalements', { postes: ['admin', 'modo'] },
        { titre: 'Personnage signalé', texte: `${p.nom} : ${RAISONS[corps.raison]}`, lien: '/profil/admin?onglet=personnages' }, moi);
      return NextResponse.json({ ok: true });
    }

    if (corps.fusionner || corps.supprimer_personnage || corps.ignorer) {
      const role = await roleDe(moi);
      if (corps.ignorer) {
        if (!['admin', 'modo'].includes(role)) return NextResponse.json({ error: 'Accès restreint' }, { status: 403 });
        await sql`UPDATE personnage_signalements SET traite = true WHERE personnage_id = ${parseInt(corps.ignorer, 10) || 0}`;
        return NextResponse.json({ ok: true });
      }
      if (role !== 'admin') return NextResponse.json({ error: 'Accès restreint' }, { status: 403 });
      if (corps.supprimer_personnage) {
        await sql`DELETE FROM personnages WHERE id = ${parseInt(corps.supprimer_personnage, 10) || 0}`;
        return NextResponse.json({ ok: true });
      }
      const ok = await fusionnerPersonnages(parseInt(corps.fusionner.garder, 10) || 0, parseInt(corps.fusionner.retirer, 10) || 0);
      if (!ok) return NextResponse.json({ error: 'Choisis deux personnages différents' }, { status: 400 });
      return NextResponse.json({ ok: true });
    }

    // Ajouter un personnage existant à mes personnages (crée ma fiche).
    if (corps.adopter) {
      const id = parseInt(corps.adopter, 10) || 0;
      const [p] = await sql`SELECT id, nom FROM personnages WHERE id = ${id}`;
      if (!p) return NextResponse.json({ error: 'Introuvable' }, { status: 404 });
      await sql`INSERT INTO personnage_fiches (user_id, personnage_id) VALUES (${moi}, ${id}) ON CONFLICT (user_id, personnage_id) DO NOTHING`;
      return NextResponse.json({ ok: true, id: p.id, nom: p.nom });
    }

    // Copier la combinaison de quelqu'un dans ma fiche (les couleurs qui manquent s'ajoutent).
    if (corps.copier) {
      const [f] = await sql`SELECT personnage_id, codes FROM personnage_fiches WHERE id = ${parseInt(corps.copier, 10) || 0} AND (partagee OR user_id = ${moi})`;
      if (!f) return NextResponse.json({ error: 'Introuvable' }, { status: 404 });
      await sql`INSERT INTO personnage_fiches (user_id, personnage_id, partagee) VALUES (${moi}, ${f.personnage_id}, false) ON CONFLICT (user_id, personnage_id) DO NOTHING`;
      const [mienne] = await sql`SELECT codes FROM personnage_fiches WHERE user_id = ${moi} AND personnage_id = ${f.personnage_id}`;
      const { lignes } = ajouterCouleurs(lignesDe(lireCodesPersonnage(mienne.codes)), lignesDe(lireCodesPersonnage(f.codes)), () => randomUUID());
      await ecrireFiche(moi, f.personnage_id, enGroupes(lignes));
      return NextResponse.json({ ok: true, id: f.personnage_id });
    }

    // Créer un nouveau personnage (et ma fiche).
    const [{ n }] = await sql`SELECT count(*)::int AS n FROM personnages WHERE user_id = ${moi}`;
    if (n >= MAX_PERSONNAGES) return NextResponse.json({ error: `${MAX_PERSONNAGES} personnages au maximum` }, { status: 400 });
    const nom = txt(corps.nom, 80);
    if (!nom) return NextResponse.json({ error: 'Écris le nom du personnage' }, { status: 400 });
    // Pas de doublon : « Hei-Hei », « hei hei » ou « Héi Héi » reprennent le personnage existant.
    const existant = (await sql`SELECT id, nom FROM personnages`).find((p) => cleNom(p.nom) === cleNom(nom));
    if (existant) {
      await sql`INSERT INTO personnage_fiches (user_id, personnage_id) VALUES (${moi}, ${existant.id}) ON CONFLICT (user_id, personnage_id) DO NOTHING`;
      return NextResponse.json({ ok: true, id: existant.id, nom: existant.nom, existant: true });
    }
    const [cree] = await sql`INSERT INTO personnages (user_id, nom, univers) VALUES (${moi}, ${nom}, ${txt(corps.univers, 80)}) RETURNING id, nom`;
    await sql`INSERT INTO personnage_fiches (user_id, personnage_id) VALUES (${moi}, ${cree.id}) ON CONFLICT (user_id, personnage_id) DO NOTHING`;
    return NextResponse.json({ ok: true, id: cree.id, nom: cree.nom });
  }

  // Enregistrer la fiche : couleurs et partage pour moi ; recadrage du dernier coloriage publié pour tout le monde ;
  // nom et univers par la créatrice ou l'admin. Aucune autre image n'est acceptée.
  try {
    const f = await req.formData();
    const id = parseInt(f.get('id'), 10) || 0;
    const [p] = await sql`SELECT id, user_id FROM personnages WHERE id = ${id}`;
    if (!p) return NextResponse.json({ error: 'Personnage introuvable' }, { status: 404 });
    const peutRenommer = String(p.user_id) === String(moi) || (await roleDe(moi)) === 'admin';
    const nom = txt(f.get('nom'), 80);
    if (peutRenommer && !nom) return NextResponse.json({ error: 'Écris le nom du personnage' }, { status: 400 });
    const image = await imageDuFormulaire(f.get('image'), { coteMax: COTE.couverture });
    const retirerImage = f.get('retirer_image') === '1';

    // Fiche changée depuis l'ouverture de la page (autre onglet, téléphone, coloriage lié) : on n'écrit pas par-dessus.
    const lu = Date.parse(String(f.get('fiche_maj') || ''));
    const [actuelle] = await sql`SELECT maj_le FROM personnage_fiches WHERE user_id = ${moi} AND personnage_id = ${id}`;
    if (lu && actuelle?.maj_le && new Date(actuelle.maj_le).getTime() > lu) {
      return NextResponse.json({ error: 'Ta fiche a été modifiée ailleurs depuis que tu as ouvert cette page (autre onglet, téléphone ou coloriage lié). Recharge la page avant d’enregistrer, sinon tu perdrais ces changements.' }, { status: 409 });
    }
    if (peutRenommer) await sql`UPDATE personnages SET nom = ${nom}, univers = ${txt(f.get('univers'), 80)} WHERE id = ${id}`;
    if (image) {
      // Le recadrage est lié au dernier coloriage publié : il disparaît dès qu'un nouveau coloriage est publié.
      const [derniere] = await sql`SELECT pg.id FROM page_personnages pp JOIN pages pg ON pg.id = pp.page_id
        WHERE pp.personnage_id = ${id} AND pg.publiee AND pg.image_b64 IS NOT NULL ORDER BY pg.publiee_le DESC NULLS LAST, pg.created_at DESC LIMIT 1`;
      if (!derniere) return NextResponse.json({ error: 'Aucun coloriage publié à recadrer pour ce personnage.' }, { status: 400 });
      await sql`UPDATE personnages SET maj_le = now(), image_b64 = ${image.b64}, image_type = ${image.type}, image_page_id = ${derniere.id} WHERE id = ${id}`;
    } else if (retirerImage) {
      await sql`UPDATE personnages SET maj_le = now(), image_b64 = NULL, image_type = NULL, image_page_id = NULL WHERE id = ${id}`;
    }
    await sql`INSERT INTO personnage_fiches (user_id, personnage_id) VALUES (${moi}, ${id}) ON CONFLICT (user_id, personnage_id) DO NOTHING`;
    await sql`UPDATE personnage_fiches SET partagee = ${f.get('partagee') === '1'} WHERE user_id = ${moi} AND personnage_id = ${id}`;
    const [ancienne] = await sql`SELECT codes FROM personnage_fiches WHERE user_id = ${moi} AND personnage_id = ${id}`;
    await ecrireFiche(moi, id, f.get('codes'));
    // Une couleur renommée ici est renommée aussi dans mes coloriages liés à ce personnage.
    await nomsFicheVersColoriages(moi, id, ancienne?.codes, f.get('codes')).catch((e) => console.error('Synchro des noms :', e));
    const [apres] = await sql`SELECT maj_le FROM personnage_fiches WHERE user_id = ${moi} AND personnage_id = ${id}`;
    return NextResponse.json({ ok: true, id, fiche_maj: apres?.maj_le || null });
  } catch (e) {
    if (e instanceof ErreurImage) return reponseErreurImage(e);
    console.error('Erreur personnage :', e);
    return NextResponse.json({ error: 'Erreur serveur' }, { status: 500 });
  }
}

// Retirer un personnage de mes personnages : ma fiche et mes liens. S'il n'est plus utilisé par personne et que je l'ai créé, il disparaît.
export async function DELETE(req) {
  const user = await getUser();
  if (!user) return NextResponse.json({ error: 'Non autorisé' }, { status: 401 });
  const id = parseInt((await req.json().catch(() => ({}))).id, 10) || 0;
  const retire = await sql`DELETE FROM personnage_fiches WHERE user_id = ${user.id} AND personnage_id = ${id} RETURNING id`;
  if (!retire.length) return NextResponse.json({ error: 'Personnage introuvable' }, { status: 404 });
  await sql`DELETE FROM page_personnages pp USING pages pg WHERE pg.id = pp.page_id AND pg.user_id = ${user.id} AND pp.personnage_id = ${id}`;
  await sql`DELETE FROM personnages p WHERE p.id = ${id} AND p.user_id = ${user.id}
    AND NOT EXISTS (SELECT 1 FROM personnage_fiches f WHERE f.personnage_id = p.id)
    AND NOT EXISTS (SELECT 1 FROM page_personnages pp WHERE pp.personnage_id = p.id)`;
  return NextResponse.json({ ok: true });
}

