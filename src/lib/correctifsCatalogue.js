// Corrections du catalogue de crayons appliquées par l'app elle-même (rien à lancer dans Neon).
// Chacune ne s'applique qu'une fois, et seulement quand elle a trouvé des crayons à changer.
import { sql } from '@/lib/db';
import { assurerColonneAVerifier } from '@/lib/douteusesColoriees';

// Brutfuner Skin Tone (B001 à B072) : couleurs prises sur la photo du nuancier, toutes à vérifier.
const BRUTFUNER_SKIN = [
  [1, '#1B1B21'],
  [2, '#F5F5F4'],
  [3, '#BEA2AB'],
  [4, '#15377B'],
  [5, '#FAD2D1'],
  [6, '#453230'],
  [7, '#8F6541'],
  [8, '#FBD769'],
  [9, '#F6C455'],
  [10, '#F9E9D9'],
  [11, '#C67956'],
  [12, '#F2C8B6'],
  [13, '#A15640'],
  [14, '#5C3B30'],
  [15, '#FFCBA1'],
  [16, '#FEEB9B'],
  [17, '#AC5051'],
  [18, '#F196B9'],
  [19, '#FCF5D7'],
  [20, '#CCAFB0'],
  [21, '#9E333E'],
  [22, '#AC5139'],
  [23, '#ECA453'],
  [24, '#FBE4D7'],
  [25, '#E8C6D2'],
  [26, '#338652'],
  [27, '#9F5047'],
  [28, '#FFE2A9'],
  [29, '#FFCAA5'],
  [30, '#FEE1D3'],
  [31, '#BB7633'],
  [32, '#EC4151'],
  [33, '#DAB7A5'],
  [34, '#EFFAE5'],
  [35, '#FCEFEB'],
  [36, '#FCE7E5'],
  [37, '#EBD9C1'],
  [38, '#964FBC'],
  [39, '#C7CBCA'],
  [40, '#7E4D45'],
  [41, '#C92121'],
  [42, '#FFC07D'],
  [43, '#CFE4F6'],
  [44, '#FC8B69'],
  [45, '#FB7668'],
  [46, '#FCDAA7'],
  [47, '#F8CCB3'],
  [48, '#EFC7BC'],
  [49, '#FFA276'],
  [50, '#F8B2CE'],
  [51, '#EED7C5'],
  [52, '#F8EDDF'],
  [53, '#DEB4B0'],
  [55, '#D6BFE4'],
  [56, '#FFE5CC'],
  [57, '#BB4E4B'],
  [58, '#6B233A'],
  [59, '#FCE9DF'],
  [60, '#FECAB0'],
  [61, '#FBFACB'],
  [62, '#E32844'],
  [63, '#A8A39D'],
  [64, '#A05A3A'],
  [65, '#DA572A'],
  [66, '#F4A3A4'],
  [67, '#FFC5B5'],
  [68, '#FBADA2'],
  [69, '#D882A6'],
  [70, '#CFB164'],
  [71, '#C8CCCF'],
  [72, '#C28397'],
];

async function brutfunerSkin() {
  const nums = BRUTFUNER_SKIN.map(([n]) => String(n));
  const hexes = BRUTFUNER_SKIN.map(([, h]) => h);
  const kits = sql`SELECT b.id FROM marker_brands b WHERE b.brand_name ILIKE '%brutfuner%' AND (
      concat(b.range_name, ' ', b.sub_type) ~* '(skin|peau)'
      OR (SELECT count(*) FROM marker_colors x WHERE x.brand_id = b.id AND x.color_code ~* '^\\s*B[^a-z]') >= 30)`;
  const changes = await sql`
    UPDATE marker_colors c SET hex_value = v.hex, a_verifier = true, pastille_verifiee = false
    FROM unnest(${nums}::text[], ${hexes}::text[]) AS v(n, hex)
    WHERE c.brand_id IN (${kits})
      AND ltrim(regexp_replace(c.color_code, '\\D', '', 'g'), '0') = v.n
    RETURNING c.id`;
  if (!changes.length) return false;
  await sql`UPDATE marker_colors SET a_verifier = true, pastille_verifiee = false WHERE brand_id IN (${kits})`;
  return true;
}

const CORRECTIFS = { 'brutfuner-skin-tone-2026-12-30': brutfunerSkin };

let enCours = null;
export function appliquerCorrectifs() {
  enCours ||= (async () => {
    await assurerColonneAVerifier();
    await sql`CREATE TABLE IF NOT EXISTS correctifs_catalogue (cle text PRIMARY KEY, fait_le timestamptz NOT NULL DEFAULT now())`;
    const faits = new Set((await sql`SELECT cle FROM correctifs_catalogue`).map((r) => r.cle));
    for (const [cle, f] of Object.entries(CORRECTIFS)) {
      if (faits.has(cle)) continue;
      if (await f()) await sql`INSERT INTO correctifs_catalogue (cle) VALUES (${cle}) ON CONFLICT DO NOTHING`;
    }
  })().catch((e) => console.error('Correctifs du catalogue :', e)).finally(() => { setTimeout(() => { enCours = null; }, 10 * 60 * 1000); });
  return enCours;
}
