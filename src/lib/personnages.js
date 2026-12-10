import { randomUUID } from 'node:crypto';
import { sql } from '@/lib/db';
import { rangerCouleurs, utilisationSansSection } from '@/lib/sectionsPersonnage';

const txt = (v, n) => String(v ?? '').replace(/\s+/g, ' ').trim().slice(0, n);
const estHex = (h) => /^#[0-9a-f]{6}$/i.test(h || '');

// Sous-catégories d'un personnage : [{ id, name, rows: [{ id, label, num, hex }] }]. Les lignes vides sont retirées.
export function lireCodesPersonnage(brut) {
  let groupes = brut;
  if (typeof brut === 'string') { try { groupes = JSON.parse(brut); } catch { groupes = []; } }
  return (Array.isArray(groupes) ? groupes : []).slice(0, 30).map((g) => ({
    id: txt(g?.id, 40),
    name: txt(g?.name, 60),
    rows: (Array.isArray(g?.rows) ? g.rows : []).slice(0, 60).map((r) => ({
      id: txt(r?.id, 40),
      label: utilisationSansSection(txt(r?.label, 100), txt(g?.name, 60)),
      num: txt(r?.num, 120),
      hex: estHex(r?.hex) ? r.hex : '',
    })).filter((r) => r.num || r.label),
  })).filter((g) => g.rows.length);
}

export const aDesCouleurs = (groupes) => groupes.some((g) => g.rows.some((r) => r.num));

// Lie un coloriage aux personnages choisis (seulement ceux de la même personne).
// Les personnages liés à une sous-catégorie comptent aussi comme liés au coloriage, et les couleurs
// de cette sous-catégorie sont ajoutées à leur fiche, rangées par section (Peau, Cheveux…).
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
        SELECT ${pageId}, id FROM personnages WHERE user_id = ${userId} AND id = ANY(${ids}::int[])
        ON CONFLICT DO NOTHING`,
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

// Ajoute à la fiche du personnage les couleurs de ses sous-catégories liées (une liste de codes de coloriages).
export async function ajouterCouleursDesSections(userId, personnageId, listeCodes, { seulementSiVide = false } = {}) {
  const lignes = listeCodes.flatMap((c) => lignesDesSections(c, personnageId));
  if (!lignes.length) return false;
  const [perso] = await sql`SELECT codes FROM personnages WHERE id = ${personnageId} AND user_id = ${userId}`;
  if (!perso) return false;
  const actuels = lireCodesPersonnage(perso.codes);
  if (seulementSiVide && aDesCouleurs(actuels)) return false;
  const { groupes, ajoutees } = rangerCouleurs(actuels, lignes, () => randomUUID());
  if (!ajoutees) return false;
  await sql`UPDATE personnages SET codes = ${JSON.stringify(lireCodesPersonnage(groupes))}::jsonb, maj_le = now(),
    publie_le = CASE WHEN partagee THEN COALESCE(publie_le, now()) ELSE publie_le END
    WHERE id = ${personnageId} AND user_id = ${userId}`;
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
