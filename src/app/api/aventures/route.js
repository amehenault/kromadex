import { NextResponse } from 'next/server';
import { sql } from '@/lib/db';
import { exigerPoste } from '@/lib/roles';
import { isId } from '@/lib/pages';
import { jourQuebec } from '@/lib/temps';
import { VALEURS_CATEGORIES } from '@/lib/defis';
import { mesTypesVisibles } from '@/lib/visibilite';
import { parcheminsDisponibles } from '@/lib/recompensesServeur';
import { chargerAventure, etatEpopee, soumettre, soumettreTest, repondreEnigme, nbColoriages, normaliser } from '@/lib/aventures';
import { choixNbColoriages } from '@/lib/activites';
import { annoncerBientot } from '@/lib/annonces';
import { verifierLimite, parcheminDuMois } from '@/lib/abonnement';

const GENRES = ['expedition', 'epopee', 'prophetie'];
const GENRES_CONTRAINTES = ['obligatoire', 'secondaire', 'facile', 'intermediaire', 'difficile'];
const date = (v) => (/^\d{4}-\d{2}-\d{2}$/.test(v || '') ? v : null);
const entier = (v, min, max, defaut) => { const n = parseInt(v, 10); return Number.isFinite(n) ? Math.max(min, Math.min(max, n)) : defaut; };

async function vueMembre(a, userId) {
  const aujourdhui = jourQuebec();
  const [inscription] = await sql`SELECT enigme_ok FROM aventure_inscriptions WHERE aventure_id = ${a.id} AND user_id = ${userId}`;
  const mes = await sql`
    SELECT s.etape_id, s.page_id, s.degats, s.contraintes, s.parchemin, to_char(s.jour, 'YYYY-MM-DD') AS jour, OCTET_LENGTH(p.image_b64) AS img_size
    FROM aventure_soumissions s JOIN pages p ON p.id = s.page_id
    WHERE s.aventure_id = ${a.id} AND s.user_id = ${userId} ORDER BY s.cree_le`;
  const epopee = a.genre === 'epopee' ? await etatEpopee(a) : null;
  const faites = new Set(mes.map((s) => s.etape_id));
  const etapes = a.etapes.map((e) => {
    let cache = false;
    if (a.genre === 'prophetie' && e.debut && e.debut > aujourdhui) cache = true;
    if (a.genre === 'epopee' && e.ordre === 1 && !inscription?.enigme_ok) cache = true;
    if (a.genre === 'epopee' && e.ordre === 2 && !epopee.routeOuverte) cache = true;
    if (a.genre === 'expedition') {
      const precedente = a.etapes.find((x) => x.ordre === e.ordre - 1);
      if (precedente && !faites.has(precedente.id)) cache = true;
    }
    return cache
      ? { id: e.id, ordre: e.ordre, nom: a.genre === 'prophetie' ? `Étape ${e.ordre}` : e.nom, debut: e.debut, fin: e.fin, cache: true, contraintes: [] }
      : { ...e, message: faites.has(e.id) ? e.message : '' };
  });
  const complete = (a.genre === 'prophetie' && a.etapes.length > 0 && a.etapes.every((e) => faites.has(e.id)))
    || (a.genre === 'expedition' && mes.length >= nbColoriages(a))
    || (a.genre === 'epopee' && !!a.victoire_le && mes.length > 0);
  const [boussole] = complete && a.genre === 'expedition'
    ? await sql`SELECT genre, image, detail FROM recompenses WHERE user_id = ${userId} AND genre = 'boussole' ORDER BY cree_le DESC LIMIT 1`
    : [];
  const { reponse, enigme, message_fin, ...publique } = a;
  return {
    ...publique,
    complete,
    boussole: boussole || null,
    message_fin: complete ? message_fin : '',
    enigme: inscription ? enigme : '',
    etapes,
    inscrit: !!inscription,
    participants: (await sql`SELECT count(*)::int AS n FROM aventure_inscriptions WHERE aventure_id = ${a.id}`)[0].n,
    enigmeResolue: !!inscription?.enigme_ok,
    mesSoumissions: mes,
    epopee,
    parchemins: await parcheminsDisponibles(userId),
    aujourdhui,
  };
}

async function vueTest(a, userId) {
  const mes = await sql`
    SELECT s.etape_id, s.page_id, s.degats, s.contraintes, to_char(s.cree_le, 'YYYY-MM-DD') AS jour, OCTET_LENGTH(p.image_b64) AS img_size
    FROM aventure_tests s JOIN pages p ON p.id = s.page_id
    WHERE s.aventure_id = ${a.id} AND s.user_id = ${userId} ORDER BY s.cree_le`;
  const faites = new Set(mes.map((s) => s.etape_id));
  let epopee = null;
  if (a.genre === 'epopee') {
    const [p1, p2] = a.etapes;
    const routeOuverte = faites.has(p1?.id);
    const attaques = mes.filter((s) => s.etape_id === p2?.id);
    const degats = attaques.reduce((s, x) => s + x.degats, 0);
    const pvRestants = Math.max(0, a.pv - degats);
    epopee = { contributions: routeOuverte ? a.min_contributions : 0, attaques: attaques.length, degats, routeOuverte, pvRestants, vaincu: routeOuverte && pvRestants === 0 };
  }
  const complete = a.genre === 'epopee' ? !!epopee?.vaincu : a.etapes.length > 0 && a.etapes.every((e) => faites.has(e.id));
  const { reponse, ...publique } = a;
  return {
    ...publique,
    test: true,
    etapes: a.etapes.map((e) => ({ ...e, message: faites.has(e.id) ? e.message : '' })),
    complete,
    victoire_le: epopee?.vaincu ? new Date().toISOString() : null,
    boussole: complete && a.genre === 'expedition' ? { genre: 'boussole', image: 'level1', detail: 'niveau 1 (aperçu)' } : null,
    message_fin: complete ? a.message_fin : '',
    inscrit: true,
    participants: (await sql`SELECT count(*)::int AS n FROM aventure_inscriptions WHERE aventure_id = ${a.id}`)[0].n,
    enigmeResolue: false,
    mesSoumissions: mes,
    epopee,
    parchemins: Math.max(1, await parcheminsDisponibles(userId)),
    aujourdhui: jourQuebec(),
  };
}

export async function GET(req) {
  const { profil, erreur } = await exigerPoste();
  if (erreur) return erreur;
  const q = new URL(req.url).searchParams;

  if (q.get('gestion') === '1') {
    if (profil.role !== 'admin') return NextResponse.json({ error: 'Accès restreint' }, { status: 403 });
    const ids = await sql`SELECT id FROM aventures ORDER BY debut DESC`;
    const aventures = [];
    for (const { id } of ids) {
      const a = await chargerAventure(id);
      const [s] = await sql`
        SELECT (SELECT count(*)::int FROM aventure_inscriptions WHERE aventure_id = ${id}) AS inscrits,
               (SELECT count(*)::int FROM aventure_soumissions WHERE aventure_id = ${id}) AS soumissions,
               (SELECT count(DISTINCT user_id)::int FROM aventure_soumissions WHERE aventure_id = ${id}) AS personnes`;
      aventures.push({ ...a, stats: s, epopee: a.genre === 'epopee' ? await etatEpopee(a) : null });
    }
    return NextResponse.json({ aventures });
  }

  if (q.get('id')) {
    await parcheminDuMois(profil.id);
    const a = await chargerAventure(q.get('id'));
    if (!a || (a.debut > jourQuebec() && profil.role !== 'admin')) return NextResponse.json({ error: 'Aventure introuvable' }, { status: 404 });
    if (q.get('test') === '1' && profil.role === 'admin') return NextResponse.json({ aventure: await vueTest(a, profil.id) });
    return NextResponse.json({ aventure: await vueMembre(a, profil.id) });
  }

  await parcheminDuMois(profil.id);
  const visibles = await mesTypesVisibles(profil.id);
  const aventures = await sql`
    SELECT a.id, a.genre, a.titre, a.description, a.fete, a.couleur, a.categorie, a.recompense, a.victoire_le,
           to_char(a.debut, 'YYYY-MM-DD') AS debut, to_char(a.fin, 'YYYY-MM-DD') AS fin,
           (((a.fin + 1)::timestamp - interval '1 second') AT TIME ZONE 'America/Toronto') AS fin_instant,
           (a.fin < (now() AT TIME ZONE 'America/Toronto')::date) AS terminee,
           CASE WHEN a.fond_b64 IS NOT NULL THEN (extract(epoch FROM coalesce(a.fond_maj, a.debut)) * 1000)::bigint END AS fond,
           EXISTS (SELECT 1 FROM aventure_inscriptions i WHERE i.aventure_id = a.id AND i.user_id = ${profil.id}) AS inscrit,
           (SELECT count(*)::int FROM aventure_soumissions s WHERE s.aventure_id = a.id AND s.user_id = ${profil.id}) AS mes_soumissions
    FROM aventures a
    WHERE (a.categorie = 'tous' OR a.categorie = ANY(${visibles}))
      AND a.debut <= (now() AT TIME ZONE 'America/Toronto')::date
      AND a.fin >= (now() AT TIME ZONE 'America/Toronto')::date - 30
    ORDER BY (a.fin < (now() AT TIME ZONE 'America/Toronto')::date), a.fin`;
  return NextResponse.json({ aventures, parchemins: await parcheminsDisponibles(profil.id) });
}

export async function POST(req) {
  const { profil, erreur } = await exigerPoste();
  if (erreur) return erreur;
  const b = await req.json().catch(() => ({}));
  const non = (message, status = 400) => NextResponse.json({ error: message }, { status });

  if (['test_soumettre', 'test_enigme', 'test_recommencer'].includes(b.action)) {
    if (profil.role !== 'admin') return non('Réservé à l’Invocatrice', 403);
    const a = await chargerAventure(b.id);
    if (!a) return non('Aventure introuvable', 404);
    if (b.action === 'test_recommencer') {
      await sql`DELETE FROM aventure_tests WHERE aventure_id = ${a.id} AND user_id = ${profil.id}`;
      return NextResponse.json({ ok: true });
    }
    if (b.action === 'test_enigme') {
      const bonnes = String(a.reponse || '').split('|').map(normaliser).filter(Boolean);
      return bonnes.includes(normaliser(b.reponse)) ? NextResponse.json({ ok: true }) : non('Ce n’est pas la bonne réponse. Essaie encore !');
    }
    if (!isId(String(b.pageId || ''))) return non('Choisis un coloriage');
    const r = await soumettreTest(a, profil.id, b);
    return r.erreur ? non(r.erreur) : NextResponse.json(r);
  }

  if (b.action && b.action !== 'enregistrer') {
    const a = await chargerAventure(b.id);
    if (!a || a.debut > jourQuebec()) return non('Aventure introuvable', 404);
    if (b.action === 'inscrire') {
      if (a.fin < jourQuebec()) return non('Cette aventure est terminée');
      const cle = { epopee: 'epopees', expedition: 'expeditions', prophetie: 'propheties' }[a.genre];
      const limite = await verifierLimite(profil.id, cle, { aventureId: a.id });
      if (limite) return limite;
      await sql`INSERT INTO aventure_inscriptions (aventure_id, user_id) VALUES (${a.id}, ${profil.id}) ON CONFLICT DO NOTHING`;
      return NextResponse.json({ ok: true });
    }
    if (b.action === 'enigme') {
      const r = await repondreEnigme(a, profil.id, b.reponse);
      return r.erreur ? non(r.erreur) : NextResponse.json({ ok: true });
    }
    if (b.action === 'soumettre') {
      if (!isId(String(b.pageId || ''))) return non('Choisis un coloriage');
      const [inscrit] = await sql`SELECT 1 FROM aventure_inscriptions WHERE aventure_id = ${a.id} AND user_id = ${profil.id}`;
      if (!inscrit) return non('Inscris-toi d’abord à cette aventure', 403);
      const r = await soumettre(a, profil.id, b);
      return r.erreur ? non(r.erreur) : NextResponse.json(r);
    }
    return non('Action inconnue');
  }

  if (profil.role !== 'admin') return non('Réservé à l’Invocatrice', 403);
  annoncerBientot();
  const genre = GENRES.includes(b.genre) ? b.genre : null;
  const titre = String(b.titre || '').trim().slice(0, 100);
  const debut = date(b.debut), fin = date(b.fin);
  if (!genre || !titre) return non('Choisis le type d’aventure et son titre');
  if (!debut || !fin || fin < debut) return non('Vérifie les dates de début et de fin');
  const etapes = (Array.isArray(b.etapes) ? b.etapes : []).slice(0, 12);
  if (!etapes.length) return non('Ajoute au moins une étape');
  if (genre === 'epopee' && etapes.length !== 2) return non('Une épopée a deux phases : ouvrir la route, puis affronter le dragon');
  if (genre === 'epopee' && !String(b.enigme || '').trim()) return non('Écris l’énigme de la phase 1 et sa réponse');
  if (genre === 'prophetie') {
    const [autre] = await sql`SELECT 1 FROM aventures WHERE genre = 'prophetie' AND extract(year FROM debut) = extract(year FROM ${debut}::date) AND id <> ${Number(b.id) || 0}`;
    if (autre) return non('Il y a déjà une prophétie cette année');
  }
  const xp = {};
  for (const [cle, v] of Object.entries(b.xp || {})) if (Number.isFinite(Number(v))) xp[cle] = entier(v, 0, 5000, 0);

  const champs = {
    titre, description: String(b.description || '').slice(0, 2000), fete: String(b.fete || '').slice(0, 30),
    categorie: VALEURS_CATEGORIES.includes(b.categorie) ? b.categorie : 'tous',
    enigme: String(b.enigme || '').slice(0, 1000), reponse: String(b.reponse || '').slice(0, 200),
    pv: entier(b.pv, 1, 1000000, 12000), min_contributions: entier(b.min_contributions, 1, 100, 6), min_attaques: entier(b.min_attaques, 1, 1000, 12),
    recompense: String(b.recompense || '').trim().slice(0, 80), image: String(b.image || '').trim().slice(0, 120),
    instructions: String(b.instructions || '').slice(0, 2000),
    couleur: /^#[0-9A-F]{6}$/i.test(String(b.couleur || '')) ? String(b.couleur).toUpperCase() : null,
    message_fin: String(b.message_fin || '').slice(0, 2000),
    nb_coloriages: genre === 'expedition' ? etapes.length : 1,
  };
  if (genre === 'expedition' && etapes.length > choixNbColoriages(debut, fin).at(-1)) {
    return non('Trop de coloriages pour la durée de l’expédition : 1 si elle dure moins de 2 semaines, sinon un par semaine complète');
  }
  let id = Number(b.id) || null;
  if (id) {
    await sql`UPDATE aventures SET genre = ${genre}, titre = ${champs.titre}, description = ${champs.description}, fete = ${champs.fete},
      categorie = ${champs.categorie}, debut = ${debut}, fin = ${fin}, enigme = ${champs.enigme}, reponse = ${champs.reponse}, pv = ${champs.pv},
      min_contributions = ${champs.min_contributions}, min_attaques = ${champs.min_attaques}, xp = ${JSON.stringify(xp)}::jsonb,
      recompense = ${champs.recompense}, image = ${champs.image}, message_fin = ${champs.message_fin}, nb_coloriages = ${champs.nb_coloriages}, instructions = ${champs.instructions}, couleur = ${champs.couleur} WHERE id = ${id}`;
  } else {
    const [a] = await sql`
      INSERT INTO aventures (genre, titre, description, fete, categorie, debut, fin, enigme, reponse, pv, min_contributions, min_attaques, xp, recompense, image, message_fin, nb_coloriages, instructions, couleur)
      VALUES (${genre}, ${champs.titre}, ${champs.description}, ${champs.fete}, ${champs.categorie}, ${debut}, ${fin}, ${champs.enigme}, ${champs.reponse},
              ${champs.pv}, ${champs.min_contributions}, ${champs.min_attaques}, ${JSON.stringify(xp)}::jsonb, ${champs.recompense}, ${champs.image}, ${champs.message_fin}, ${champs.nb_coloriages}, ${champs.instructions}, ${champs.couleur})
      RETURNING id`;
    id = a.id;
  }

  const gardees = [];
  for (const [i, e] of etapes.entries()) {
    const nom = String(e.nom || '').trim().slice(0, 100) || `Étape ${i + 1}`;
    const valeurs = [nom, String(e.instructions || '').slice(0, 2000), entier(e.xp, 0, 5000, 0), date(e.debut), date(e.fin), String(e.message || '').slice(0, 2000)];
    let etapeId = Number(e.id) || null;
    if (etapeId) {
      const maj = await sql`UPDATE aventure_etapes SET ordre = ${i + 1}, nom = ${valeurs[0]}, instructions = ${valeurs[1]}, xp = ${valeurs[2]},
        debut = ${valeurs[3]}, fin = ${valeurs[4]}, message = ${valeurs[5]} WHERE id = ${etapeId} AND aventure_id = ${id} RETURNING id`;
      if (!maj.length) etapeId = null;
    }
    if (!etapeId) {
      const [n] = await sql`INSERT INTO aventure_etapes (aventure_id, ordre, nom, instructions, xp, debut, fin, message)
        VALUES (${id}, ${i + 1}, ${valeurs[0]}, ${valeurs[1]}, ${valeurs[2]}, ${valeurs[3]}, ${valeurs[4]}, ${valeurs[5]}) RETURNING id`;
      etapeId = n.id;
    }
    gardees.push(etapeId);
    const contraintesGardees = [];
    for (const [j, c] of (Array.isArray(e.contraintes) ? e.contraintes : []).slice(0, 20).entries()) {
      const texte = String(c.texte || '').trim().slice(0, 300);
      if (!texte) continue;
      const g = GENRES_CONTRAINTES.includes(c.genre) ? c.genre : 'obligatoire';
      const degats = entier(c.degats, 0, 100000, 0), xpC = entier(c.xp, 0, 5000, 0);
      let cid = Number(c.id) || null;
      if (cid) {
        const maj = await sql`UPDATE aventure_contraintes SET ordre = ${j}, texte = ${texte}, genre = ${g}, degats = ${degats}, xp = ${xpC}
          WHERE id = ${cid} AND etape_id = ${etapeId} RETURNING id`;
        if (!maj.length) cid = null;
      }
      if (!cid) {
        const [n] = await sql`INSERT INTO aventure_contraintes (etape_id, ordre, texte, genre, degats, xp)
          VALUES (${etapeId}, ${j}, ${texte}, ${g}, ${degats}, ${xpC}) RETURNING id`;
        cid = n.id;
      }
      contraintesGardees.push(cid);
    }
    await sql`DELETE FROM aventure_contraintes WHERE etape_id = ${etapeId} AND NOT (id = ANY(${contraintesGardees}))`;
  }
  const [utilisee] = await sql`SELECT 1 FROM aventure_soumissions WHERE aventure_id = ${id} AND NOT (etape_id = ANY(${gardees}))`;
  if (utilisee) return non('Une étape retirée a déjà des soumissions : elle a été gardée', 409);
  await sql`DELETE FROM aventure_etapes WHERE aventure_id = ${id} AND NOT (id = ANY(${gardees}))`;
  return NextResponse.json({ ok: true, id });
}

export async function DELETE(req) {
  const { erreur } = await exigerPoste('admin');
  if (erreur) return erreur;
  const { id } = await req.json().catch(() => ({}));
  await sql`DELETE FROM aventures WHERE id = ${Number(id)}`;
  return NextResponse.json({ ok: true });
}
