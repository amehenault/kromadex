'use client';
import { useState } from 'react';
import { Backpack, Info } from 'lucide-react';
import Feuille from './Feuille';
import { IconeRecompense } from './Recompense';
import { regrouperRecompenses, RECOMPENSES } from '@/lib/recompenses';

export default function Inventaire({ objets, compact = false }) {
  const [ouvert, setOuvert] = useState(null);
  const [tout, setTout] = useState(false);
  const groupes = regrouperRecompenses(objets || []);
  const nom = (g) => `${RECOMPENSES[g.genre]?.nom || ''}${g.detail ? ` ${g.detail}` : ''}`;

  if (compact) {
    const plus = [...groupes].sort((a, b) => b.nombre - a.nombre)[0];
    return (
      <section className="carte" style={{ margin: 0, display: 'flex', flexDirection: 'column', gap: '8px', minWidth: 0 }}>
        <h3 style={{ margin: 0, display: 'flex', alignItems: 'center', gap: '6px', fontSize: '1rem' }}>
          <Backpack size={18} aria-hidden="true" style={{ color: 'var(--btn)' }} /> Inventaire
        </h3>
        {!plus && <small style={{ color: 'var(--texte-secondaire)' }}>Ton inventaire est vide pour l’instant.</small>}
        {plus && (
          <button type="button" onClick={() => setOuvert(plus)} aria-label={`${plus.nombre > 1 ? `${plus.nombre}x ` : ''}${nom(plus)}`}
            style={{ all: 'unset', cursor: 'pointer', position: 'relative', display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '4px', textAlign: 'center', minWidth: 0 }}>
            <span style={{ position: 'relative', display: 'inline-flex', marginBottom: plus.nombre > 1 ? '12px' : 0 }}>
              <span className="case-inventaire"><IconeRecompense r={plus} taille={60} carre /></span>
              {plus.nombre > 1 && <b className="losange-quantite" aria-hidden="true"><span>{plus.nombre}</span></b>}
            </span>
            <small style={{ fontWeight: 600, overflowWrap: 'anywhere', fontSize: '0.75rem' }}>{nom(plus)}</small>
          </button>
        )}
        {groupes.length > 1 && (
          <button type="button" onClick={() => setTout(true)}
            style={{ all: 'unset', cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center', minHeight: '44px', fontWeight: 700, fontSize: '0.8rem', marginTop: 'auto' }}>
            Tout voir ({groupes.length})
          </button>
        )}
        {tout && (
          <Feuille titre="Inventaire" onFermer={() => setTout(false)}>
            {groupes.map((g) => (
              <button key={`${g.genre}|${g.detail}`} type="button" onClick={() => { setTout(false); setOuvert(g); }}
                style={{ all: 'unset', cursor: 'pointer', display: 'flex', alignItems: 'center', gap: '10px', minHeight: '64px', minWidth: 0 }}>
                <IconeRecompense r={g} taille={56} carre />
                <span style={{ minWidth: 0, overflowWrap: 'anywhere', fontWeight: 600, fontSize: '0.9rem' }}>{g.nombre > 1 && <b style={{ color: 'var(--btn)' }}>{g.nombre}x </b>}{nom(g)}</span>
              </button>
            ))}
          </Feuille>
        )}
        {ouvert && <FicheObjet objet={ouvert} nom={nom} onFermer={() => setOuvert(null)} />}
      </section>
    );
  }

  return (
    <section className="carte" style={{ marginBottom: 'var(--espace-3)', display: 'flex', flexDirection: 'column', gap: '10px' }}>
      <h3 style={{ margin: 0, display: 'flex', alignItems: 'center', gap: '8px' }}>
        <Backpack size={20} aria-hidden="true" style={{ color: 'var(--btn)' }} /> Inventaire
      </h3>
      {!groupes.length && <small style={{ color: 'var(--texte-secondaire)' }}>Ton inventaire est vide. Les objets gagnés, comme le Parchemin du Destin, apparaîtront ici.</small>}

      {groupes.length === 1 && groupes.map((g) => (
        <button key={`${g.genre}|${g.detail}`} type="button" onClick={() => setOuvert(g)}
          style={{ all: 'unset', boxSizing: 'border-box', cursor: 'pointer', display: 'flex', alignItems: 'center', gap: '10px', minHeight: '72px', minWidth: 0 }}>
          <IconeRecompense r={g} taille={64} carre />
          <span style={{ minWidth: 0, overflowWrap: 'anywhere', fontWeight: 600, fontSize: '0.9rem' }}>
            {g.nombre > 1 && <b style={{ color: 'var(--btn)' }}>{g.nombre}x </b>}{nom(g)}
          </span>
        </button>
      ))}

      {groupes.length > 1 && (
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, minmax(0, 1fr))', gap: '12px 8px' }}>
          {groupes.map((g) => (
            <button key={`${g.genre}|${g.detail}`} type="button" onClick={() => setOuvert(g)}
              aria-label={`${g.nombre > 1 ? `${g.nombre}x ` : ''}${nom(g)}`}
              style={{ all: 'unset', boxSizing: 'border-box', cursor: 'pointer', position: 'relative', display: 'flex', justifyContent: 'center', alignItems: 'center', minHeight: '80px', minWidth: 0 }}>
              <span style={{ position: 'relative', display: 'inline-flex' }}>
                <span className="case-inventaire"><IconeRecompense r={g} taille={64} carre /></span>
                {g.nombre > 1 && <b className="losange-quantite" aria-hidden="true"><span>{g.nombre}</span></b>}
              </span>
            </button>
          ))}
        </div>
      )}
      {ouvert && <FicheObjet objet={ouvert} nom={nom} onFermer={() => setOuvert(null)} />}
    </section>
  );
}

function FicheObjet({ objet, nom, onFermer }) {
  return (
    <Feuille titre={nom(objet)} onFermer={onFermer}>
      <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
        <IconeRecompense r={objet} taille={96} carre />
        <p style={{ margin: 0, minWidth: 0 }}>{RECOMPENSES[objet.genre]?.description || 'Objet à garder dans ton inventaire.'}</p>
      </div>
      <small style={{ color: 'var(--texte-secondaire)', fontWeight: 600 }}>
        Tu en possèdes {objet.nombre}.
      </small>
      <div role="note" style={{ display: 'flex', gap: '8px', alignItems: 'flex-start', padding: '10px 12px', borderRadius: 'var(--rayon-m)', background: 'var(--accent-doux)' }}>
        <Info size={18} aria-hidden="true" style={{ flex: '0 0 auto', color: 'var(--btn)', marginTop: '1px' }} />
        <small style={{ fontWeight: 600 }}>
          C’est toi qui décides à quel moment utiliser cet objet : il reste dans ton inventaire jusqu’à ce que tu choisisses de t’en servir.
        </small>
      </div>
    </Feuille>
  );
}
