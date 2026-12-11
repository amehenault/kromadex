// Garde le même nom (utilisation) pour une couleur dans la fiche d'un personnage et dans les coloriages liés.
// Seules les couleurs renommées sont recopiées, d'après leur code de crayon, dans les sous-catégories liées au personnage.
import { sql } from '@/lib/db';
import { normeCode } from '@/lib/possession';
import { lignesDe, enGroupes } from '@/lib/couleursPersonnage';
import { ecrireFiche } from '@/lib/personnages';

const propre = (s) => String(s || '').trim();
const lire = (codes) => {
  if (typeof codes !== 'string') return Array.isArray(codes) ? codes : [];
  try { const g = JSON.parse(codes); return Array.isArray(g) ? g : []; } catch { return []; }
};

// Couleurs (avec un code) dont l'utilisation a changé, retrouvées par leur id.
export function renommages(avant, apres) {
  const parId = new Map(avant.filter((r) => r?.id).map((r) => [r.id, r]));
  return apres
    .filter((r) => {
      const a = r?.id && parId.get(r.id);
      return a && r.num && propre(r.label) && propre(a.label) !== propre(r.label) && normeCode(a.num) === normeCode(r.num);
    })
    .map((r) => ({ code: normeCode(r.num), ancien: propre(parId.get(r.id).label), nouveau: propre(r.label) }));
}

// Renomme dans ces lignes : la seule ligne de ce code, ou sinon celle qui avait l'ancien nom. Modifie les lignes reçues.
export function appliquer(lignes, changements) {
  let change = false;
  for (const c of changements) {
    const memes = lignes.filter((r) => r?.num && normeCode(r.num) === c.code);
    const cibles = memes.length === 1 ? memes : memes.filter((r) => propre(r.label) === c.ancien);
    for (const r of cibles) {
      if (propre(r.label) !== c.nouveau) { r.label = c.nouveau; change = true; }
    }
  }
  return change;
}

const lieA = (g, personnageId) => String(g?.personnage?.id) === String(personnageId);

// Lignes des sous-catégories liées à ce personnage (copiées, pour pouvoir les modifier).
function cloner(groupes) {
  return groupes.map((g) => ({ ...g, rows: (g?.rows || []).map((r) => ({ ...r })) }));
}

// Fiche renommée -> coloriages de la personne liés à ce personnage.
export async function nomsFicheVersColoriages(userId, personnageId, avantCodes, apresCodes) {
  const changements = renommages(lignesDe(lire(avantCodes)), lignesDe(lire(apresCodes)));
  if (!changements.length) return 0;
  const pages = await sql`SELECT pg.id, pg.codes FROM pages pg JOIN page_personnages pp ON pp.page_id = pg.id
    WHERE pp.personnage_id = ${personnageId} AND pg.user_id = ${userId}`;
  let n = 0;
  for (const p of pages) {
    const groupes = cloner(lire(p.codes));
    const lignes = groupes.filter((g) => lieA(g, personnageId)).flatMap((g) => g.rows);
    if (!appliquer(lignes, changements)) continue;
    await sql`UPDATE pages SET codes = ${JSON.stringify(groupes)}::jsonb WHERE id = ${p.id} AND user_id = ${userId}`;
    n += 1;
  }
  return n;
}

// Coloriage renommé -> fiches de la personne pour les personnages liés aux sous-catégories.
export async function nomsColoriageVersFiches(userId, avantCodes, apresCodes) {
  const avant = lire(avantCodes);
  const apres = lire(apresCodes);
  const ids = [...new Set(apres.map((g) => g?.personnage?.id).filter(Boolean).map(String))];
  let n = 0;
  for (const pid of ids) {
    const lignesDuPerso = (groupes) => groupes.filter((g) => lieA(g, pid)).flatMap((g) => g.rows || []);
    const changements = renommages(lignesDuPerso(avant), lignesDuPerso(apres));
    if (!changements.length) continue;
    const [fiche] = await sql`SELECT codes FROM personnage_fiches WHERE user_id = ${userId} AND personnage_id = ${parseInt(pid, 10) || 0}`;
    if (!fiche) continue;
    const lignes = lignesDe(lire(fiche.codes)).map((r) => ({ ...r }));
    if (!appliquer(lignes, changements)) continue;
    await ecrireFiche(userId, parseInt(pid, 10), enGroupes(lignes));
    n += 1;
  }
  return n;
}
