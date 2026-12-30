// Couleurs douteuses (pastille qui ne correspond pas au nom du crayon) qui ont un coloriage avec photo,
// visible par l'admin (publié, ou à elle) : on peut alors corriger la pastille à la pipette.
import { sql } from '@/lib/db';
import { normeCode } from '@/lib/possession';
import { memeCrayon } from '@/lib/memeCrayon';
import { estDouteuse } from '@/lib/couleursDouteuses';
import { prevenir } from '@/lib/push';

const estHex = (h) => /^#[0-9A-F]{6}$/i.test(h || '');

// Couleurs mises « à vérifier » à la main (ex. couleurs prises sur une photo) : douteuses jusqu'à leur correction.
// La colonne se crée d'elle-même, rien à lancer à la main dans Neon.
let colonnePrete = null;
export function assurerColonneAVerifier() {
  colonnePrete ||= sql`ALTER TABLE marker_colors ADD COLUMN IF NOT EXISTS a_verifier boolean NOT NULL DEFAULT false`
    .then(() => true).catch((e) => { console.error('Colonne a_verifier :', e); colonnePrete = null; return false; });
  return colonnePrete;
}

// Douteux tant que la pastille n'est pas corrigée : tous les High Gloss (pastilles génériques), et les noms qui ne vont pas avec la couleur.
const crayonDouteux = (m) => !m.verifiee
  && (m.a_verifier || /high gloss/i.test(m.sub_type || '') || (Boolean(m.color_name) && estHex(m.hex) && estDouteuse(m.color_name, m.hex)));

// Crayons d'un coloriage : leur code, la ligne telle que notée (« 733 Guangna ») et le nom donné dans le coloriage.
export function crayonsDesCodes(codes) {
  const liste = [];
  for (const r of (Array.isArray(codes) ? codes : []).flatMap((g) => g?.rows || [])) {
    const num = String(r?.num || '').trim();
    if (!num) continue;
    const code = String(r.code || num.split(/\s+/)[0]).trim();
    liste.push({ code: normeCode(code), ligne: r, label: String(r.label || '').trim() });
  }
  return liste;
}

const correspond = (m, c) => memeCrayon(c.ligne, m);

// Toutes les couleurs douteuses, une ligne par crayon (marque, sorte, code), avec leurs coffrets.
export async function couleursDouteuses() {
  await assurerColonneAVerifier();
  const toutes = await sql`
    SELECT b.brand_name, coalesce(b.sub_type, '') AS sub_type, c.color_code, c.color_name, upper(coalesce(c.hex_value, '')) AS hex,
      array_agg(c.id ORDER BY c.id) AS ids, array_agg(DISTINCT b.range_name) AS coffrets, bool_and(c.pastille_verifiee) AS verifiee, bool_or(c.a_verifier) AS a_verifier
    FROM marker_colors c JOIN marker_brands b ON b.id = c.brand_id
    WHERE (c.color_name IS NOT NULL AND c.hex_value ~ '^#[0-9A-Fa-f]{6}$') OR b.sub_type ILIKE '%high gloss%' OR c.a_verifier
    GROUP BY 1, 2, 3, 4, 5 ORDER BY b.brand_name, sub_type, c.color_code`;
  return toutes.filter(crayonDouteux).map(({ verifiee, a_verifier, ...l }) => ({ ...l, cle: l.ids.join('-') }));
}

// Coloriages avec photo que l'admin peut ouvrir à la pipette : les publiés et les siens.
async function crayonsDesColoriages() {
  const pages = await sql`SELECT p.codes FROM pages p JOIN users u ON u.id = p.user_id
    WHERE p.image_b64 IS NOT NULL AND (p.publiee OR u.role = 'admin')`;
  return pages.flatMap((p) => crayonsDesCodes(p.codes));
}

// Douteuses séparées : avec un coloriage réalisé, ou sans. Celles qui ont un coloriage sont retenues (sans notification).
export async function douteusesParColoriage() {
  const [douteuses, crayons] = await Promise.all([couleursDouteuses(), crayonsDesColoriages()]);
  const parCode = new Map();
  for (const c of crayons) parCode.set(c.code, [...(parCode.get(c.code) || []), c]);
  const avec = [];
  const sans = [];
  for (const d of douteuses) {
    const trouves = (parCode.get(normeCode(d.color_code)) || []).filter((c) => correspond(d, c));
    if (!trouves.length) { sans.push(d); continue; }
    const vus = new Map();
    for (const c of trouves) if (c.label && !vus.has(c.label.toLowerCase())) vus.set(c.label.toLowerCase(), c.label);
    avec.push({ ...d, noms: [...vus.values()] });
  }
  const ids = avec.flatMap((d) => d.ids);
  // Retenues à tort ou coloriage retiré : elles ne comptent plus dans la pastille de l'admin.
  await sql`DELETE FROM crayons_douteux_colories WHERE marker_id = ANY(${sans.flatMap((d) => d.ids)}::int[])`;
  if (ids.length) await sql`INSERT INTO crayons_douteux_colories (marker_id) SELECT unnest(${ids}::int[]) ON CONFLICT DO NOTHING`;
  return { avec, sans };
}

// Nombre de couleurs encore douteuses qui ont un coloriage (pastille de l'admin).
export async function nbDouteusesColoriees() {
  await assurerColonneAVerifier();
  const lignes = await sql`
    SELECT b.brand_name, coalesce(b.sub_type, '') AS sub_type, c.color_code, c.color_name, upper(coalesce(c.hex_value, '')) AS hex,
      bool_and(c.pastille_verifiee) AS verifiee, bool_or(c.a_verifier) AS a_verifier
    FROM crayons_douteux_colories d JOIN marker_colors c ON c.id = d.marker_id JOIN marker_brands b ON b.id = c.brand_id
    GROUP BY 1, 2, 3, 4, 5`;
  return lignes.filter(crayonDouteux).length;
}

// Après l'enregistrement d'un coloriage avec photo : les couleurs douteuses qui y paraissent pour la première fois
// sont retenues, et l'admin est prévenue.
export async function signalerDouteusesColoriees(pageId) {
  const [p] = await sql`SELECT p.codes FROM pages p JOIN users u ON u.id = p.user_id
    WHERE p.id = ${pageId} AND p.image_b64 IS NOT NULL AND (p.publiee OR u.role = 'admin')`;
  if (!p) return;
  const crayons = crayonsDesCodes(p.codes);
  if (!crayons.length) return;
  const codes = [...new Set(crayons.map((c) => c.code))];
  await assurerColonneAVerifier();
  const candidats = await sql`
    SELECT c.id, c.color_code, c.color_name, upper(coalesce(c.hex_value, '')) AS hex, b.brand_name,
      coalesce(b.sub_type, '') AS sub_type, c.pastille_verifiee AS verifiee, c.a_verifier,
      EXISTS (SELECT 1 FROM crayons_douteux_colories d WHERE d.marker_id = c.id) AS deja
    FROM marker_colors c JOIN marker_brands b ON b.id = c.brand_id
    WHERE lower(trim(c.color_code)) = ANY(${codes})`;
  const nouveaux = candidats.filter((m) => !m.deja && crayonDouteux(m) && crayons.some((c) => correspond(m, c)));
  if (!nouveaux.length) return;
  await sql`INSERT INTO crayons_douteux_colories (marker_id) SELECT unnest(${nouveaux.map((m) => m.id)}::int[]) ON CONFLICT DO NOTHING`;
  const noms = [...new Set(nouveaux.map((m) => `${m.color_code}${m.color_name ? ` ${m.color_name}` : ''}`))];
  prevenir('douteuses', { postes: ['admin'] }, {
    titre: noms.length > 1 ? `${noms.length} couleurs douteuses ont un coloriage` : 'Une couleur douteuse a un coloriage',
    texte: noms.slice(0, 4).join(', '),
    lien: '/profil/admin?onglet=crayons',
  });
}
