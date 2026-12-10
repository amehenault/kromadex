'use client';
import { useEffect, useState } from 'react';
import { Search, SlidersHorizontal } from 'lucide-react';
import { Avatar, BoutonJaime, poster } from './outils';
import Pseudo from '@/components/Pseudo';
import FichePersonnage, { PhotoPersonnage, BandeCouleurs, nbCouleurs } from '@/components/Personnage';

export default function Personnages() {
  const [recherche, setRecherche] = useState('');
  const [filtres, setFiltres] = useState(false);
  const [mesCrayons, setMesCrayons] = useState(false);
  const [liste, setListe] = useState(null);
  const [sansCrayons, setSansCrayons] = useState(false);
  const [ouvert, setOuvert] = useState(null);

  useEffect(() => {
    const t = setTimeout(() => {
      setListe(null);
      fetch(`/api/personnages?vue=communaute&q=${encodeURIComponent(recherche.trim())}${mesCrayons ? '&mes_crayons=1' : ''}`)
        .then((r) => (r.ok ? r.json() : {})).then((d) => { setListe(d.personnages || []); setSansCrayons(Boolean(d.sansCrayons)); })
        .catch(() => setListe([]));
    }, 300);
    return () => clearTimeout(t);
  }, [recherche, mesCrayons]);

  const majLike = (id, r) => setListe((l) => (l || []).map((x) => (x.fiche_id === id ? { ...x, ...r } : x)));
  async function aimer(p) {
    const r = await poster('/api/personnages', { like: p.fiche_id });
    if (r) majLike(p.fiche_id, r);
  }

  return (
    <>
      <div style={{ display: 'flex', gap: '6px', marginBottom: '10px' }}>
        <div style={{ position: 'relative', flex: 1, minWidth: 0 }}>
          <Search size={16} aria-hidden="true" style={{ position: 'absolute', left: '12px', top: '50%', transform: 'translateY(-50%)', color: 'var(--texte-secondaire)' }} />
          <input placeholder="Chercher un personnage" aria-label="Chercher un personnage" value={recherche} onChange={(e) => setRecherche(e.target.value)}
            style={{ width: '100%', paddingLeft: '36px', margin: 0 }} />
        </div>
        <button type="button" className={filtres || mesCrayons ? 'btn' : 'btn alt'} aria-expanded={filtres} onClick={() => setFiltres((x) => !x)}
          style={{ minHeight: '44px', display: 'inline-flex', alignItems: 'center', gap: '6px', flex: '0 0 auto', padding: '4px 12px' }}>
          <SlidersHorizontal size={16} aria-hidden="true" /> Filtre{mesCrayons ? ' (1)' : ''}
        </button>
      </div>

      {filtres && (
        <div className="carte" style={{ marginBottom: '10px' }}>
          <label style={{ display: 'flex', alignItems: 'flex-start', gap: '10px', cursor: 'pointer', fontWeight: 700 }}>
            <input type="checkbox" checked={mesCrayons} onChange={(e) => setMesCrayons(e.target.checked)} style={{ width: '22px', height: '22px', margin: 0, flex: '0 0 auto' }} />
            <span style={{ minWidth: 0 }}>Utiliser mes crayons uniquement
              <small style={{ display: 'block', fontWeight: 400, color: 'var(--texte-secondaire)' }}>Montre les personnages faits avec tes crayons (jusqu’à 5 % de couleurs manquantes acceptées).</small>
            </span>
          </label>
        </div>
      )}

      {mesCrayons && sansCrayons && (
        <p style={{ color: 'var(--texte-secondaire)' }}>Ajoute tes coffrets dans tes Collections (onglet Crayons) pour utiliser ce filtre.</p>
      )}
      {liste === null && <p>Chargement…</p>}
      {liste && !liste.length && !(mesCrayons && sansCrayons) && (
        <p style={{ color: 'var(--texte-secondaire)', textAlign: 'center' }}>
          {recherche.trim() || mesCrayons ? 'Aucun personnage ne correspond.' : 'Aucun personnage partagé pour l’instant.'}
        </p>
      )}

      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2, minmax(0, 1fr))', gap: '10px' }}>
        {(liste || []).map((p) => (
          <div key={p.fiche_id} role="button" tabIndex={0} className="carte" onClick={() => setOuvert(p.fiche_id)} onKeyDown={(e) => e.key === 'Enter' && setOuvert(p.fiche_id)}
            style={{ cursor: 'pointer', display: 'flex', flexDirection: 'column', gap: '6px', minWidth: 0 }}>
            <PhotoPersonnage p={p} />
            <b style={{ overflowWrap: 'anywhere', lineHeight: 1.2 }}>{p.nom}</b>
            {p.univers && <small style={{ color: 'var(--texte-secondaire)', overflowWrap: 'anywhere' }}>{p.univers}</small>}
            <BandeCouleurs codes={p.codes} hauteur={10} />
            <small style={{ color: 'var(--texte-secondaire)' }}>
              {nbCouleurs(p.codes)} couleur{nbCouleurs(p.codes) > 1 ? 's' : ''}
              {typeof p.part === 'number' ? ` · ${Math.floor(p.part * 100)} % avec mes crayons` : ''}
            </small>
            <div style={{ display: 'flex', alignItems: 'center', gap: '4px', minWidth: 0 }}>
              <Avatar x={p} taille={20} />
              <small style={{ flex: 1, minWidth: 0, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}><Pseudo x={p} /></small>
              <BoutonJaime aime={p.aime} likes={p.likes} onClick={() => aimer(p)} petit />
            </div>
          </div>
        ))}
      </div>

      {ouvert && <FichePersonnage id={ouvert} onFermer={() => setOuvert(null)} onLike={majLike} />}
    </>
  );
}
