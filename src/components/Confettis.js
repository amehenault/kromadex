'use client';
import { useMemo } from 'react';

const COULEURS = ['#ffa17a', '#4bbca1', '#ffd166', '#f7a8c4', '#8fd0f2', '#b3df82', '#c9b6ec'];

// Pluie de confettis décorative, une seule fois à l'apparition.
export default function Confettis({ nombre = 60 }) {
  const morceaux = useMemo(() => Array.from({ length: nombre }, (_, i) => ({
    left: `${Math.random() * 100}%`,
    background: COULEURS[i % COULEURS.length],
    '--dx': `${(Math.random() - 0.5) * 160}px`,
    '--tour': `${360 + Math.random() * 720}deg`,
    '--duree': `${1800 + Math.random() * 1400}ms`,
    '--delai': `${Math.random() * 400}ms`,
  })), [nombre]);
  return (
    <div className="confettis" aria-hidden="true">
      {morceaux.map((style, i) => <i key={i} style={style} />)}
    </div>
  );
}
