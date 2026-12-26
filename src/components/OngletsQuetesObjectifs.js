'use client';
import { useState } from 'react';
import { Target } from 'lucide-react';
import Dices from '@/components/DesLances';
import QuetesDuDestin from './QuetesDuDestin';
import ObjectifsPerso from './ObjectifsPerso';

// Deux onglets côte à côte : Mes quêtes du Destin et Mes objectifs.
// Ouvert au départ : Mes quêtes du Destin s'il y en a en cours, sinon Mes objectifs s'il y en a ; retoucher un onglet le referme.
export default function OngletsQuetesObjectifs({ destin, objectifs, bibliotheque }) {
  const enCours = objectifs.filter((o) => !o.termine_le).length;
  const [onglet, setOnglet] = useState(destin.length ? 'destin' : enCours ? 'objectifs' : null);
  const ONGLETS = [['destin', 'Mes quêtes du Destin', Dices, destin.length], ['objectifs', 'Mes objectifs', Target, enCours]];
  return (
    // Quêtes du Destin et objectifs font partie des activités : tout est dans les tons d'Activités (violet).
    <div className="zone-activites" style={{ marginBottom: 'var(--espace-3)' }}>
      <div role="tablist" aria-label="Quêtes et objectifs" style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '6px', marginBottom: '8px' }}>
        {ONGLETS.map(([cle, label, Icone, n]) => (
          <button key={cle} type="button" role="tab" aria-selected={onglet === cle} onClick={() => setOnglet(onglet === cle ? null : cle)} className={`btn metal teinte-activites${onglet === cle ? ' contour-actif' : ''}`}
            style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', gap: '2px', minHeight: '58px', padding: '6px 4px', fontWeight: 700, fontSize: '0.85rem', lineHeight: 1.2, minWidth: 0, overflowWrap: 'normal', wordBreak: 'normal' }}>
            <Icone size={18} aria-hidden="true" /> {label}{n ? ` (${n})` : ''}
          </button>
        ))}
      </div>
      {onglet && (
        <div role="tabpanel">
          {onglet === 'destin'
            ? <QuetesDuDestin quetes={destin} titre="Mes quêtes du Destin" sansTitre />
            : <ObjectifsPerso objectifs={objectifs} bibliotheque={bibliotheque} sansTitre />}
        </div>
      )}
    </div>
  );
}
