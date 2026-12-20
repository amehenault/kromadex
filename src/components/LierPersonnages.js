'use client';
import { useEffect, useState } from 'react';
import { X, Plus, Search, Check } from 'lucide-react';
import { ChessQueen as IconePersonnage } from 'lucide-react';
import Feuille from './Feuille';

const imageDe = (p) => `/api/personnages/${p.id}/image?v=${new Date(p.maj_le).getTime()}`;

export async function chercherSemblables(nom) {
  const r = await fetch(`/api/personnages?vue=semblables&nom=${encodeURIComponent(nom)}`).catch(() => null);
  return r?.ok ? ((await r.json().catch(() => ({}))).personnages || []) : [];
}

// Avant de créer un personnage : ceux qui ont un nom semblable, pour éviter les doublons.
export function Semblables({ nom, liste, onChoisir, onCreer, busy }) {
  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
      <b>Est-ce que ton personnage est l’un d’eux ?</b>
      <small style={{ color: 'var(--texte-secondaire)' }}>Les personnages sont communs à tout le monde : choisis-le s’il existe déjà.</small>
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2, minmax(0, 1fr))', gap: '8px' }}>
        {liste.map((p) => (
          <button key={p.id} type="button" className="btn alt" onClick={() => onChoisir(p)} disabled={busy}
            style={{ display: 'flex', flexDirection: 'column', alignItems: 'stretch', gap: '6px', padding: '8px', textAlign: 'left', minWidth: 0 }}>
            <span style={{ aspectRatio: '3 / 4', borderRadius: 'var(--rayon-m)', overflow: 'hidden', background: 'var(--carte)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
              {p.a_image
                ? <img src={imageDe(p)} alt="" style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
                : <IconePersonnage size={32} aria-hidden="true" />}
            </span>
            <span style={{ overflowWrap: 'anywhere', lineHeight: 1.2 }}>{p.nom}
              {p.univers ? <small style={{ display: 'block', fontWeight: 400 }}>{p.univers}</small> : null}
            </span>
          </button>
        ))}
      </div>
      <button type="button" className="btn" onClick={onCreer} disabled={busy} style={{ minHeight: '44px', overflowWrap: 'anywhere' }}>
        {busy ? 'Création…' : `Non, créer « ${nom} »`}
      </button>
    </div>
  );
}

// Fenêtre de choix : les personnages de tout le monde (les miens d'abord), avec recherche et création. En mode « unique », un choix ferme la fenêtre.
export function ChoixPersonnages({ titre, choisis, onBasculer, onFermer, unique }) {
  const [mes, setMes] = useState(null);
  const [recherche, setRecherche] = useState('');
  const [busy, setBusy] = useState(false);
  const [erreur, setErreur] = useState('');
  const [semblables, setSemblables] = useState(null);
  const [nouveau, setNouveau] = useState(null);

  useEffect(() => {
    fetch('/api/personnages?vue=tous').then((r) => (r.ok ? r.json() : {})).then((d) => setMes(d.personnages || [])).catch(() => setMes([]));
  }, []);

  const q = recherche.trim().toLowerCase();
  const visibles = (mes || []).filter((p) => (q ? `${p.nom} ${p.univers || ''}`.toLowerCase().includes(q) : p.mien || choisis.has(p.id)))
    .sort((a, b) => Number(Boolean(b.mien)) - Number(Boolean(a.mien)));
  const existeDeja = (mes || []).some((p) => p.nom.toLowerCase() === q);
  const choisir = (p) => { onBasculer({ id: p.id, nom: p.nom }); if (unique) onFermer(); };

  const ouvrirNouveau = () => { setNouveau({ nom: recherche.trim(), univers: '' }); setErreur(''); setSemblables(null); };

  async function verifier(e) {
    e?.preventDefault();
    if (!nouveau?.nom.trim()) return;
    setBusy(true); setErreur('');
    const liste = await chercherSemblables(nouveau.nom.trim());
    setBusy(false);
    if (liste.length) setSemblables(liste); else creer();
  }

  async function creer() {
    setBusy(true); setErreur(''); setSemblables(null);
    const r = await fetch('/api/personnages', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ nom: nouveau.nom.trim(), univers: nouveau.univers.trim() }) });
    const d = await r.json().catch(() => ({}));
    setBusy(false);
    if (!r.ok) { setErreur(d.error || 'Création impossible.'); return; }
    setMes((l) => [...(l || []), { id: d.id, nom: d.nom, univers: nouveau.univers.trim(), mien: true }]);
    setRecherche(''); setNouveau(null);
    choisir({ id: d.id, nom: d.nom });
  }

  return (
    <Feuille titre={titre} onFermer={onFermer} haute>
      <label style={{ display: 'flex', alignItems: 'center', gap: '6px', margin: 0 }}>
        <Search size={16} aria-hidden="true" style={{ flex: '0 0 auto', color: 'var(--texte-secondaire)' }} />
        <input value={recherche} onChange={(e) => setRecherche(e.target.value)} placeholder="Nom du personnage" aria-label="Chercher ou créer un personnage" style={{ margin: 0, flex: 1, minWidth: 0 }} />
      </label>
      {semblables && (
        <Semblables nom={nouveau?.nom.trim() || ''} liste={semblables} busy={busy} onCreer={creer}
          onChoisir={(p) => { setSemblables(null); setNouveau(null); setRecherche(''); choisir(p); }} />
      )}
      {nouveau && !semblables && (
        <form onSubmit={verifier} style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
          <b>Nouveau personnage</b>
          <label style={{ margin: 0 }}>Nom du personnage *
            <input autoFocus required maxLength={80} placeholder="ex: Grincheux" value={nouveau.nom} onChange={(e) => setNouveau({ ...nouveau, nom: e.target.value })} style={{ width: '100%' }} />
          </label>
          <label style={{ margin: 0 }}>Univers ou série
            <input maxLength={80} placeholder="ex: Blanche-Neige et les sept nains" value={nouveau.univers} onChange={(e) => setNouveau({ ...nouveau, univers: e.target.value })} style={{ width: '100%' }} />
          </label>
          <div style={{ display: 'flex', gap: '8px' }}>
            <button type="button" className="btn alt" onClick={() => setNouveau(null)} style={{ flex: 1, minHeight: '44px' }}>Annuler</button>
            <button type="submit" className="btn" disabled={busy || !nouveau.nom.trim()} style={{ flex: 1, minHeight: '44px' }}>{busy ? 'Vérification…' : 'Créer'}</button>
          </div>
        </form>
      )}
      {q && !existeDeja && !semblables && !nouveau && (
        <button type="button" className="btn" onClick={ouvrirNouveau} disabled={busy}
          style={{ minHeight: '44px', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '6px', overflowWrap: 'anywhere' }}>
          <Plus size={16} aria-hidden="true" /> {`Créer « ${recherche.trim()} »`}
        </button>
      )}
      {erreur && <small style={{ color: 'var(--danger)' }}>{erreur}</small>}
      {mes === null && <p>Chargement…</p>}
      <div style={{ display: 'flex', flexDirection: 'column', gap: '6px', overflowY: 'auto', minHeight: 0, flex: 1 }}>
        {!semblables && !nouveau && visibles.map((p) => {
          const actif = choisis.has(p.id);
          return (
            <button key={p.id} type="button" onClick={() => choisir(p)} aria-pressed={actif} className={actif ? 'btn' : 'btn alt'}
              style={{ minHeight: '48px', display: 'flex', alignItems: 'center', gap: '10px', textAlign: 'left', padding: '6px 10px' }}>
              {p.a_image
                ? <img src={imageDe(p)} alt="" style={{ width: 36, height: 48, borderRadius: '6px', objectFit: 'cover', objectPosition: 'center', flex: '0 0 auto', background: 'var(--blanc)' }} />
                : <IconePersonnage size={22} aria-hidden="true" style={{ flex: '0 0 auto' }} />}
              <span style={{ flex: 1, minWidth: 0, overflowWrap: 'anywhere' }}>
                {p.nom}{p.univers ? <small style={{ display: 'block', fontWeight: 400 }}>{p.univers}</small> : null}
              </span>
              {actif && <Check size={18} aria-hidden="true" style={{ flex: '0 0 auto' }} />}
            </button>
          );
        })}
        {mes && !visibles.length && !q && !nouveau && <small style={{ color: 'var(--texte-secondaire)' }}>Écris le nom du personnage pour le trouver parmi ceux de la communauté, ou pour le créer.</small>}
      </div>
      {!nouveau && !semblables && (
        <button type="button" className="btn alt" onClick={ouvrirNouveau}
          style={{ minHeight: '44px', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '6px', fontWeight: 700 }}>
          <Plus size={16} aria-hidden="true" /> Ajouter un personnage
        </button>
      )}
      {!unique && <button type="button" className="btn" onClick={onFermer} style={{ minHeight: '44px' }}>Terminé</button>}
    </Feuille>
  );
}

const pastilleNom = { display: 'inline-flex', alignItems: 'center', gap: '4px', borderRadius: '999px', background: 'var(--accent-doux)', paddingLeft: '10px', fontWeight: 700, fontSize: '0.85rem', minWidth: 0, maxWidth: '100%' };
const boutonRetirer = { border: 'none', background: 'transparent', cursor: 'pointer', minWidth: '40px', minHeight: '40px', color: 'inherit', display: 'inline-flex', alignItems: 'center', justifyContent: 'center', flex: '0 0 auto' };

// Image ronde du personnage (l'icône s'il n'a pas d'image).
function RondPersonnage({ id }) {
  const [sansImage, setSansImage] = useState(false);
  useEffect(() => setSansImage(false), [id]);
  if (sansImage) return <IconePersonnage size={16} aria-hidden="true" style={{ flex: '0 0 auto', margin: '0 4px' }} />;
  return (
    <img src={`/api/personnages/${id}/image`} alt="" onError={() => setSansImage(true)}
      style={{ width: 27, height: 36, borderRadius: '5px', objectFit: 'cover', objectPosition: 'center', flex: '0 0 auto', background: 'var(--blanc)' }} />
  );
}

// Personnage d'une sous-catégorie précise du coloriage (un seul par sous-catégorie).
export function PersonnageSection({ valeur, onChange }) {
  const [ouvert, setOuvert] = useState(false);
  return (
    <>
      {valeur ? (
        <span style={{ ...pastilleNom, alignSelf: 'flex-start', paddingLeft: '4px' }}>
          <RondPersonnage id={valeur.id} />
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
