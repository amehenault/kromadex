'use client';
import { useEffect, useRef, useState } from 'react';
import { ChevronRight } from 'lucide-react';
import ChoixCrayon from './ChoixCrayon';
import { CorpsCarteCode, styleCorps } from './CarteCode';

// Zone de texte qui grandit avec son contenu (le texte passe à la ligne sans être caché).
export function useHauteurAuto(valeur) {
  const champ = useRef(null);
  useEffect(() => {
    const t = champ.current;
    if (!t) return;
    t.style.height = 'auto';
    t.style.height = `${t.scrollHeight + 2}px`;
  }, [valeur]);
  return champ;
}

// Utilisation d'une couleur, en bas d'une carte.
export function ChampUtilisation(props) {
  const champ = useHauteurAuto(props.value);
  return <textarea ref={champ} rows={1} className="champ-etiquette" placeholder="Utilisation" aria-label="Utilisation de la couleur" maxLength={100} {...props} />;
}

// Corps d'une carte qu'on peut remplir : hachuré avec « Choisir un crayon », sinon la couleur du crayon (toucher pour la changer),
// ou le code à écrire à la main.
export default function CorpsCodeModifiable({ r, fois = 0, onCode, rappel }) {
  const [packs, setPacks] = useState(false);
  const [manuel, setManuel] = useState(false);
  const rempli = Boolean(String(r.num || '').trim()) && !manuel;
  const champ = useHauteurAuto(`${r.num}|${manuel}`);
  return (
    <>
      {manuel ? (
        <div className="carte-code-corps carte-code-manuel">
          <textarea ref={champ} rows={1} autoFocus maxLength={120} placeholder="ex: PC-242" aria-label="Code de couleur"
            value={r.num || ''} onChange={(e) => onCode(e.target.value.replace(/\n/g, ' '), '')} onBlur={() => String(r.num || '').trim() && setManuel(false)} />
        </div>
      ) : rempli ? (
        <button type="button" className="carte-code-corps" style={styleCorps(r.hex)} aria-label={`Code de couleur : ${r.num}. Toucher pour le modifier`}
          onClick={() => { if (window.confirm('Voulez-vous modifier le code de couleur ?')) setPacks(true); }}>
          <CorpsCarteCode r={r} fois={fois} />
        </button>
      ) : (
        <button type="button" className="carte-code-corps carte-code-vide" onClick={() => setPacks(true)}>
          Choisir un crayon <ChevronRight size={16} aria-hidden="true" />
        </button>
      )}
      {packs && (
        <ChoixCrayon rappel={rappel} onFermer={() => setPacks(false)}
          onManuel={() => { setPacks(false); onCode(r.hex ? '' : (r.num || ''), ''); setManuel(true); }}
          onChoisir={(c) => { onCode(`${c.code} ${c.marque}`.trim(), c.hex || '', { nom: c.nom, gamme: c.gamme, code: c.code, marque: c.marque }); setPacks(false); }} />
      )}
    </>
  );
}
