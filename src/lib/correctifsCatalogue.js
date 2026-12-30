// Corrections du catalogue de crayons appliquées par l'app elle-même (rien à lancer dans Neon).
// La première passe remplace tout ; les suivantes ne touchent pas aux couleurs déjà corrigées à la pipette.
import { sql } from '@/lib/db';
import { assurerColonneAVerifier } from '@/lib/douteusesColoriees';

// Brutfuner : couleurs B001 à B072 prises sur le nuancier Skin Tone, appliquées à tous les coffrets Brutfuner
// qui ont ces numéros (peu importe comment ils sont écrits : B042, B-42, b 042). Toutes restent à vérifier.
const BRUTFUNER_B = [
  [1, '#292E2F'],
  [2, '#FAFAF7'],
  [3, '#AB8688'],
  [4, '#193471'],
  [5, '#FFC5BA'],
  [6, '#483532'],
  [7, '#785B31'],
  [8, '#FFD143'],
  [9, '#F9BF42'],
  [10, '#FFE3AB'],
  [11, '#BF6946'],
  [12, '#EC9F80'],
  [13, '#83442B'],
  [14, '#5D4237'],
  [15, '#FFC980'],
  [16, '#FFEC6C'],
  [17, '#A13F3B'],
  [18, '#FF688C'],
  [19, '#FFFFBB'],
  [20, '#B7918A'],
  [21, '#A03C3C'],
  [22, '#943F27'],
  [23, '#E7902B'],
  [24, '#FDCFB5'],
  [25, '#DCA1AB'],
  [26, '#327746'],
  [27, '#894433'],
  [28, '#FFE890'],
  [29, '#FFC689'],
  [30, '#FFD8B9'],
  [31, '#B3752C'],
  [32, '#FE3B41'],
  [33, '#D3A686'],
  [34, '#FF6950'],
  [35, '#FFEDDA'],
  [36, '#FFDCD1'],
  [37, '#EAD49F'],
  [38, '#8326A3'],
  [39, '#A9B3AE'],
  [40, '#704235'],
  [41, '#D63A38'],
  [42, '#FFB55B'],
  [43, '#9CBFED'],
  [44, '#FF875C'],
  [45, '#FF6219'],
  [46, '#FFDC8E'],
  [47, '#FFC296'],
  [48, '#EEBBA4'],
  [49, '#FF9E5F'],
  [50, '#FF9CB0'],
  [51, '#E7C59F'],
  [52, '#FFF7D1'],
  [53, '#D3A195'],
  [54, '#E6FFD6'],
  [55, '#C1A4D2'],
  [56, '#FFE9BA'],
  [57, '#C1483F'],
  [58, '#783344'],
  [59, '#FFE3C8'],
  [60, '#FFC799'],
  [61, '#FFFFB6'],
  [62, '#E9223A'],
  [63, '#938D80'],
  [64, '#93572F'],
  [65, '#D85321'],
  [66, '#FF8372'],
  [67, '#FFBB99'],
  [68, '#FF9D82'],
  [69, '#B85368'],
  [70, '#AA9142'],
  [71, '#959B9A'],
  [72, '#85505C'],
];

// tous = true : première passe, tout est remplacé. Ensuite, seulement les crayons pas encore corrigés à la pipette
// dont la couleur diffère (ex. un nouveau coffret Brutfuner ajouté plus tard).
async function brutfunerB(tous) {
  const nums = BRUTFUNER_B.map(([n]) => String(n));
  const hexes = BRUTFUNER_B.map(([, h]) => h);
  const changes = await sql`
    UPDATE marker_colors c SET hex_value = v.hex, a_verifier = true, pastille_verifiee = false
    FROM marker_brands b, unnest(${nums}::text[], ${hexes}::text[]) AS v(n, hex)
    WHERE b.id = c.brand_id AND b.brand_name ILIKE '%brutfuner%'
      AND upper(regexp_replace(c.color_code, '[^A-Za-z0-9]', '', 'g')) ~ '^B[0-9]{1,3}$'
      AND ltrim(regexp_replace(c.color_code, '\\D', '', 'g'), '0') = v.n
      AND (${tous} OR (NOT c.pastille_verifiee AND c.hex_value IS DISTINCT FROM v.hex))
    RETURNING c.id`;
  return changes.length > 0;
}

const CORRECTIFS = { 'brutfuner-nuancier-b-2026-12-30': brutfunerB };

let enCours = null;
export function appliquerCorrectifs() {
  enCours ||= (async () => {
    await assurerColonneAVerifier();
    await sql`CREATE TABLE IF NOT EXISTS correctifs_catalogue (cle text PRIMARY KEY, fait_le timestamptz NOT NULL DEFAULT now())`;
    const faits = new Set((await sql`SELECT cle FROM correctifs_catalogue`).map((r) => r.cle));
    for (const [cle, f] of Object.entries(CORRECTIFS)) {
      if (faits.has(cle)) { await f(false); continue; }
      if (await f(true)) await sql`INSERT INTO correctifs_catalogue (cle) VALUES (${cle}) ON CONFLICT DO NOTHING`;
    }
  })().catch((e) => console.error('Correctifs du catalogue :', e)).finally(() => { setTimeout(() => { enCours = null; }, 10 * 60 * 1000); });
  return enCours;
}
