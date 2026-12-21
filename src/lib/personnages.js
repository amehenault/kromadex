import { randomUUID } from 'node:crypto';
import { sql } from '@/lib/db';
import { ajouterCouleurs, lignesDe, enGroupes } from '@/lib/couleursPersonnage';

const txt = (v, n) => String(v ?? '').replace(/\s+/g, ' ').trim().slice(0, n);
const estHex = (h) => /^#[0-9a-f]{6}$/i.test(h || '');

// Couleurs d'un personnage : une sous-catégorie par groupe (Peau ou Pelage, Corps…), dans l'ordre des groupes.
// Les lignes sans groupe connu sont rangées d'après leur utilisation ; les lignes vides sont retirées.
export function lireCodesPersonnage(brut) {
  let groupes = brut;
  if (typeof brut === 'string') { try { groupes = JSON.parse(brut); } catch { groupes = []; } }
  const lignes = lignesDe(groupes).slice(0, 120).map((r) => ({
    id: txt(r?.id, 40),
    label: txt(r?.label, 100),
    num: txt(r?.num, 120),
    hex: estHex(r?.hex) ? r.hex : '',
    groupe: r.groupe,
    ...Object.fromEntries(['nom', 'gamme', 'code', 'marque'].map((k) => [k, txt(r?.[k], 120)]).filter(([, v]) => v)),
  })).filter((r) => r.num || r.label);
  return enGroupes(lignes);
}

export const aDesCouleurs = (groupes) => groupes.some((g) => g.rows.some((r) => r.num));

// Lie un coloriage aux personnages choisis (communs à tout le monde) et crée la fiche de la personne au besoin.
// Les personnages liés à une sous-catégorie comptent aussi comme liés au coloriage, et les couleurs
// de cette sous-catégorie qui ont une utilisation sont ajoutées à sa fiche.
export async function lierPersonnages(userId, pageId, brut, codes) {
  let ids = [];
  try { ids = JSON.parse(String(brut || '[]')); } catch {}
  const parSection = [...new Set(idsDesSections(codes))];
  ids = [...new Set([...(Array.isArray(ids) ? ids : []), ...parSection].map((x) => parseInt(x, 10)).filter((x) => x > 0))].slice(0, 30);
  const [page] = await sql`SELECT id FROM pages WHERE id = ${pageId} AND user_id = ${userId}`;
  if (!page) return;
  await sql.transaction([
    sql`DELETE FROM page_personnages WHERE page_id = ${pageId}`,
    sql`INSERT INTO page_personnages (page_id, personnage_id)
        SELECT ${pageId}, id FROM personnages WHERE id = ANY(${ids}::int[])
        ON CONFLICT DO NOTHING`,
    sql`INSERT INTO personnage_fiches (user_id, personnage_id)
        SELECT ${userId}, id FROM personnages WHERE id = ANY(${ids}::int[])
        ON CONFLICT (user_id, personnage_id) DO NOTHING`,
  ]);
  for (const pid of parSection) {
    await ajouterCouleursDesSections(userId, pid, [codes]).catch(() => {});
  }
}

// Lignes avec un code des sous-catégories liées à ce personnage.
export function lignesDesSections(codes, personnageId) {
  let groupes = codes;
  if (typeof codes === 'string') { try { groupes = JSON.parse(codes); } catch { groupes = []; } }
  return (Array.isArray(groupes) ? groupes : [])
    .filter((g) => String(g?.personnage?.id) === String(personnageId))
    .flatMap((g) => g.rows || []).filter((r) => r?.num);
}

// Enregistre les couleurs d'une fiche ; elle est publiée dans le fil la première fois qu'elle est partagée avec des couleurs.
async function ecrireFiche(userId, personnageId, codes) {
  const propres = lireCodesPersonnage(codes);
  await sql`UPDATE personnage_fiches SET codes = ${JSON.stringify(propres)}::jsonb, maj_le = now(),
    publie_le = CASE WHEN partagee AND ${aDesCouleurs(propres)}::boolean THEN COALESCE(publie_le, now()) ELSE publie_le END
    WHERE user_id = ${userId} AND personnage_id = ${personnageId}`;
}

// Ajoute à la fiche de la personne les couleurs des sous-catégories liées à ce personnage (une liste de codes de coloriages).
export async function ajouterCouleursDesSections(userId, personnageId, listeCodes, { seulementSiVide = false } = {}) {
  const lignes = listeCodes.flatMap((c) => lignesDesSections(c, personnageId));
  if (!lignes.length) return false;
  const [fiche] = await sql`SELECT codes FROM personnage_fiches WHERE personnage_id = ${personnageId} AND user_id = ${userId}`;
  if (!fiche) return false;
  const actuels = lireCodesPersonnage(fiche.codes);
  if (seulementSiVide && aDesCouleurs(actuels)) return false;
  const { lignes: toutes, ajoutees } = ajouterCouleurs(lignesDe(actuels), lignes, () => randomUUID());
  if (!ajoutees) return false;
  await ecrireFiche(userId, personnageId, enGroupes(toutes));
  return true;
}
export { ecrireFiche };

// Noms qui se ressemblent : mêmes lettres sans accents ni ponctuation, l'un contient l'autre, ou une ou deux lettres de différence.
export { cleTag as cleNom } from '@/lib/tags';
import { cleTag as cleNom } from '@/lib/tags';
function distance(a, b) {
  if (Math.abs(a.length - b.length) > 2) return 99;
  let prec = Array.from({ length: b.length + 1 }, (_, j) => j);
  for (let i = 1; i <= a.length; i++) {
    const ligne = [i];
    for (let j = 1; j <= b.length; j++) ligne[j] = Math.min(prec[j] + 1, ligne[j - 1] + 1, prec[j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1));
    prec = ligne;
  }
  return prec[b.length];
}
export function ressemble(a, b) {
  const x = cleNom(a), y = cleNom(b);
  if (!x || !y) return false;
  if (x === y) return true;
  if (Math.min(x.length, y.length) >= 3 && (x.includes(y) || y.includes(x))) return true;
  return Math.min(x.length, y.length) >= 4 && distance(x, y) <= (Math.min(x.length, y.length) >= 7 ? 2 : 1);
}

export async function personnagesSemblables(nom, saufId = 0) {
  const tous = await sql`SELECT p.id, p.nom, p.univers, p.maj_le, EXISTS (SELECT 1 FROM page_personnages ppv JOIN pages pgv ON pgv.id = ppv.page_id WHERE ppv.personnage_id = p.id AND pgv.publiee AND pgv.image_b64 IS NOT NULL) AS a_image FROM personnages p WHERE p.id <> ${saufId}`;
  const cle = cleNom(nom);
  return tous.filter((p) => ressemble(nom, p.nom))
    .sort((a, b) => (cleNom(b.nom) === cle) - (cleNom(a.nom) === cle) || a.nom.localeCompare(b.nom, 'fr'))
    .slice(0, 8);
}

// Fusionne deux personnages : tout ce qui pointe vers « retirer » passe à « garder », puis « retirer » est supprimé.
export async function fusionnerPersonnages(garder, retirer) {
  const [a] = await sql`SELECT id, image_b64 FROM personnages WHERE id = ${garder}`;
  const [b] = await sql`SELECT id, image_b64, image_type FROM personnages WHERE id = ${retirer}`;
  if (!a || !b || a.id === b.id) return false;

  // Fiches : celles des personnes qui avaient déjà « garder » reçoivent les couleurs manquantes, les autres changent de personnage.
  const fichesB = await sql`SELECT f.id, f.user_id, f.codes, f.partagee, f.publie_le, g.id AS id_garder, g.codes AS codes_garder
    FROM personnage_fiches f LEFT JOIN personnage_fiches g ON g.user_id = f.user_id AND g.personnage_id = ${garder}
    WHERE f.personnage_id = ${retirer}`;
  for (const f of fichesB) {
    if (!f.id_garder) {
      await sql`UPDATE personnage_fiches SET personnage_id = ${garder} WHERE id = ${f.id}`;
      continue;
    }
    const { lignes } = ajouterCouleurs(lignesDe(lireCodesPersonnage(f.codes_garder)), lignesDe(lireCodesPersonnage(f.codes)), () => randomUUID());
    await sql.transaction([
      sql`UPDATE personnage_fiches SET codes = ${JSON.stringify(lireCodesPersonnage(enGroupes(lignes)))}::jsonb, maj_le = now(),
          partagee = partagee OR ${f.partagee}, publie_le = LEAST(publie_le, ${f.publie_le}::timestamptz) WHERE id = ${f.id_garder}`,
      sql`INSERT INTO personnage_fiche_likes (user_id, fiche_id) SELECT user_id, ${f.id_garder} FROM personnage_fiche_likes WHERE fiche_id = ${f.id} ON CONFLICT DO NOTHING`,
      sql`DELETE FROM personnage_fiches WHERE id = ${f.id}`,
    ]);
  }

  // Coloriages : liens et sous-catégories liées.
  const pages = await sql`SELECT DISTINCT p.id, p.codes FROM pages p JOIN page_personnages pp ON pp.page_id = p.id WHERE pp.personnage_id = ${retirer}`;
  await sql`INSERT INTO page_personnages (page_id, personnage_id) SELECT page_id, ${garder} FROM page_personnages WHERE personnage_id = ${retirer} ON CONFLICT DO NOTHING`;
  for (const p of pages) {
    if (!Array.isArray(p.codes) || !p.codes.some((g) => String(g?.personnage?.id) === String(retirer))) continue;
    const codes = p.codes.map((g) => (String(g?.personnage?.id) === String(retirer) ? { ...g, personnage: { id: garder, nom: g.personnage.nom } } : g));
    await sql`UPDATE pages SET codes = ${JSON.stringify(codes)}::jsonb WHERE id = ${p.id}`;
  }

  await sql.transaction([
    ...(a.image_b64 || !b.image_b64 ? [] : [sql`UPDATE personnages SET image_b64 = ${b.image_b64}, image_type = ${b.image_type}, maj_le = now() WHERE id = ${garder}`]),
    sql`UPDATE personnage_signalements SET traite = true WHERE personnage_id = ${garder} AND doublon_de = ${retirer}`,
    sql`DELETE FROM personnages WHERE id = ${retirer}`,
  ]);
  return true;
}

// Tous les crayons d'une personne (coffrets, crayons du catalogue et crayons à l'unité).
export async function crayonsDe(userId) {
  const uid = String(userId);
  const [catalogue, unite] = await Promise.all([
    sql`
      SELECT DISTINCT ON (mc.id) mc.color_code AS code, mc.color_name AS nom, upper(mc.hex_value) AS hex,
             mb.brand_name AS marque, mb.sub_type AS sorte
      FROM marker_colors mc JOIN marker_brands mb ON mb.id = mc.brand_id
      WHERE mc.brand_id IN (SELECT brand_id FROM user_sets WHERE user_id = ${uid})
         OR mc.id IN (SELECT color_id FROM user_markers WHERE user_id = ${uid})`,
    sql`SELECT code, '' AS nom, upper(hex) AS hex, marque, '' AS sorte FROM crayons_unite WHERE user_id = ${userId}`,
  ]);
  return [...catalogue, ...unite];
}

export function idsDesSections(codes) {
  let groupes = codes;
  if (typeof codes === 'string') { try { groupes = JSON.parse(codes); } catch { groupes = []; } }
  return (Array.isArray(groupes) ? groupes : []).map((g) => parseInt(g?.personnage?.id, 10)).filter((x) => x > 0);
}
