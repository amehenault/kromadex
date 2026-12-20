'use client';
import { useState, useEffect, useMemo } from 'react';
import Link from 'next/link';
import { ArrowLeft, BookOpen, Search, Plus, Check, Heart, Images } from 'lucide-react';
import { VALEURS_TYPES, motPages } from '@/lib/typesColoriage';
import OngletsCollections from '@/components/OngletsCollections';
import AvisPagesCozy from '@/components/AvisPagesCozy';
import AvisTome, { Cristaux } from '@/components/AvisTome';
import AjoutLivre from '@/components/AjoutLivre';
import CouvertureTome, { AjoutCouverture } from '@/components/CouvertureTome';
import { normaliserIsbn } from '@/lib/isbn';

const TYPES = [
  { valeur: 'mystere', label: 'Tomes (coloriages mystères)' },
  { valeur: 'cozy', label: 'Livres (Cozy colo)' },
];

export default function CatalogueTomesPage() {
  const [tomes, setTomes] = useState([]);
  const [possedes, setPossedes] = useState(new Set());
  const [type, setType] = useState('mystere');
  const [collection, setCollection] = useState('');
  const [mesTomes, setMesTomes] = useState(false);
  const [recherche, setRecherche] = useState('');
  const [chargement, setChargement] = useState(true);
  const [enCours, setEnCours] = useState(null);
  const [progression, setProgression] = useState({});
  const [visibles, setVisibles] = useState(VALEURS_TYPES);
  const [avis, setAvis] = useState(null);
  const [ajout, setAjout] = useState(false);

  useEffect(() => {
    async function charger() {
      try {
        const [res, pref] = await Promise.all([fetch('/api/tomes/catalog'), fetch('/api/user/preferences')]);
        if (pref.ok) {
          const p = await pref.json();
          const v = p.typesVisibles || VALEURS_TYPES;
          setVisibles(v);
          const premier = TYPES.find((t) => v.includes(t.valeur));
          if (premier) setType(premier.valeur);
        }
        if (res.ok) {
          const data = await res.json();
          setTomes(data.tomes || []);
          setPossedes(new Set((data.possedes || []).map(Number)));
          setProgression(data.progression || {});
        }
      } catch (err) {
        console.error('Erreur chargement tomes :', err);
      } finally {
        setChargement(false);
      }
    }
    charger();
  }, []);

  const [ajoutCozy, setAjoutCozy] = useState('');
  const [souhaits, setSouhaits] = useState(new Set());
  useEffect(() => {
    fetch('/api/souhaits').then((r) => (r.ok ? r.json() : null))
      .then((d) => d && setSouhaits(new Set((d.tomes || []).map((t) => Number(t.id))))).catch(() => {});
  }, []);

  async function basculerSouhait(id) {
    const voulu = souhaits.has(id);
    setSouhaits((prev) => { const m = new Set(prev); if (voulu) m.delete(id); else m.add(id); return m; });
    await fetch('/api/souhaits', {
      method: 'POST', headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ tomeId: id, action: voulu ? 'REMOVE' : 'ADD' }),
    }).catch(() => {});
  }

  async function basculer(tome) {
    const id = Number(tome.id);
    const possede = possedes.has(id);
    const maj = new Set(possedes);
    if (possede) maj.delete(id); else maj.add(id);
    if (!possede && tome.type === 'cozy') setAjoutCozy(tome.nom);
    if (!possede) setSouhaits((prev) => { const m = new Set(prev); m.delete(id); return m; });
    setPossedes(maj);
    setEnCours(id);
    try {
      const res = await fetch('/api/tomes/catalog', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ tomeId: id, action: possede ? 'REMOVE' : 'ADD' }),
      });
      if (!res.ok) setPossedes(possedes);
    } catch {
      setPossedes(possedes);
    } finally {
      setEnCours(null);
    }
  }

  const collections = useMemo(
    () => [...new Set(tomes.filter((t) => t.type === type).map((t) => t.collection).filter(Boolean))].sort(),
    [tomes, type]
  );

  const q = recherche.trim().toLowerCase();
  const [parMotCle, setParMotCle] = useState(new Set());
  useEffect(() => {
    if (q.length < 2) { setParMotCle(new Set()); return; }
    const minuterie = setTimeout(async () => {
      const r = await fetch(`/api/mots-cles?q=${encodeURIComponent(q)}`).catch(() => null);
      if (r?.ok) setParMotCle(new Set(((await r.json()).resultats || []).map((t) => Number(t.id))));
    }, 250);
    return () => clearTimeout(minuterie);
  }, [q]);
  const chiffres = /^[\d\s-]+x?$/i.test(q) ? normaliserIsbn(q) : '';
  const tomesAffiches = tomes.filter((t) => {
    if (t.type !== type) return false;
    if (collection && t.collection !== collection) return false;
    if (mesTomes && !possedes.has(Number(t.id))) return false;
    return !q || t.nom.toLowerCase().includes(q) || (t.autre_nom || '').toLowerCase().includes(q) || parMotCle.has(Number(t.id))
      || (chiffres.length >= 4 && String(t.ean || '').includes(chiffres));
  });

  const puce = (actif) => ({
    flex: '0 0 auto',
    minHeight: '44px',
    padding: '7px 14px',
    borderRadius: '999px',
    fontSize: '0.85rem',
    border: actif ? '2px solid var(--btn)' : '1px solid var(--bordure-carte)',
    background: actif ? 'var(--btn)' : 'var(--carte)',
    color: actif ? 'var(--blanc)' : 'var(--texte-principal)',
    fontWeight: actif ? 'bold' : 'normal',
    cursor: 'pointer',
    whiteSpace: 'nowrap',
  });

  if (chargement) {
    return (
      <div className="contenu" style={{ maxWidth: 'var(--largeur-max)', margin: '0 auto', padding: 'var(--espace-3)' }}>
        <p>Chargement de KROMADEX...</p>
      </div>
    );
  }

  return (
    <div className="contenu" style={{ maxWidth: 'var(--largeur-max)', margin: '0 auto', padding: 'var(--espace-3)' }}>

      <OngletsCollections actif="ajouter" visibles={visibles} />

      <div style={{
        position: 'sticky', top: 0, zIndex: 5, background: 'var(--fond-page)',
        paddingBottom: 'var(--espace-2)', marginBottom: 'var(--espace-2)',
        display: 'flex', flexDirection: 'column', gap: '8px'
      }}>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(0, 1fr))', gap: '6px' }}>
          {TYPES.filter((t) => visibles.includes(t.valeur)).map((t) => (
            <button
              key={t.valeur}
              type="button"
              className={`btn${type === t.valeur ? ' contour-actif' : ''}`}
              onClick={() => { setType(t.valeur); setCollection(''); }}
              style={{ fontSize: '0.9rem', padding: '10px 8px', justifyContent: 'center' }}
            >
              {t.label}
            </button>
          ))}
        </div>

        <div style={{ position: 'relative', display: 'flex', alignItems: 'center' }}>
          <Search size={16} style={{ position: 'absolute', left: '10px', color: 'var(--texte-secondaire)' }} />
          <input
            type="search"
            placeholder="Rechercher par titre, mot-clef ou ISBN"
            value={recherche}
            onChange={(e) => setRecherche(e.target.value)}
            style={{ width: '100%', paddingLeft: '32px' }}
          />
        </div>

        <div style={{ display: 'flex', gap: '6px', overflowX: 'auto', paddingBottom: '2px', WebkitOverflowScrolling: 'touch' }}>
          <button type="button" style={puce(mesTomes)} onClick={() => setMesTomes(!mesTomes)}>
            Mes tomes ({tomes.filter((t) => t.type === type && possedes.has(Number(t.id))).length})
          </button>
          <button type="button" style={puce(!collection)} onClick={() => setCollection('')}>Tous</button>
          {collections.map((c) => (
            <button key={c} type="button" style={puce(collection === c)} onClick={() => setCollection(c)}>{c}</button>
          ))}
        </div>
        {ajoutCozy && <AvisPagesCozy tome={ajoutCozy} onFermer={() => setAjoutCozy('')} />}
      </div>

      {type === 'cozy' && !ajoutCozy && <AvisPagesCozy />}

      {tomesAffiches.length === 0 && (
        <p style={{ color: 'var(--texte-secondaire)' }}>
          {mesTomes ? 'Aucun tome dans ta bibliothèque ici. Touche Je l\'ai sous une couverture pour l\'ajouter.' : 'Aucun tome trouvé.'}
        </p>
      )}

      {!mesTomes && (
        <button type="button" className="btn alt" onClick={() => setAjout(true)}
          style={{ width: '100%', minHeight: '44px', marginBottom: 'var(--espace-2)', display: 'inline-flex', alignItems: 'center', justifyContent: 'center', gap: '6px' }}>
          <Plus size={16} aria-hidden="true" /> Ajouter un livre manquant
        </button>
      )}

      <div style={{
        display: 'grid',
        gridTemplateColumns: 'repeat(auto-fill, minmax(120px, 1fr))',
        gap: '10px'
      }}>
        {tomesAffiches.map((t) => {
          const possede = possedes.has(Number(t.id));
          return (
            <div key={t.id} style={{ display: 'flex', flexDirection: 'column', gap: '4px', minWidth: 0 }}>
              <div style={{ position: 'relative' }}>
                <CouvertureTome src={t.couverture} titre={t.nom}
                  style={{ outline: possede ? '3px solid var(--btn)' : 'none', outlineOffset: '-3px' }} />
                {possede && (
                  <span style={{
                    position: 'absolute', top: '6px', right: '6px', width: '22px', height: '22px', borderRadius: '50%',
                    background: 'var(--btn)', color: 'var(--blanc)', display: 'flex', alignItems: 'center', justifyContent: 'center'
                  }}>
                    <Check size={14} />
                  </span>
                )}
              </div>
              <b style={{ fontSize: '0.8rem', lineHeight: 1.25, color: 'var(--texte-principal)' }}>{t.nom}</b>
              {!t.couverture && <AjoutCouverture tomeId={t.id}
                onAjoutee={(c) => setTomes((l) => l.map((x) => (Number(x.id) === Number(t.id) ? { ...x, couverture: c } : x)))} />}
              <button type="button" onClick={() => setAvis(t)} aria-label={`Avis sur ${t.nom}`}
                style={{ all: 'unset', cursor: 'pointer', minHeight: '44px', display: 'flex', alignItems: 'center', gap: '4px', flexWrap: 'wrap' }}>
                <Cristaux note={t.moyenne} taille={12} />
                <small style={{ color: 'var(--texte-secondaire)', fontSize: '0.72rem' }}>{t.nb_avis ? `${t.moyenne} (${t.nb_avis})` : 'Donner mon avis'}</small>
              </button>
              <Link href={`/galerie?tome=${encodeURIComponent(t.nom)}`}
                style={{ minHeight: '44px', display: 'flex', alignItems: 'center', gap: '4px', fontSize: '0.72rem', fontWeight: 700, color: 'var(--texte-principal)' }}>
                <Images size={14} aria-hidden="true" /> Voir les coloriages
              </Link>
              {possede ? (
                <small style={{ color: 'var(--btn)', fontSize: '0.72rem', fontWeight: 'bold' }}>
                  {progression[t.id]?.coloriees || 0} / {t.nb_pages || '?'} {motPages(t.type, t.nb_pages || 2)}
                </small>
              ) : t.nb_pages ? <small style={{ color: 'var(--texte-secondaire)', fontSize: '0.72rem' }}>{t.nb_pages} {motPages(t.type, t.nb_pages)}</small> : null}
              <div style={{ marginTop: 'auto', display: 'flex', gap: '4px' }}>
                <button
                  type="button"
                  className={possede ? 'btn alt' : 'btn'}
                  disabled={enCours === Number(t.id)}
                  onClick={() => basculer(t)}
                  style={{ flex: 1, minWidth: 0, fontSize: '0.75rem', padding: '7px 6px', minHeight: '44px', display: 'inline-flex', alignItems: 'center', justifyContent: 'center', gap: '4px' }}
                >
                  {possede ? 'Retirer' : <><Plus size={13} /> Ajouter</>}
                </button>
                {!possede && (
                  <button type="button" onClick={() => basculerSouhait(Number(t.id))} className="btn alt"
                    aria-label={souhaits.has(Number(t.id)) ? `Retirer ${t.nom} de ma liste de souhaits` : `Je veux ${t.nom}`} aria-pressed={souhaits.has(Number(t.id))}
                    style={{ flex: '0 0 auto', minWidth: '44px', minHeight: '44px', padding: 0, display: 'inline-flex', alignItems: 'center', justifyContent: 'center', color: souhaits.has(Number(t.id)) ? 'var(--framboise)' : 'var(--texte-secondaire)' }}>
                    <Heart size={18} fill={souhaits.has(Number(t.id)) ? 'var(--framboise)' : 'none'} aria-hidden="true" />
                  </button>
                )}
              </div>
            </div>
          );
        })}
      </div>
      {ajout && <AjoutLivre type={type} isbnDepart={chiffres} titreDepart={chiffres ? '' : recherche.trim()} onFermer={() => setAjout(false)}
        onAjoute={(t) => { setTomes((l) => [...l, t]); setAjout(false); setRecherche(t.nom); }} />}
      {avis && <AvisTome tome={avis} onFermer={() => setAvis(null)}
        onMaj={(id, champs) => setTomes((l) => l.map((x) => (Number(x.id) === Number(id) ? { ...x, ...champs } : x)))} />}
    </div>
  );
}
