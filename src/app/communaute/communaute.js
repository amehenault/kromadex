'use client';
import { useState } from 'react';
import { ArrowLeft, Newspaper, HelpCircle, Brush, Images, Palette, Trophy } from 'lucide-react';
import { ChessQueen as IconePersonnage } from 'lucide-react';
import FilActualites from './filActualites';
import Publications from './publications';
import Termines from './termines';
import CodesCouleurs from './codesCouleurs';
import Personnages from './personnages';
import Retour from '@/components/Retour';

const ONGLETS = [
  ['fil', 'Fil d’actualités', Newspaper],
  ['questions', 'Questions', HelpCircle],
  ['en_cours', 'Coloriages en cours', Brush],
  ['termines', 'Coloriages terminés', Images],
  ['codes', 'Codes couleurs', Palette],
  ['personnages', 'Personnages', IconePersonnage],
  ['participations', 'Participations aux activités', Trophy],
];

export default function Communaute({ monId, integre }) {
  const [onglet, setOnglet] = useState('fil');

  return (
    <div className="zone-communaute" style={{ maxWidth: 'var(--largeur-max)', margin: '0 auto', padding: integre ? 0 : 'var(--espace-3)' }}>
      {!integre && (
        <div style={{ display: 'flex', alignItems: 'center', gap: '10px', marginBottom: 'var(--espace-3)' }}>
          <Retour href="/" className="btn alt teinte-communaute" aria-label="Retour à l'accueil" style={{ display: 'inline-flex', alignItems: 'center' }}>
            <ArrowLeft size={16} />
          </Retour>
          <h2 style={{ margin: 0, fontSize: '1.2rem' }}>Communauté</h2>
        </div>
      )}

      <div role="tablist" aria-label="Communauté" className="grille-degrade" style={{ display: 'grid', gridTemplateColumns: 'repeat(3, minmax(0, 1fr))', gap: '6px', marginBottom: 'var(--espace-3)' }}>
        {ONGLETS.map(([cle, label, Icone], i) => (
          <button key={cle} type="button" role="tab" aria-selected={onglet === cle} onClick={() => setOnglet(cle)} className={`btn teinte-communaute${onglet === cle ? ' contour-actif' : ''}`}
            style={{
              display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', gap: '2px',
              minHeight: '54px', padding: '6px 4px', fontSize: '0.78rem', lineHeight: 1.2, minWidth: 0, overflowWrap: 'normal', wordBreak: 'normal',
              gridColumn: i === ONGLETS.length - 1 && ONGLETS.length % 3 === 1 ? '1 / -1' : undefined,
            }}>
            <Icone size={18} aria-hidden="true" /> {label}
          </button>
        ))}
      </div>

      {onglet === 'fil' && <FilActualites />}
      {onglet === 'participations' && <FilActualites key="participations" vue="participations" />}
      {onglet === 'questions' && <Publications genre="question" />}
      {onglet === 'en_cours' && <Publications genre="en_cours" />}
      {onglet === 'termines' && <Termines />}
      {onglet === 'codes' && <CodesCouleurs />}
      {onglet === 'personnages' && <Personnages />}
    </div>
  );
}
