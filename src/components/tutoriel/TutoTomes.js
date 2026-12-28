'use client';
import { useEffect, useMemo, useState } from 'react';
import { Check, Plus, Search } from 'lucide-react';
import AideIntrouvable from './AideIntrouvable';

const SORTES = [['mystere', 'Coloriages mystères'], ['cozy', 'Cozy colo'], ['autre', 'Autres']];
const LIMITE = 40;
const sansAccent = (t) => String(t || '').normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase();

// Étape du tutoriel : la personne ajoute les tomes et les livres qu'elle possède.
export default function TutoTomes() {
  const [tomes, setTomes] = useState(null);
  const [miens, setMiens] = useState(new Set());
  const [sorte, setSorte] = useState('mystere');
  const [recherche, setRecherche] = useState('');

  useEffect(() => {
    fetch('/api/tomes/catalog').then((r) => (r.ok ? r.json() : {})).then((d) => {
      setTomes(d.tomes || []);
      setMiens(new Set((d.possedes || []).map(Number)));
    }).catch(() => setTomes([]));
  }, []);

  const sortesPresentes = SORTES.filter(([cle]) => (tomes || []).some((t) => (t.type || 'autre') === cle));
  const q = sansAccent(recherche.trim());
  const liste = useMemo(() => (tomes || [])
    .filter((t) => (q ? true : (t.type || 'autre') === sorte))
    .filter((t) => !q || sansAccent(`${t.nom} ${t.autre_nom || ''} ${t.collection || ''} ${t.editeur || ''}`).includes(q))
    .sort((a, b) => Number(miens.has(Number(b.id))) - Number(miens.has(Number(a.id))) || String(a.nom).localeCompare(String(b.nom), 'fr', { numeric: true })),
  [tomes, sorte, q, miens]);

  async function basculer(id) {
    const avait = miens.has(id);
    setMiens((s) => { const n = new Set(s); if (avait) n.delete(id); else n.add(id); return n; });
    const r = await fetch('/api/tomes/catalog', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ action: avait ? 'REMOVE' : 'ADD', tomeId: id }) }).catch(() => null);
    if (!r?.ok) setMiens((s) => { const n = new Set(s); if (avait) n.add(id); else n.delete(id); return n; });
  }

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
      <AideIntrouvable quoi="tomes ou tes livres" type="tome" />
      {tomes === null && <small style={{ color: 'var(--texte-secondaire)' }}>Chargement des tomes et des livres…</small>}
      {miens.size > 0 && <small style={{ fontWeight: 700 }}>{miens.size} tome{miens.size > 1 ? 's' : ''} ou livre{miens.size > 1 ? 's' : ''} dans ta bibliothèque</small>}
      <label style={{ display: 'flex', alignItems: 'center', gap: '6px', minHeight: '44px', padding: '0 10px', borderRadius: '8px', border: '1px solid var(--bordure-carte)', background: 'var(--carte)' }}>
        <Search size={16} aria-hidden="true" />
        <input value={recherche} onChange={(e) => setRecherche(e.target.value)} placeholder="Chercher un tome ou un livre" aria-label="Chercher un tome ou un livre"
          style={{ flex: 1, minWidth: 0, border: 0, background: 'transparent', minHeight: '40px' }} />
      </label>
      {!q && sortesPresentes.length > 1 && (
        <div style={{ display: 'grid', gridTemplateColumns: `repeat(${sortesPresentes.length}, minmax(0, 1fr))`, gap: '6px' }}>
          {sortesPresentes.map(([cle, nom]) => (
            <button key={cle} type="button" aria-pressed={sorte === cle} onClick={() => setSorte(cle)} className={`btn alt${sorte === cle ? ' contour-actif' : ''}`}
              style={{ minHeight: '44px', fontSize: '0.8rem', padding: '4px 6px', whiteSpace: 'normal' }}>{nom}</button>
          ))}
        </div>
      )}
      <div style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
        {liste.slice(0, LIMITE).map((t) => {
          const a = miens.has(Number(t.id));
          return (
            <button key={t.id} type="button" aria-pressed={a} onClick={() => basculer(Number(t.id))}
              style={{ minHeight: '44px', padding: '6px 10px', borderRadius: '8px', cursor: 'pointer', textAlign: 'left', display: 'flex', alignItems: 'center', gap: '8px',
                border: a ? '2px solid var(--btn)' : '1px solid var(--bordure-carte)', background: a ? 'var(--btn)' : 'var(--carte)', color: a ? 'var(--blanc)' : 'var(--texte-principal)' }}>
              {a ? <Check size={16} aria-hidden="true" style={{ flex: '0 0 auto' }} /> : <Plus size={16} aria-hidden="true" style={{ flex: '0 0 auto' }} />}
              <span style={{ minWidth: 0, overflowWrap: 'anywhere' }}>
                <b style={{ fontSize: '0.88rem' }}>{t.nom}</b>
                {t.collection && <small style={{ display: 'block', opacity: 0.8 }}>{t.collection}</small>}
              </span>
            </button>
          );
        })}
        {tomes && liste.length > LIMITE && <small style={{ color: 'var(--texte-secondaire)' }}>Et {liste.length - LIMITE} autres : utilise la recherche pour trouver les tiens.</small>}
        {tomes && !liste.length && <small style={{ color: 'var(--texte-secondaire)' }}>Aucun tome ou livre trouvé.</small>}
      </div>
      <AideIntrouvable quoi="tomes ou tes livres" type="tome" />
    </div>
  );
}
