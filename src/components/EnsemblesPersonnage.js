'use client';
import Link from 'next/link';
import { Paintbrush } from 'lucide-react';
import Pseudo from './Pseudo';
import { Pastille } from './Personnage';
import { Avatar } from '@/app/communaute/outils';

// Une combinaison d'une autre personne pour une catégorie : ses couleurs, puis « Réalisé par… » vers son profil.
export function Combinaison({ e, lignes, onAppliquer }) {
  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '6px', padding: '8px 10px', border: '1px solid var(--bordure-carte)', borderRadius: 'var(--rayon-m)', background: 'var(--fond-carte)', minWidth: 0 }}>
      <div className="grille-couleurs">
        {lignes.map((r, j) => (
          <div key={r.id || j} style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '4px', minWidth: 0, textAlign: 'center' }}>
            <Pastille hex={r.hex} taille={22} />
            <span style={{ minWidth: 0, maxWidth: '100%', overflowWrap: 'anywhere', lineHeight: 1.2 }}>
              {r.label && <span style={{ display: 'block', fontSize: '0.82rem' }}>{r.label}</span>}
              <small style={{ color: 'var(--texte-secondaire)' }}>{r.num || '?'}</small>
            </span>
          </div>
        ))}
      </div>
      {onAppliquer && (
        <button type="button" className="btn alt" onClick={onAppliquer}
          style={{ minHeight: '44px', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '6px' }}>
          <Paintbrush size={16} aria-hidden="true" /> Appliquer à un coloriage
        </button>
      )}
      <Link href={`/membre/${e.auteur_id}`} style={{ display: 'inline-flex', alignItems: 'center', gap: '6px', color: 'inherit', minWidth: 0, minHeight: '40px', borderTop: '1px solid var(--bordure-carte)', paddingTop: '6px' }}>
        <Avatar x={e} taille={24} />
        <small style={{ overflowWrap: 'anywhere' }}>Réalisé par <b><Pseudo x={e} /></b></small>
      </Link>
    </div>
  );
}
