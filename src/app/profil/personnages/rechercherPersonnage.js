'use client';
import { useEffect, useState } from 'react';
import Link from 'next/link';
import { Search, Plus, Check } from 'lucide-react';
import Feuille from '@/components/Feuille';
import { PhotoPersonnage } from '@/components/Personnage';

// Tous les personnages de Kromadex, avec leur image et leur univers, pour en ajouter à mes personnages.
export default function RechercherPersonnage({ onFermer, onAjoute }) {
  const [tous, setTous] = useState(null);
  const [recherche, setRecherche] = useState('');
  const [enCours, setEnCours] = useState(null);
  const [erreur, setErreur] = useState('');

  useEffect(() => {
    fetch('/api/personnages?vue=tous').then((r) => (r.ok ? r.json() : {})).then((d) => setTous(d.personnages || [])).catch(() => setTous([]));
  }, []);

  async function ajouter(p) {
    setEnCours(p.id); setErreur('');
    const r = await fetch('/api/personnages', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ adopter: p.id }) });
    setEnCours(null);
    if (!r.ok) { setErreur('Ajout impossible, réessaie.'); return; }
    setTous((l) => l.map((x) => (x.id === p.id ? { ...x, mien: true } : x)));
    onAjoute?.();
  }

  const q = recherche.trim().toLowerCase();
  const visibles = (tous || []).filter((p) => !q || `${p.nom} ${p.univers || ''}`.toLowerCase().includes(q));

  return (
    <Feuille titre="Rechercher un personnage" onFermer={onFermer} haute>
      <div style={{ position: 'relative' }}>
        <Search size={16} aria-hidden="true" style={{ position: 'absolute', left: '12px', top: '50%', transform: 'translateY(-50%)', color: 'var(--texte-secondaire)' }} />
        <input autoFocus placeholder="Nom ou univers" aria-label="Chercher un personnage" value={recherche} onChange={(e) => setRecherche(e.target.value)} style={{ width: '100%', paddingLeft: '36px', margin: 0 }} />
      </div>
      {erreur && <small style={{ color: 'var(--danger)' }}>{erreur}</small>}
      <div style={{ overflowY: 'auto', minHeight: 0 }}>
        {tous === null && <p>Chargement…</p>}
        {tous && !visibles.length && <p style={{ color: 'var(--texte-secondaire)' }}>Aucun personnage ne correspond. Tu peux le créer avec « Nouveau personnage ».</p>}
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2, minmax(0, 1fr))', gap: '10px' }}>
          {visibles.map((p) => (
            <div key={p.id} className="carte" style={{ display: 'flex', flexDirection: 'column', gap: '6px', minWidth: 0 }}>
              <PhotoPersonnage p={p} />
              <b style={{ overflowWrap: 'anywhere', lineHeight: 1.2 }}>{p.nom}</b>
              {p.univers && <small style={{ color: 'var(--texte-secondaire)', overflowWrap: 'anywhere' }}>{p.univers}</small>}
              {p.mien ? (
                <Link href={`/profil/personnages/${p.id}`} className="btn alt"
                  style={{ minHeight: '44px', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '4px', fontSize: '0.85rem', marginTop: 'auto' }}>
                  <Check size={16} aria-hidden="true" /> Dans mes personnages
                </Link>
              ) : (
                <button type="button" className="btn" onClick={() => ajouter(p)} disabled={enCours === p.id}
                  style={{ minHeight: '44px', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '4px', fontSize: '0.85rem', marginTop: 'auto' }}>
                  <Plus size={16} aria-hidden="true" /> {enCours === p.id ? 'Ajout…' : 'Ajouter à mes personnages'}
                </button>
              )}
            </div>
          ))}
        </div>
      </div>
    </Feuille>
  );
}
