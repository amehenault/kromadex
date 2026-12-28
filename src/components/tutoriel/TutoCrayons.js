'use client';
import { useEffect, useMemo, useState } from 'react';
import { ArrowLeft, Check, Plus } from 'lucide-react';
import AideIntrouvable from './AideIntrouvable';

const texte = (t) => String(t || '').trim();
const numero = (b) => parseInt(String(b.range_name).match(/\d+/)?.[0] || '0', 10);

// Étape du tutoriel : la personne coche les coffrets de crayons qu'elle possède (marque, puis sorte, puis coffret).
export default function TutoCrayons() {
  const [marques, setMarques] = useState(null);
  const [miens, setMiens] = useState(new Set());
  const [marque, setMarque] = useState('');

  useEffect(() => {
    fetch('/api/markers').then((r) => (r.ok ? r.json() : {})).then((d) => {
      setMarques((d.allBrands || []).filter((b) => !b.created_by));
      setMiens(new Set((d.userSets || []).map(Number)));
    }).catch(() => setMarques([]));
  }, []);

  const parMarque = useMemo(() => {
    const m = new Map();
    for (const b of marques || []) {
      const nom = texte(b.brand_name) || 'Autre';
      if (!m.has(nom)) m.set(nom, new Map());
      const sorte = texte(b.sub_type) || 'Autre';
      if (!m.get(nom).has(sorte)) m.get(nom).set(sorte, []);
      m.get(nom).get(sorte).push(b);
    }
    return [...m.entries()].sort(([a], [b]) => a.localeCompare(b, 'fr', { sensitivity: 'base' }));
  }, [marques]);

  async function basculer(id) {
    const avait = miens.has(id);
    setMiens((s) => { const n = new Set(s); if (avait) n.delete(id); else n.add(id); return n; });
    const r = await fetch('/api/markers/sets', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ action: avait ? 'REMOVE' : 'ADD', brandId: id }) }).catch(() => null);
    if (!r?.ok) setMiens((s) => { const n = new Set(s); if (avait) n.add(id); else n.delete(id); return n; });
  }

  const compte = (sortes) => [...sortes.values()].flat().filter((b) => miens.has(Number(b.id))).length;
  const sortes = parMarque.find(([m]) => m === marque)?.[1];
  const bouton = (actif) => ({
    minHeight: '44px', padding: '6px 10px', fontSize: '0.88rem', borderRadius: '8px', cursor: 'pointer', minWidth: 0,
    border: actif ? '2px solid var(--btn)' : '1px solid var(--bordure-carte)', background: actif ? 'var(--btn)' : 'var(--carte)',
    color: actif ? 'var(--blanc)' : 'var(--texte-principal)', fontWeight: actif ? 700 : 500,
    display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '4px', textAlign: 'center', whiteSpace: 'normal',
  });

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
      <AideIntrouvable quoi="crayons" type="crayons" />
      {marques === null && <small style={{ color: 'var(--texte-secondaire)' }}>Chargement des crayons…</small>}
      {miens.size > 0 && <small style={{ fontWeight: 700 }}>{miens.size} coffret{miens.size > 1 ? 's' : ''} dans ta collection</small>}
      {!marque ? (
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2, minmax(0, 1fr))', gap: '6px' }}>
          {parMarque.map(([nom, s]) => (
            <button key={nom} type="button" onClick={() => setMarque(nom)} style={bouton(compte(s) > 0)}>
              {nom}{compte(s) > 0 ? ` (${compte(s)})` : ''}
            </button>
          ))}
        </div>
      ) : (
        <>
          <button type="button" className="btn alt" onClick={() => setMarque('')} style={{ minHeight: '44px', alignSelf: 'flex-start', display: 'inline-flex', alignItems: 'center', gap: '6px' }}>
            <ArrowLeft size={16} aria-hidden="true" /> Marques
          </button>
          <b>{marque}</b>
          {[...(sortes || new Map()).entries()].sort(([a], [b]) => a.localeCompare(b, 'fr')).map(([sorte, kits]) => (
            <div key={sorte} style={{ display: 'flex', flexDirection: 'column', gap: '4px' }}>
              <small style={{ fontWeight: 700, color: 'var(--texte-secondaire)' }}>{sorte}</small>
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2, minmax(0, 1fr))', gap: '6px' }}>
                {[...kits].sort((a, b) => numero(a) - numero(b)).map((b) => {
                  const a = miens.has(Number(b.id));
                  return (
                    <button key={b.id} type="button" aria-pressed={a} onClick={() => basculer(Number(b.id))} style={bouton(a)}>
                      {a ? <Check size={14} aria-hidden="true" /> : <Plus size={14} aria-hidden="true" />} {b.range_name}
                    </button>
                  );
                })}
              </div>
            </div>
          ))}
        </>
      )}
      <AideIntrouvable quoi="crayons" type="crayons" />
    </div>
  );
}
