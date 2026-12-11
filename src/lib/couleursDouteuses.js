// Repère les crayons dont la pastille ne correspond pas au nom (« Red » enregistré en bleu, etc.).
// Les noms nuancés (pâle, foncé, gris, brun…) sont ignorés : la teinte peut alors vraiment s'éloigner.

export function hsl(hex) {
  const [r, g, b] = [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16) / 255);
  const max = Math.max(r, g, b);
  const min = Math.min(r, g, b);
  const l = (max + min) / 2;
  const d = max - min;
  let h = 0;
  if (d) {
    if (max === r) h = ((g - b) / d) % 6;
    else if (max === g) h = (b - r) / d + 2;
    else h = (r - g) / d + 4;
    h *= 60;
    if (h < 0) h += 360;
  }
  const s = d ? d / (1 - Math.abs(2 * l - 1)) : 0;
  return { h, s, l };
}

const NUANCES = /(pale|light|clair|pastel|dark|fonc|grey|gray|gris|ish|tint|warm|cool|brown|brun|ochre|ocre|earth|terre|olive|khaki|kaki|bronze|mauve|wine|vin|plum|prune|burnt|brul|deep|profond|smoke|fum|dusty|fan|mist)/i;

const REGLES = [
  [/\b(red|rouge|rojo|crimson|scarlet|cramoisi|carmin)\b/i, (c) => c.s > 0.25 && (c.h < 25 || c.h > 330)],
  [/\b(blue|bleu|azul|navy|marine|cobalt|ultramarine|outremer)\b/i, (c) => c.s > 0.12 && c.h > 160 && c.h < 265],
  [/\b(green|vert|verde)\b/i, (c) => c.s > 0.1 && c.h > 50 && c.h < 190],
  [/\b(yellow|jaune|amarillo|lemon|citron)\b/i, (c) => c.s > 0.25 && c.h > 30 && c.h < 75],
  [/\b(purple|violet|lilac|lavender|lavande|lilas)\b/i, (c) => c.s > 0.08 && c.h > 230 && c.h < 345],
  [/\b(orange)\b/i, (c) => c.s > 0.3 && c.h > 8 && c.h < 48],
  [/\b(black|noir|negro)\b/i, (c) => c.l < 0.3],
  [/\b(white|blanc|blanco)\b/i, (c) => c.l > 0.8],
];

export function estDouteuse(nom, hex) {
  if (!nom || !/^#[0-9a-f]{6}$/i.test(hex || '') || NUANCES.test(nom)) return false;
  const regle = REGLES.find(([re]) => re.test(nom));
  return regle ? !regle[1](hsl(hex)) : false;
}
