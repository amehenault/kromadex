'use client';
import { useEffect, useState } from 'react';
import { X, Plus, Search, Check } from 'lucide-react';
import { ChessQueen as IconePersonnage } from 'lucide-react';
import Feuille from './Feuille';

// Fenêtre de choix : ses personnages, avec recherche et création. En mode « unique », un choix ferme la fenêtre.
export function ChoixPersonnages({ titre, choisis, onBasculer, onFermer, unique }) {
  const [mes, setMes] = useState(null);
  const [recherche, setRecherche] = useState('');
  const [busy, setBusy] = useState(false);
  const [erreur, setErreur] = useState('');

  useEffect(() => {
    fetch('/api/personnages?vue=mes').then((r) => (r.ok ? r.json() : {})).then((d) => setMes(d.personnages || [])).catch(() => setMes([]));
  }, []);

  const q = recherche.trim().toLowerCase();
  const visibles = (mes || []).filter((p) => !q || `${p.nom} ${p.univers || ''}`.toLowerCase().includes(q));
  const existeDeja = (mes || []).some((p) => p.nom.toLowerCase() === q);
  const choisir = (p) => { onBasculer({ id: p.id, nom: p.nom }); if (unique) onFermer(); };

  async function creer() {
    setBusy(true); setErreur('');
    const r = await fetch('/api/personnages', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ nom: recherche.trim() }) });
    const d = await r.json().catch(() => ({}));
    setBusy(false);
    if (!r.ok) { setErreur(d.error || 'Création impossible.'); return; }
    setMes((l) => [...(l || []), { id: d.id, nom: d.nom }]);
    setRecherche('');
    choisir({ id: d.id, nom: d.nom });
  }

  return (
    <Feuille titre={titre} onFermer={onFermer} haute>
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
        {visibles.map((p) => {
          const actif = choisis.has(p.id);
          return (
            <button key={p.id} type="button" onClick={() => choisir(p)} aria-pressed={actif} className={actif ? 'btn' : 'btn alt'}
              style={{ minHeight: '48px', display: 'flex', alignItems: 'center', gap: '10px', textAlign: 'left', padding: '6px 10px' }}>
              {p.a_image
                ? <img src={`/api/personnages/${p.id}/image?v=${new Date(p.maj_le).getTime()}`} alt="" style={{ width: 36, height: 36, borderRadius: '50%', objectFit: 'cover', objectPosition: 'center top', flex: '0 0 auto' }} />
                : <IconePersonnage size={22} aria-hidden="true" style={{ flex: '0 0 auto' }} />}
              <span style={{ flex: 1, minWidth: 0, overflowWrap: 'anywhere' }}>
                {p.nom}{p.univers ? <small style={{ display: 'block', fontWeight: 400 }}>{p.univers}</small> : null}
              </span>
              {actif && <Check size={18} aria-hidden="true" style={{ flex: '0 0 auto' }} />}
            </button>
          );
        })}
        {mes && !mes.length && !q && <small style={{ color: 'var(--texte-secondaire)' }}>Tu n’as encore aucun personnage. Écris son nom pour le créer.</small>}
      </div>
      {!unique && <button type="button" className="btn" onClick={onFermer} style={{ minHeight: '44px' }}>Terminé</button>}
    </Feuille>
  );
}

const pastilleNom = { display: 'inline-flex', alignItems: 'center', gap: '4px', borderRadius: '999px', background: 'var(--accent-doux)', paddingLeft: '10px', fontWeight: 700, fontSize: '0.85rem', minWidth: 0, maxWidth: '100%' };
const boutonRetirer = { border: 'none', background: 'transparent', cursor: 'pointer', minWidth: '40px', minHeight: '40px', color: 'inherit', display: 'inline-flex', alignItems: 'center', justifyContent: 'center', flex: '0 0 auto' };

// Personnage d'une sous-catégorie précise du coloriage (un seul par sous-catégorie).
export function PersonnageSection({ valeur, onChange }) {
  const [ouvert, setOuvert] = useState(false);
  return (
    <>
      {valeur ? (
        <span style={{ ...pastilleNom, alignSelf: 'flex-start' }}>
          <IconePersonnage size={16} aria-hidden="true" style={{ flex: '0 0 auto' }} />
          <button type="button" onClick={() => setOuvert(true)} aria-label={`Personnage de la sous-catégorie : ${valeur.nom}. Toucher pour changer`}
            style={{ border: 'none', background: 'transparent', padding: 0, font: 'inherit', color: 'inherit', cursor: 'pointer', overflowWrap: 'anywhere', textAlign: 'left' }}>
            {valeur.nom}
          </button>
          <button type="button" aria-label={`Délier ${valeur.nom} de cette sous-catégorie`} onClick={() => onChange(null)} style={boutonRetirer}>
            <X size={14} aria-hidden="true" />
          </button>
        </span>
      ) : (
        <button type="button" className="btn alt" onClick={() => setOuvert(true)}
          style={{ alignSelf: 'flex-start', minHeight: '40px', borderRadius: '999px', fontSize: '0.8rem', display: 'inline-flex', alignItems: 'center', gap: '4px', padding: '4px 12px' }}>
          <IconePersonnage size={16} aria-hidden="true" /> Lier cette sous-catégorie à un personnage
        </button>
      )}
      {ouvert && (
        <ChoixPersonnages titre="Personnage de cette sous-catégorie" unique choisis={new Set(valeur ? [valeur.id] : [])}
          onBasculer={(p) => onChange(p)} onFermer={() => setOuvert(false)} />
      )}
    </>
  );
}

// Personnages liés au coloriage entier.
export default function LierPersonnages({ valeur, onChange }) {
  const [ouvert, setOuvert] = useState(false);
  const choisis = new Set(valeur.map((p) => p.id));
  const basculer = (p) => onChange(choisis.has(p.id) ? valeur.filter((x) => x.id !== p.id) : [...valeur, p]);

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
      <span style={{ fontSize: '0.8rem' }}>Personnages</span>
      <small style={{ color: 'var(--texte-secondaire)' }}>Tu peux aussi lier un personnage à une sous-catégorie précise, dans les codes couleurs plus bas.</small>
      <div style={{ display: 'flex', flexWrap: 'wrap', gap: '6px' }}>
        {valeur.map((p) => (
          <span key={p.id} style={pastilleNom}>
            <span style={{ overflowWrap: 'anywhere' }}>{p.nom}</span>
            <button type="button" aria-label={`Retirer ${p.nom}`} onClick={() => onChange(valeur.filter((x) => x.id !== p.id))} style={boutonRetirer}>
              <X size={14} aria-hidden="true" />
            </button>
          </span>
        ))}
        <button type="button" className="btn alt" onClick={() => setOuvert(true)}
          style={{ minHeight: '40px', borderRadius: '999px', fontSize: '0.85rem', display: 'inline-flex', alignItems: 'center', gap: '4px', padding: '4px 12px' }}>
          <Plus size={16} aria-hidden="true" /> Lier un personnage
        </button>
      </div>
      {ouvert && <ChoixPersonnages titre="Lier des personnages" choisis={choisis} onBasculer={basculer} onFermer={() => setOuvert(false)} />}
    </div>
  );
}
