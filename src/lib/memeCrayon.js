// Une ligne de coloriage (« 651 Guangna ») désigne-t-elle ce crayon du catalogue ? Le même numéro existe chez
// plusieurs marques : le code, la marque et la sorte doivent correspondre. Sans marque notée, on ne peut pas savoir : non.
import { normeCode } from './possession.js';
import { libelleMarque } from './libelleCrayon.js';

export function memeCrayon(ligne, crayon) {
  const code = normeCode(crayon.color_code);
  if (!code) return false;
  const num = normeCode(ligne?.num);
  if (num !== code && !num.startsWith(`${code} `) && normeCode(ligne?.code) !== code) return false;
  const marque = normeCode(ligne?.marque) || (num.startsWith(`${code} `) ? num.slice(code.length).trim() : '');
  return Boolean(marque) && marque === normeCode(libelleMarque(crayon.brand_name, crayon.sub_type));
}
