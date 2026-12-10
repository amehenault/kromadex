'use client';
import { useState } from 'react';
import { X, Plus, Search, Check } from 'lucide-react';
import IconePrincesse from '@/components/IconePrincesse';
import Feuille from './Feuille';

// Personnages liés à un coloriage : on les choisit parmi ses personnages ou on en crée un nouveau.
export default function LierPersonnages({ valeur, onChange }) {
  const [ouvert, setOuvert] = useState(false);
  const [mes, setMes] = useState(null);
  const [recherche, setRecherche] = useState('');
  const [busy, setBusy] = useState(false);
  const [erreur, setErreur] = useState('');

  function ouvrir() {
    setOuvert(true); setRecherche(''); setErreur('');
    fetch('/api/personnages?vue=mes').then((r) => (r.ok ? r.json() : {})).then((d) => setMes(d.personnages || [])).catch(() => setMes([]));
  }

  const choisis = new Set(valeur.map((p) => p.id));
  const basculer = (p) => onChange(choisis.has(p.id) ? valeur.filter((x) => x.id !== p.id) : [...valeur, { id: p.id, nom: p.nom }]);
  const q = recherche.trim().toLowerCase();
  const visibles = (mes || []).filter((p) => !q || `${p.nom} ${p.univers || ''}`.toLowerCase().includes(q));
  const existeDeja = (mes || []).some((p) => p.nom.toLowerCase() === q);

  async function creer() {
    setBusy(true); setErreur('');
    const r = await fetch('/api/personnages', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ nom: recherche.trim() }) });
    const d = await r.json().catch(() => ({}));
    setBusy(false);
    if (!r.ok) { setErreur(d.error || 'Création impossible.'); return; }
    const p = { id: d.id, nom: d.nom };
    setMes((l) => [...(l || []), p]);
    onChange([...valeur, p]);
    setRecherche('');
  }

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
      <span style={{ fontSize: '0.8rem' }}>Personnages</span>
      <div style={{ display: 'flex', flexWrap: 'wrap', gap: '6px' }}>
        {valeur.map((p) => (
          <span key={p.id} style={{ display: 'inline-flex', alignItems: 'center', gap: '2px', borderRadius: '999px', background: 'var(--accent-doux)', paddingLeft: '12px', fontWeight: 700, fontSize: '0.85rem', minWidth: 0, maxWidth: '100%' }}>
            <span style={{ overflowWrap: 'anywhere' }}>{p.nom}</span>
            <button type="button" aria-label={`Retirer ${p.nom}`} onClick={() => onChange(valeur.filter((x) => x.id !== p.id))}
              style={{ border: 'none', background: 'transparent', cursor: 'pointer', minWidth: '40px', minHeight: '40px', color: 'inherit', display: 'inline-flex', alignItems: 'center', justifyContent: 'center' }}>
              <X size={14} aria-hidden="true" />
            </button>
          </span>
        ))}
        <button type="button" className="btn alt" onClick={ouvrir}
          style={{ minHeight: '40px', borderRadius: '999px', fontSize: '0.85rem', display: 'inline-flex', alignItems: 'center', gap: '4px', padding: '4px 12px' }}>
          <Plus size={16} aria-hidden="true" /> Lier un personnage
        </button>
      </div>

      {ouvert && (
        <Feuille titre="Lier des personnages" onFermer={() => setOuvert(false)} haute>
          <label style={{ display: 'flex', alignItems: 'center', gap: '6px', margin: 0 }}>
            <Search size={16} aria-hidden="true" style={{ flex: '0 0 auto', color: 'var(--texte-secondaire)' }} />
            <input value={recherche} onChange={(e) => setRecherche(e.target.value)} placeholder="Nom du personnage" aria-label="Chercher ou créer un personnage" style={{ margin: 0, flex: 1, minWidth: 0 }} />
          </label>
          {q && !existeDeja && (
            <button type="button" className="btn" onClick={creer} disabled={busy}
              style={{ minHeight: '44px', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '6px', overflowWrap: 'anywhere' }}>
              <Plus size={16} aria-hidden="true" /> {busy ? 'Création…' : `Créer « ${recherche.trim()} »`}
            </button>
          )}
          {erreur && <small style={{ color: 'var(--danger)' }}>{erreur}</small>}
          {mes === null && <p>Chargement…</p>}
          <div style={{ display: 'flex', flexDirection: 'column', gap: '6px', overflowY: 'auto', minHeight: 0 }}>
            {visibles.map((p) => (
              <button key={p.id} type="button" onClick={() => basculer(p)} aria-pressed={choisis.has(p.id)}
                className={choisis.has(p.id) ? 'btn' : 'btn alt'}
                style={{ minHeight: '48px', display: 'flex', alignItems: 'center', gap: '10px', textAlign: 'left', padding: '6px 10px' }}>
                {p.a_image
                  ? <img src={`/api/personnages/${p.id}/image?v=${new Date(p.maj_le).getTime()}`} alt="" style={{ width: 36, height: 36, borderRadius: '50%', objectFit: 'cover', flex: '0 0 auto' }} />
                  : <IconePrincesse size={22} aria-hidden="true" style={{ flex: '0 0 auto' }} />}
                <span style={{ flex: 1, minWidth: 0, overflowWrap: 'anywhere' }}>
                  {p.nom}{p.univers ? <small style={{ display: 'block', fontWeight: 400 }}>{p.univers}</small> : null}
                </span>
                {choisis.has(p.id) && <Check size={18} aria-hidden="true" style={{ flex: '0 0 auto' }} />}
              </button>
            ))}
            {mes && !mes.length && !q && <small style={{ color: 'var(--texte-secondaire)' }}>Tu n’as encore aucun personnage. Écris son nom pour le créer.</small>}
          </div>
          <button type="button" className="btn" onClick={() => setOuvert(false)} style={{ minHeight: '44px' }}>Terminé</button>
        </Feuille>
      )}
    </div>
  );
}
