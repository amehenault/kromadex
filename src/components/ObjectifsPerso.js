'use client';
import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { Target, Plus, Trash2, Check } from 'lucide-react';
import ChoixTome from '@/components/ChoixTome';
import TexteErreur from '@/components/TexteErreur';

const XP = 2;
const XP_GENRE = { libre: 2, annee: 150, tome: 100, mois: 25 };
const xpDe = (o) => XP_GENRE[o.genre] ?? XP;
const special = (o) => o.genre && o.genre !== 'libre';
const libelle = (o) => {
  if (o.genre === 'annee') return `Finir ${o.cible} coloriage${o.cible > 1 ? 's' : ''} en ${o.annee}`;
  if (o.genre === 'mois') return `Faire ${o.cible} coloriage${o.cible > 1 ? 's' : ''} par mois`;
  if (o.genre === 'tome') return `Finir ${o.tome} à ${o.cible} %`;
  return o.texte || `Colorier la page ${o.page_no} de ${o.tome}`;
};
const SORTES = [
  ['annee', 'Coloriages dans une année'],
  ['mois', 'Coloriages par mois'],
  ['tome', 'Finir un tome à un %'],
  ['libre', 'Autre objectif'],
];

// Barre de progression d'un objectif mesuré.
function Progression({ progres, accompli }) {
  if (!progres) return null;
  const { fait, cible, unite, detail } = progres;
  const ratio = cible ? Math.min(1, fait / cible) : 0;
  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '4px', marginTop: '4px' }}>
      {cible ? (
        <>
          <div role="progressbar" aria-valuemin={0} aria-valuemax={cible} aria-valuenow={Math.min(fait, cible)}
            style={{ height: '10px', borderRadius: '999px', background: 'var(--fond-secondaire, rgb(11 31 42 / 0.1))', overflow: 'hidden', boxShadow: 'inset 0 0 0 1px rgb(11 31 42 / 0.12)' }}>
            <div style={{ width: `${Math.round(ratio * 100)}%`, height: '100%', borderRadius: '999px', background: accompli || ratio >= 1 ? 'var(--succes, #2E9E6A)' : 'var(--btn)' }} />
          </div>
          <small style={{ fontWeight: 700 }}>
            {unite === '%' ? `${fait} % sur ${cible} %` : `${fait} / ${cible} ${unite}`}
          </small>
        </>
      ) : (
        <small style={{ fontWeight: 700 }}>{fait} {unite}</small>
      )}
      {detail && <small style={{ color: 'var(--texte-secondaire)' }}>{detail}</small>}
    </div>
  );
}

export default function ObjectifsPerso({ objectifs: initiaux, bibliotheque, sansTitre = false }) {
  const router = useRouter();
  const [objectifs, setObjectifs] = useState(initiaux);
  const [ouvert, setOuvert] = useState(false);
  const [texte, setTexte] = useState('');
  const [tome, setTome] = useState('');
  const [page, setPage] = useState('');
  const [genre, setGenre] = useState('annee');
  const [cible, setCible] = useState('');
  const anneeActuelle = new Date().getFullYear();
  const [annee, setAnnee] = useState(new Date().getMonth() === 11 ? anneeActuelle + 1 : anneeActuelle);
  const [erreur, setErreur] = useState('');
  const [occupe, setOccupe] = useState(false);

  async function appeler(method, corps) {
    setOccupe(true); setErreur('');
    const r = await fetch('/api/objectifs', { method, headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(corps) });
    const d = await r.json().catch(() => ({}));
    setOccupe(false);
    if (!r.ok) { setErreur(d.error || 'Erreur, réessaie.'); return null; }
    setObjectifs(d.objectifs || []);
    router.refresh();
    return d;
  }

  async function ajouter(e) {
    e.preventDefault();
    const d = await appeler('POST', genre === 'libre' ? { texte, tome, page_no: page } : { genre, cible, annee, tome });
    if (d) { setTexte(''); setTome(''); setPage(''); setCible(''); setOuvert(false); }
  }

  const enCours = objectifs.filter((o) => !o.termine_le);
  const accomplis = objectifs.filter((o) => o.termine_le);
  const peutAjouter = genre === 'libre' ? (texte.trim() || (tome && page)) : (Number(cible) > 0 && (genre !== 'tome' || tome));
  const lien = { display: 'inline-flex', alignItems: 'center', gap: '4px', minHeight: '44px', fontWeight: 700, fontSize: '0.85rem', border: 'none', background: 'transparent', cursor: 'pointer', padding: 0 };

  return (
    <section className="carte" style={{ marginBottom: sansTitre ? 0 : 'var(--espace-3)', display: 'flex', flexDirection: 'column', gap: '10px' }}>
      {!sansTitre && (
        <b style={{ display: 'flex', alignItems: 'center', gap: '8px', fontSize: '1.05rem' }}>
          <Target size={20} aria-hidden="true" style={{ color: 'var(--btn)' }} /> Mes objectifs
        </b>
      )}
      <small style={{ color: 'var(--texte-secondaire)' }}>
        Fixe tes propres objectifs (ex. 30 coloriages en {new Date().getFullYear() + (new Date().getMonth() === 11 ? 1 : 0)}, 3 par mois, un tome à 50 %). Une page rapporte {XP} XP. Les objectifs spéciaux rapportent plus : {XP_GENRE.annee} XP pour une année, {XP_GENRE.tome} XP pour un tome, {XP_GENRE.mois} XP chaque mois réussi.
      </small>

      {[...enCours.filter(special), ...(enCours.some(special) && enCours.some((o) => !special(o)) ? [{ separateur: true, id: 'sep' }] : []), ...enCours.filter((o) => !special(o))].map((o) => o.separateur ? (
        <hr key="sep" style={{ border: 0, borderTop: '2px solid var(--bordure-carte)', margin: '4px 0', width: '100%' }} />
      ) : (
        <div key={o.id} style={{ display: 'flex', gap: '10px', alignItems: 'flex-start' }}>
          <span style={{ flex: '0 0 auto', width: 20, height: 20, borderRadius: '50%', border: '2px solid var(--bordure-carte)' }} aria-hidden="true" />
          <div style={{ flex: 1, minWidth: 0 }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', gap: '8px' }}>
              <b style={{ fontSize: '0.92rem', overflowWrap: 'anywhere' }}>{libelle(o)}</b>
              <small style={{ flex: '0 0 auto', fontWeight: 700, color: 'var(--btn)' }}>+{xpDe(o)} XP{o.genre === 'mois' ? ' / mois' : ''}</small>
            </div>
            <Progression progres={o.progres} />
            {o.texte && o.tome && <small style={{ display: 'block', color: 'var(--texte-secondaire)', overflowWrap: 'anywhere' }}>{o.tome}, page {o.page_no}</small>}
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: '4px 16px' }}>
              {(!o.genre || o.genre === 'libre') && !o.tome && (
                <button type="button" disabled={occupe} onClick={() => appeler('PATCH', { id: o.id })} style={{ ...lien, color: 'inherit' }}>
                  <Check size={14} aria-hidden="true" /> C’est accompli
                </button>
              )}
              <button type="button" disabled={occupe} onClick={() => confirm(`Retirer l’objectif ${libelle(o)} ?`) && appeler('DELETE', { id: o.id })} style={{ ...lien, color: 'var(--texte-secondaire)' }}>
                <Trash2 size={14} aria-hidden="true" /> Retirer
              </button>
            </div>
          </div>
        </div>
      ))}

      {accomplis.map((o) => (
        <div key={o.id} style={{ display: 'flex', gap: '10px', alignItems: 'flex-start' }}>
          <span style={{ flex: '0 0 auto', width: 20, height: 20, borderRadius: '50%', background: 'var(--succes, #2E9E6A)', color: '#fff', display: 'inline-flex', alignItems: 'center', justifyContent: 'center' }} aria-hidden="true"><Check size={14} /></span>
          <div style={{ flex: 1, minWidth: 0 }}>
            <b style={{ fontSize: '0.92rem', overflowWrap: 'anywhere' }}>{libelle(o)}</b>
            <small style={{ display: 'block', color: 'var(--texte-secondaire)', fontWeight: 700 }}>Accompli ! +{xpDe(o)} XP</small>
            <Progression progres={o.progres} accompli />
          </div>
        </div>
      ))}

      {ouvert ? (
        <form onSubmit={ajouter} style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
          <small style={{ color: 'var(--texte-secondaire)', fontWeight: 700 }}>Sorte d’objectif</small>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2, minmax(0, 1fr))', gap: '6px' }}>
            {SORTES.map(([cle, nom]) => (
              <button key={cle} type="button" aria-pressed={genre === cle} onClick={() => { setGenre(cle); setErreur(''); }}
                className={`btn alt${genre === cle ? ' contour-actif' : ''}`}
                style={{ minHeight: '48px', fontSize: '0.85rem', fontWeight: 700, whiteSpace: 'normal', padding: '6px 8px' }}>
                {nom}
              </button>
            ))}
          </div>
          {genre === 'annee' && (
            <>
              <label style={{ display: 'flex', flexDirection: 'column', gap: '4px', fontSize: '0.9rem', fontWeight: 600 }}>Nombre de coloriages à finir
                <input type="number" inputMode="numeric" min={1} max={9999} value={cible} onChange={(e) => setCible(e.target.value)} placeholder="ex. 30" />
              </label>
              <label style={{ display: 'flex', flexDirection: 'column', gap: '4px', fontSize: '0.9rem', fontWeight: 600 }}>En quelle année
                <select value={annee} onChange={(e) => setAnnee(Number(e.target.value))}>
                  {[0, 1, 2].map((i) => <option key={i} value={anneeActuelle + i}>{anneeActuelle + i}</option>)}
                </select>
              </label>
            </>
          )}
          {genre === 'mois' && (
            <label style={{ display: 'flex', flexDirection: 'column', gap: '4px', fontSize: '0.9rem', fontWeight: 600 }}>Nombre de coloriages chaque mois
              <input type="number" inputMode="numeric" min={1} max={9999} value={cible} onChange={(e) => setCible(e.target.value)} placeholder="ex. 3" />
            </label>
          )}
          {genre === 'tome' && (
            <>
              <small style={{ color: 'var(--texte-secondaire)' }}>Tome ou livre</small>
              <ChoixTome valeur={tome} bibliotheque={bibliotheque} onChange={setTome} />
              <label style={{ display: 'flex', flexDirection: 'column', gap: '4px', fontSize: '0.9rem', fontWeight: 600 }}>À combien de % le finir
                <input type="number" inputMode="numeric" min={1} max={100} value={cible} onChange={(e) => setCible(e.target.value)} placeholder="ex. 50" />
              </label>
            </>
          )}
          {genre === 'libre' && (<>
          <label style={{ display: 'flex', flexDirection: 'column', gap: '4px', fontSize: '0.9rem', fontWeight: 600 }}>Mon objectif
            <input value={texte} onChange={(e) => setTexte(e.target.value)} maxLength={200} placeholder="ex. Terminer la double page du château" />
          </label>
          <small style={{ color: 'var(--texte-secondaire)' }}>Tome ou livre et page (facultatif)</small>
          <ChoixTome valeur={tome} bibliotheque={bibliotheque} onChange={setTome} />
          {tome && (
            <label style={{ display: 'flex', flexDirection: 'column', gap: '4px', fontSize: '0.9rem', fontWeight: 600 }}>Numéro de la page
              <input type="number" inputMode="numeric" min={1} value={page} onChange={(e) => setPage(e.target.value)} placeholder="ex. 12" />
            </label>
          )}
          </>)}
          {erreur && <small style={{ color: 'var(--danger)', fontWeight: 600 }}><TexteErreur texte={erreur} /></small>}
          <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap' }}>
            <button type="submit" className="btn" disabled={occupe || !peutAjouter} style={{ flex: 1, minHeight: '48px', fontWeight: 700 }}>Ajouter l’objectif</button>
            <button type="button" className="btn alt" onClick={() => { setOuvert(false); setErreur(''); }} style={{ minHeight: '48px' }}>Annuler</button>
          </div>
        </form>
      ) : (
        <>
          {erreur && <small style={{ color: 'var(--danger)', fontWeight: 600 }}><TexteErreur texte={erreur} /></small>}
          <button type="button" className="btn alt" onClick={() => setOuvert(true)}
            style={{ minHeight: '44px', display: 'inline-flex', alignItems: 'center', justifyContent: 'center', gap: '6px', fontWeight: 700 }}>
            <Plus size={16} aria-hidden="true" /> Ajouter un objectif
          </button>
        </>
      )}
    </section>
  );
}
