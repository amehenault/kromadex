import { NextResponse } from 'next/server';
import { sql } from '@/lib/db';
import { exigerPoste } from '@/lib/roles';
import { normeCode } from '@/lib/possession';
import { memeCrayon } from '@/lib/memeCrayon';
import { douteusesParColoriage, assurerColonneAVerifier } from '@/lib/douteusesColoriees';

export const dynamic = 'force-dynamic';

const estHex = (h) => /^#[0-9a-f]{6}$/i.test(h || '');
const premierMot = (s) => String(s || '').trim().split(/\s+/)[0].toLowerCase();

// Une ligne par crayon : marque, sorte, code et couleur, avec les coffrets qui le contiennent.
async function groupes(condition) {
  const lignes = await sql`
    SELECT b.brand_name, coalesce(b.sub_type, '') AS sub_type, c.color_code, coalesce(c.color_name, '') AS color_name, upper(coalesce(c.hex_value, '')) AS hex,
      array_agg(c.id ORDER BY c.id) AS ids, array_agg(DISTINCT b.range_name) AS coffrets
    FROM marker_colors c JOIN marker_brands b ON b.id = c.brand_id
    WHERE ${condition}
    GROUP BY 1, 2, 3, 4, 5
    ORDER BY b.brand_name, sub_type, c.color_code
    LIMIT 400`;
  return lignes.map((l) => ({ ...l, cle: l.ids.join('-') }));
}

// Code d'une ligne de coloriage (« BG-265 Languo gel acrylique ») qui correspond à ce code de crayon.
const memeCode = (num, code) => {
  const n = normeCode(num);
  const c = normeCode(code);
  return Boolean(c) && (n === c || n.startsWith(`${c} `));
};

export async function GET(req) {
  const { profil, erreur } = await exigerPoste('admin');
  if (erreur) return erreur;
  const p = new URL(req.url).searchParams;

  if (p.get('douteuses')) {
    const { avec, sans } = await douteusesParColoriage();
    return NextResponse.json({ avec, sans });
  }

  const code = String(p.get('code') || '').trim().slice(0, 40);
  if (code) {
    // Le même code chez la même marque (toutes sortes et tous coffrets), pour corriger toutes les copies d'un coup.
    const marque = premierMot(p.get('marque'));
    const crayons = await groupes(marque
      ? sql`lower(c.color_code) = lower(${code}) AND lower(b.brand_name) LIKE ${`${marque}%`}`
      : sql`lower(c.color_code) = lower(${code})`);
    // Coloriages avec image (les miens et ceux publiés) où ce crayon est utilisé (même code, même marque, même sorte) : pour la pipette.
    const crayon = { color_code: code, brand_name: p.get('marque') || '', sub_type: p.get('sorte') || '' };
    const pages = await sql`
      SELECT id, title, tome, page_no, codes FROM pages
      WHERE (user_id = ${profil.id} OR publiee) AND image_b64 IS NOT NULL AND codes::text ILIKE ${`%${code}%`}
      ORDER BY (user_id = ${profil.id}) DESC, created_at DESC LIMIT 60`;
    const images = pages
      .filter((pg) => (Array.isArray(pg.codes) ? pg.codes : []).some((g) => (g?.rows || []).some((r) => memeCrayon(r, crayon))))
      .slice(0, 24)
      // Où ce crayon est utilisé dans le coloriage : personnage lié (sinon sous-catégorie) et nom donné (« Fond : Barque »).
      .map(({ codes, ...pg }) => ({ ...pg, noms: [...new Set((Array.isArray(codes) ? codes : []).flatMap((g) => (g?.rows || [])
        .filter((r) => memeCrayon(r, crayon))
        .map((r) => [String(g.personnage?.nom || g.name || '').trim(), String(r.label || '').trim()].filter(Boolean).join(' : ')))
        .filter(Boolean))] }));
    return NextResponse.json({ crayons, images });
  }

  const q = String(p.get('q') || '').trim().slice(0, 60);
  if (!q) return NextResponse.json({ crayons: [] });
  const crayons = await groupes(sql`(c.color_code ILIKE ${`%${q}%`} OR c.color_name ILIKE ${`%${q}%`})`);
  return NextResponse.json({ crayons });
}

// Remplace la couleur dans les copies qui avaient l'ancienne pastille de ce code.
function corrigerCodes(groupesCodes, corrections) {
  let change = false;
  const codes = (Array.isArray(groupesCodes) ? groupesCodes : []).map((g) => ({
    ...g,
    rows: (g?.rows || []).map((r) => {
      const c = corrections.find((x) => memeCode(r.num, x.code) && String(r.hex || '').toUpperCase() === x.ancien);
      if (!c) return r;
      change = true;
      return { ...r, hex: c.hex };
    }),
  }));
  return change ? codes : null;
}

export async function PUT(req) {
  const { erreur } = await exigerPoste('admin');
  if (erreur) return erreur;
  const b = await req.json().catch(() => ({}));
  const hex = String(b.hex || '').toUpperCase();
  const ids = (Array.isArray(b.ids) ? b.ids : []).map(Number).filter(Number.isInteger).slice(0, 500);
  if (!estHex(hex) || !ids.length) return NextResponse.json({ error: 'Couleur invalide' }, { status: 400 });

  const anciens = await sql`SELECT id, color_code, upper(coalesce(hex_value, '')) AS hex FROM marker_colors WHERE id = ANY(${ids})`;
  if (!anciens.length) return NextResponse.json({ error: 'Crayon introuvable' }, { status: 404 });
  await assurerColonneAVerifier();
  await sql`UPDATE marker_colors SET hex_value = ${hex}, pastille_verifiee = true, a_verifier = false WHERE id = ANY(${ids})`;

  // Les pastilles déjà enregistrées (coloriages, personnages, crayons à l'unité) suivent le catalogue.
  const corrections = [...new Map(anciens.filter((a) => a.hex && a.hex !== hex)
    .map((a) => [`${a.color_code}|${a.hex}`, { code: a.color_code, ancien: a.hex, hex }])).values()];
  let maj = 0;
  for (const c of corrections) {
    const motif = `%${c.code}%`;
    for (const [table, lignes] of [
      ['pages', await sql`SELECT id, codes FROM pages WHERE codes::text ILIKE ${motif} AND codes::text ILIKE ${`%${c.ancien}%`}`],
      ['personnage_fiches', await sql`SELECT id, codes FROM personnage_fiches WHERE codes::text ILIKE ${motif} AND codes::text ILIKE ${`%${c.ancien}%`}`],
      ['personnages', await sql`SELECT id, codes FROM personnages WHERE codes::text ILIKE ${motif} AND codes::text ILIKE ${`%${c.ancien}%`}`],
    ]) {
      for (const l of lignes) {
        const codes = corrigerCodes(l.codes, [c]);
        if (!codes) continue;
        const json = JSON.stringify(codes);
        if (table === 'pages') await sql`UPDATE pages SET codes = ${json}::jsonb WHERE id = ${l.id}`;
        else if (table === 'personnage_fiches') await sql`UPDATE personnage_fiches SET codes = ${json}::jsonb WHERE id = ${l.id}`;
        else await sql`UPDATE personnages SET codes = ${json}::jsonb WHERE id = ${l.id}`;
        maj += 1;
      }
    }
    const unite = await sql`UPDATE crayons_unite SET hex = ${hex} WHERE lower(code) = lower(${c.code}) AND upper(hex) = ${c.ancien} RETURNING id`;
    maj += unite.length;
  }
  return NextResponse.json({ ok: true, crayons: ids.length, maj });
}
