import { sql } from '@/lib/db';
import { accorderXP, FUSEAU } from '@/lib/series';
import { listerMesTomes } from '@/lib/mesTomes';

export const XP_OBJECTIF = 2;
// Les objectifs spéciaux (mesurés) valent bien plus qu'une page : ils ne passent pas par la limite par jour.
export const XP_OBJECTIFS = { libre: XP_OBJECTIF, annee: 150, tome: 100, mois: 25 };
export const xpObjectif = (genre) => XP_OBJECTIFS[genre] ?? XP_OBJECTIF;
export const MAX_OBJECTIFS_ACTIFS = 30;
export const MAX_XP_OBJECTIFS_JOUR = 5;

// Sortes d'objectifs : libre (texte ou page d'un tome), annee (N coloriages dans une année),
// mois (N coloriages chaque mois) et tome (finir un tome à N %).
export const GENRES = ['libre', 'annee', 'mois', 'tome'];

// Les colonnes des objectifs mesurés se créent d'elles-mêmes : rien à lancer à la main dans Neon.
let colonnesPretes = null;
export function assurerColonnes() {
  colonnesPretes ||= sql`ALTER TABLE objectifs_perso
      ADD COLUMN IF NOT EXISTS genre text NOT NULL DEFAULT 'libre',
      ADD COLUMN IF NOT EXISTS cible int,
      ADD COLUMN IF NOT EXISTS annee int`
    .then(() => true)
    .catch((e) => { console.error('Colonnes objectifs_perso :', e); colonnesPretes = null; return false; });
  return colonnesPretes;
}

async function recompenser(userId, id, genre = 'libre', cle = `objectif:${id}`) {
  if (genre !== 'libre') return (await accorderXP(userId, cle, xpObjectif(genre))) ? xpObjectif(genre) : 0;
  const [{ n }] = await sql`
    SELECT count(*)::int AS n FROM xp_journal
    WHERE user_id = ${userId} AND cle LIKE 'objectif:%'
      AND (cree_le AT TIME ZONE ${FUSEAU})::date = (now() AT TIME ZONE ${FUSEAU})::date`;
  if (n >= MAX_XP_OBJECTIFS_JOUR) return 0;
  return (await accorderXP(userId, cle, XP_OBJECTIF)) ? XP_OBJECTIF : 0;
}

export async function terminerObjectif(userId, id, genre = 'libre') {
  const [o] = await sql`UPDATE objectifs_perso SET termine_le = now() WHERE id = ${Number(id) || 0} AND user_id = ${userId} AND termine_le IS NULL RETURNING id`;
  return o ? { xp: await recompenser(userId, o.id, genre) } : null;
}

const MOIS = ['janvier', 'février', 'mars', 'avril', 'mai', 'juin', 'juillet', 'août', 'septembre', 'octobre', 'novembre', 'décembre'];

// Progression de chaque objectif mesuré : { fait, cible, unite, detail }.
async function mesurer(userId, objectifs) {
  const genres = new Set(objectifs.map((o) => o.genre));
  const [parMois, tomes] = await Promise.all([
    genres.has('annee') || genres.has('mois')
      ? sql`SELECT to_char(created_at AT TIME ZONE ${FUSEAU}, 'YYYY-MM') AS mois, count(*)::int AS n
            FROM pages WHERE user_id = ${userId} GROUP BY 1`
      : [],
    genres.has('tome') ? listerMesTomes(userId) : [],
  ]);
  const nMois = Object.fromEntries(parMois.map((m) => [m.mois, m.n]));
  const parAnnee = {};
  for (const [m, n] of Object.entries(nMois)) parAnnee[m.slice(0, 4)] = (parAnnee[m.slice(0, 4)] || 0) + n;
  const ici = new Date(new Date().toLocaleString('en-US', { timeZone: FUSEAU }));
  const an = ici.getFullYear();
  const moisCourant = `${an}-${String(ici.getMonth() + 1).padStart(2, '0')}`;

  return objectifs.map((o) => {
    if (o.genre === 'annee') {
      const fait = parAnnee[String(o.annee)] || 0;
      const detail = o.annee > an ? `Le compte commence le 1er janvier ${o.annee}.` : null;
      return { ...o, progres: { fait, cible: o.cible, unite: 'coloriages', detail } };
    }
    if (o.genre === 'mois') {
      const fait = nMois[moisCourant] || 0;
      // Mois réussis depuis la création de l'objectif, cette année.
      const depart = new Date(o.cree_le);
      let reussis = 0; let comptes = 0;
      for (let m = 0; m <= ici.getMonth(); m += 1) {
        const cle = `${an}-${String(m + 1).padStart(2, '0')}`;
        if (new Date(an, m + 1, 0) < new Date(depart.getFullYear(), depart.getMonth(), 1)) continue;
        comptes += 1;
        if ((nMois[cle] || 0) >= o.cible) reussis += 1;
      }
      return { ...o, progres: { fait, cible: o.cible, mois: moisCourant, unite: `coloriages en ${MOIS[ici.getMonth()]}`, detail: `Mois réussis en ${an} : ${reussis} sur ${comptes}` } };
    }
    if (o.genre === 'tome') {
      const t = tomes.find((x) => x.nom.toLowerCase() === String(o.tome).toLowerCase());
      if (!t?.total) return { ...o, progres: { fait: t?.faites || 0, cible: null, unite: 'pages', detail: 'Le nombre de pages de ce tome n’est pas connu : ajoute-le dans ta bibliothèque pour voir le pourcentage.' } };
      const pct = Math.min(100, Math.floor((t.faites * 100) / t.total));
      return { ...o, progres: { fait: pct, cible: o.cible, unite: '%', detail: `${t.faites} pages sur ${t.total}` } };
    }
    return o;
  });
}

export async function listerObjectifs(userId) {
  const colonnes = await assurerColonnes();
  const finis = await sql`
    UPDATE objectifs_perso o SET termine_le = now()
    WHERE o.user_id = ${userId} AND o.termine_le IS NULL AND o.tome <> '' AND o.page_no <> ''
      AND EXISTS (SELECT 1 FROM pages p WHERE p.user_id = ${userId} AND lower(trim(p.tome)) = lower(trim(o.tome))
                    AND trim(o.page_no) = ANY(string_to_array(trim(p.page_no), '-')) AND p.created_at >= o.cree_le AND p.image_b64 IS NOT NULL)
    RETURNING o.id`;
  for (const f of finis) await recompenser(userId, f.id);
  if (!colonnes) {
    return sql`
      SELECT id, texte, tome, page_no, cree_le, termine_le, 'libre' AS genre FROM objectifs_perso
      WHERE user_id = ${userId} AND termine_le IS NULL
      ORDER BY cree_le DESC`;
  }
  const lignes = await sql`
    SELECT id, texte, tome, page_no, cree_le, termine_le, genre, cible, annee FROM objectifs_perso
    WHERE user_id = ${userId} AND (termine_le IS NULL OR (genre <> 'libre' AND termine_le > now() - interval '14 days'))
    ORDER BY termine_le IS NOT NULL, cree_le DESC`;
  const mesures = await mesurer(userId, lignes);
  // Un objectif d'année ou de tome atteint se coche tout seul et rapporte ses XP.
  for (const o of mesures) {
    if (o.termine_le || !(o.genre === 'annee' || o.genre === 'tome') || !o.progres?.cible) continue;
    if (o.progres.fait >= o.progres.cible) {
      const r = await terminerObjectif(userId, o.id, o.genre);
      if (r) o.termine_le = new Date().toISOString();
    }
  }
  // Objectif par mois : ses XP sont gagnés chaque mois où il est atteint.
  for (const o of mesures) {
    if (o.genre !== 'mois' || o.termine_le || !o.progres?.cible || o.progres.fait < o.progres.cible) continue;
    await recompenser(userId, o.id, 'mois', `objectif:${o.id}:${o.progres.mois}`);
    o.progres.atteint = true;
  }
  return mesures;
}
