'use client';
// Sélecteur de couleur (comme celui de Planidae) : un carré de nuances (pâle → foncé), une barre de teintes et un champ hex.
// Ajuster un brun : on reste dans sa teinte et on glisse dans le carré.
import { useEffect, useRef, useState } from 'react';

const HEX = /^#?([0-9a-f]{6})$/i;
const normaliser = (v) => { const m = String(v || '').trim().match(HEX); return m ? `#${m[1].toUpperCase()}` : null; };

function hexVersHsv(hex) {
  const [r, g, b] = [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16) / 255);
  const max = Math.max(r, g, b);
  const d = max - Math.min(r, g, b);
  let h = 0;
  if (d) h = max === r ? ((g - b) / d) % 6 : max === g ? (b - r) / d + 2 : (r - g) / d + 4;
  return { h: (h * 60 + 360) % 360, s: max ? d / max : 0, v: max };
}
function hsvVersHex({ h, s, v }) {
  const f = (n) => { const k = (n + h / 60) % 6; return v - v * s * Math.max(0, Math.min(k, 4 - k, 1)); };
  return `#${[f(5), f(3), f(1)].map((x) => Math.round(x * 255).toString(16).padStart(2, '0')).join('').toUpperCase()}`;
}

export default function SelecteurCouleur({ valeur, onChange }) {
  const [hsv, setHsv] = useState(() => hexVersHsv(normaliser(valeur) || '#808080'));
  const [texte, setTexte] = useState(normaliser(valeur) || '');
  const carre = useRef(null);
  const dernier = useRef(normaliser(valeur));

  // Couleur changée ailleurs (pipette, retour) : on suit, sans perdre la teinte d'un gris.
  useEffect(() => {
    const h = normaliser(valeur);
    if (!h || h === dernier.current) return;
    dernier.current = h;
    setHsv(hexVersHsv(h));
    setTexte(h);
  }, [valeur]);

  const choisir = (n) => {
    setHsv(n);
    const hex = hsvVersHex(n);
    dernier.current = hex;
    setTexte(hex);
    onChange(hex);
  };

  const viser = (e) => {
    const r = carre.current.getBoundingClientRect();
    choisir({
      h: hsv.h,
      s: Math.min(1, Math.max(0, (e.clientX - r.left) / r.width)),
      v: 1 - Math.min(1, Math.max(0, (e.clientY - r.top) / r.height)),
    });
  };

  const hex = hsvVersHex(hsv);
  return (
    <div className="selecteur-couleur">
      <div ref={carre} className="sc-carre" style={{ backgroundColor: `hsl(${hsv.h}, 100%, 50%)` }}
        onPointerDown={(e) => { e.currentTarget.setPointerCapture(e.pointerId); viser(e); }}
        onPointerMove={(e) => { if (e.currentTarget.hasPointerCapture(e.pointerId)) viser(e); }}>
        <div className="sc-blanc" />
        <div className="sc-noir" />
        <span className="sc-point" style={{ left: `${hsv.s * 100}%`, top: `${(1 - hsv.v) * 100}%`, backgroundColor: hex }} />
      </div>
      <input type="range" className="sc-teinte" min="0" max="360" step="1" aria-label="Teinte" value={Math.round(hsv.h)}
        onChange={(e) => choisir({ h: Number(e.target.value), s: hsv.s || 1, v: hsv.v || 1 })} />
      <div className="sc-ligne">
        <span className="sc-apercu" style={{ backgroundColor: hex }} />
        <input aria-label="Code hexadécimal" value={texte} maxLength={7} placeholder="#RRGGBB" spellCheck={false}
          onChange={(e) => {
            const v = e.target.value.trim().toUpperCase();
            setTexte(v);
            const h = normaliser(v);
            if (h) { dernier.current = h; setHsv(hexVersHsv(h)); onChange(h); }
          }} />
      </div>
    </div>
  );
}
