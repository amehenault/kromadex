'use client';
import { Copy } from 'lucide-react';
import { Glyph } from './SymbolPicker';
import { estHex, texteSur, foisDuCrayon } from '@/lib/couleurTexte';

// Le code du crayon en gros, puis le nom de la couleur, la marque et la gamme. Sans code noté à part (anciens codes),
// le premier mot sert de code et le reste de marque.
export function partiesCrayon(r) {
  const num = String(r.num || '').trim();
  if (r.code) return { code: r.code, marque: r.marque || num.slice(String(r.code).length).trim() };
  const i = num.indexOf(' ');
  return i < 0 ? { code: num, marque: '' } : { code: num.slice(0, i), marque: num.slice(i + 1) };
}

export function CorpsCarteCode({ r, fois = 0 }) {
  const { code, marque } = partiesCrayon(r);
  return (
    <>
      <span className="code">{code || '?'}</span>
      {r.nom && <span className="nom">{r.nom}</span>}
      {marque && <span className="marque">{marque}</span>}
      {r.gamme && <span className="gamme">{r.gamme}</span>}
      {fois > 1 && <span className="carte-code-fois" title={`Ce crayon sert à ${fois} symboles`}><Copy size={12} aria-hidden="true" />×{fois}</span>}
    </>
  );
}

export const styleCorps = (hex) => (estHex(hex) ? { background: hex, color: texteSur(hex) } : { background: 'var(--carte)', color: 'var(--texte-principal)' });
export const styleTete = styleCorps;

// Une couleur en lecture : le symbole en haut (s'il y en a un), le crayon en couleur, l'utilisation en bas.
export function CarteCouleur({ r, sym, fois = 0 }) {
  return (
    <div className="carte-code">
      {sym !== undefined && <div className="carte-code-tete" style={styleCorps(r.hex)}><span className="carte-code-sym" style={sym ? undefined : { opacity: 0.6 }}>{sym ? <Glyph v={sym} /> : '–'}</span></div>}
      <div className="carte-code-corps" style={{ ...styleCorps(r.hex), cursor: 'default', ...(sym === undefined ? { paddingTop: '8px' } : {}) }}><CorpsCarteCode r={r} fois={fois} /></div>
      {r.label && <div className="carte-code-utilisation">{r.label}</div>}
    </div>
  );
}

// Codes couleurs en lecture : chaque sous-catégorie et ses cartes (symbole, couleur, nom, code).
export default function CartesCodesLecture({ codes }) {
  const groupes = (Array.isArray(codes) ? codes : []).map((g) => ({ ...g, rows: (g.rows || []).filter((r) => r.num || r.label) })).filter((g) => g.rows.length);
  if (!groupes.length) return <small style={{ color: 'var(--texte-secondaire)' }}>Aucun code couleur noté.</small>;
  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
      {groupes.map((g, i) => (
        <div key={g.id || i}>
          {g.name && <b style={{ display: 'block', marginBottom: '6px' }}>{g.name}</b>}
          <div className="grille-cartes-codes">
            {g.rows.map((r, j) => (
              <div key={r.id || j} className="carte-code">
                <div className="carte-code-tete" style={styleTete(r.hex)}><span className="carte-code-sym"><Glyph v={r.sym} /></span></div>
                <div className="carte-code-corps" style={styleCorps(r.hex)}><CorpsCarteCode r={r} fois={foisDuCrayon(codes, r.num)} /></div>
                {r.label && <div className="carte-code-utilisation">{r.label}</div>}
              </div>
            ))}
          </div>
        </div>
      ))}
    </div>
  );
}
