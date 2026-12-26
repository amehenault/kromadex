'use client';
import CouvertureTome from '@/components/CouvertureTome';
import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { ArrowLeft, Compass, BookOpen, Pencil, Map, Check, Search, Plus, X, CalendarDays } from 'lucide-react';
import { jourEtMois, bornesPlanif } from '@/components/QuetesDuDestin';
import Dices from '@/components/DesLances';
import AvisPagesCozy from '@/components/AvisPagesCozy';
import { TYPES_COLORIAGE } from '@/lib/typesColoriage';
import Retour from '@/components/Retour';

const auHasard = (liste) => liste[Math.floor(Math.random() * liste.length)];
const pagesLibres = (t) => {
  if (!t.total) return [];
  const faites = new Set(t.faites);
  return Array.from({ length: t.total }, (_, i) => i + 1).filter((n) => !faites.has(n));
};

export default function Roue({ tomes }) {
  const router = useRouter();
  const [tirage, setTirage] = useState(null);
  const [enQuete, setEnQuete] = useState(false);
  const [mode, setMode] = useState('libre');
  const [choisis, setChoisis] = useState([]);
  const [typeChoisi, setTypeChoisi] = useState('');
  const [typeLibre, setTypeLibre] = useState('tous');
  const [recherche, setRecherche] = useState('');
  const [angle, setAngle] = useState(0);
  const [tourne, setTourne] = useState(false);
  const [resultat, setResultat] = useState(null);
  const [message, setMessage] = useState('');
  // Date de début choisie avant de faire tourner la Roue : la quête commencera ce jour-là.
  const [debut, setDebut] = useState('');
  const [choixDate, setChoixDate] = useState(false);
  const debutTexte = debut ? jourEtMois(`${debut}T12:00:00Z`, 'UTC') : '';

  const typesPresents = TYPES_COLORIAGE.filter((t) => tomes.some((x) => (x.type || 'autre') === t.valeur));
  const filtreLibre = typesPresents.length > 1 && typesPresents.some((t) => t.valeur === typeLibre) ? typeLibre : 'tous';
  const admissibles = tomes.filter((t) => pagesLibres(t).length > 0 && (filtreLibre === 'tous' || (t.type || 'autre') === filtreLibre));

  function lancer() {
    setMessage(''); setResultat(null); setTirage(null); setEnQuete(false);
    let tome;
    if (mode === 'libre') {
      if (!admissibles.length) {
        setMessage(filtreLibre !== 'tous'
          ? "Aucun tome ou livre de ce type n'a de page libre connue. Essaie un autre type ou « Peu importe »."
          : tomes.length
          ? "Aucun de tes tomes n'a de page libre connue : soit tout est colorié, soit le nombre de coloriages du livre est inconnu."
          : "Ajoute d'abord des tomes à ton profil pour que la Roue puisse choisir.");
        return;
      }
      tome = auHasard(admissibles);
    } else {
      const selection = tomes.filter((t) => choisis.includes(t.nom));
      if (!selection.length) { setMessage('Choisis au moins un tome ou livre.'); return; }
      const possibles = selection.filter((t) => pagesLibres(t).length > 0);
      if (!possibles.length) {
        if (selection.length > 1) setMessage("Aucun des tomes choisis n'a de page libre connue : soit tout est colorié, soit le nombre de coloriages est inconnu.");
        else if (!selection[0].total) setMessage("Le nombre de coloriages de ce tome est inconnu : la Roue ne peut pas choisir de page.");
        else setMessage('Toutes les pages de ce tome sont déjà faites. Bravo !');
        return;
      }
      tome = auHasard(possibles);
    }
    const page = auHasard(pagesLibres(tome));
    setTourne(true);
    setAngle((a) => a + 1440 + Math.floor(Math.random() * 360));
    setTimeout(() => {
      setTourne(false); setResultat({ tome, page });
      fetch('/api/roue', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ tome: tome.nom, page }) })
        .then((r) => r.json()).then((d) => d?.id && setTirage(d.id)).catch(() => {});
    }, 2200);
  }

  async function ajouterQuete() {
    if (!tirage) return false;
    const r = await fetch('/api/roue', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ quete: tirage, ...(debut ? { debut } : {}) }) });
    if (r.ok) setEnQuete(true);
    else { const d = await r.json().catch(() => ({})); alert(d.error || 'Erreur, réessaie.'); }
    return r.ok;
  }
  async function commencer() {
    await ajouterQuete();
    router.push(`/pages/new?tome=${encodeURIComponent(resultat.tome.nom)}&page=${resultat.page}`);
  }

  const MAX_CHOISIS = 10;
  const selection = choisis.map((nom) => tomes.find((t) => t.nom === nom)).filter(Boolean);
  const plein = choisis.length >= MAX_CHOISIS;
  const basculer = (nom) => {
    setResultat(null); setMessage('');
    setChoisis((c) => (c.includes(nom) ? c.filter((x) => x !== nom) : c.length >= MAX_CHOISIS ? c : [...c, nom]));
  };
  const motTome = typeChoisi === 'cozy' ? 'livre' : 'tome';
  const q = recherche.trim().toLowerCase();
  const listeTomes = tomes
    .filter((t) => (t.type || 'autre') === typeChoisi && !choisis.includes(t.nom) && (!q || t.nom.toLowerCase().includes(q)))
    .sort((a, b) => a.nom.localeCompare(b.nom, 'fr', { numeric: true }));
  const libres = (t) => {
    if (!t.total) return 'Nombre de coloriages inconnu';
    const n = pagesLibres(t).length;
    return n ? `${n} page${n > 1 ? 's' : ''} libre${n > 1 ? 's' : ''}` : 'Toutes les pages sont faites';
  };
  const CarteTome = ({ t, actif }) => (
    <button type="button" className={actif ? 'deroulant-choix actif' : 'deroulant-choix'} aria-pressed={Boolean(actif)}
      aria-label={actif ? `Retirer ${t.nom} de la sélection` : `Ajouter ${t.nom} à la sélection`}
      disabled={!actif && plein} style={!actif && plein ? { opacity: 0.5 } : undefined}
      onClick={() => basculer(t.nom)}>
      <span style={{ display: 'flex', alignItems: 'center', gap: '10px', minWidth: 0 }}>
        <span style={{ width: '36px', flex: '0 0 auto', aspectRatio: '3 / 4', borderRadius: '6px', overflow: 'hidden', background: 'var(--carte)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
          <CouvertureTome src={t.couverture} taille={18} style={{ height: '100%', aspectRatio: 'auto', borderRadius: 0 }} />
        </span>
        <span style={{ minWidth: 0 }}>
          <b style={{ display: 'block', overflowWrap: 'anywhere' }}>{t.nom}</b>
          <small style={{ color: 'var(--texte-secondaire)' }}>{libres(t)}</small>
        </span>
      </span>
      {actif ? <X size={20} aria-hidden="true" style={{ flex: '0 0 auto', color: 'var(--btn)' }} /> : <Plus size={20} aria-hidden="true" style={{ flex: '0 0 auto' }} />}
    </button>
  );

  const onglet = (cle, label, Icone) => (
    <button type="button" onClick={() => { setMode(cle); setResultat(null); setMessage(''); }} className={`btn${mode === cle ? ' contour-actif' : ''}`}
      style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '6px', minHeight: '48px', minWidth: 0 }}>
      <Icone size={18} aria-hidden="true" /> {label}
    </button>
  );

  return (
    <div className="zone-activites" style={{ maxWidth: 'var(--largeur-max)', margin: '0 auto', padding: 'var(--espace-3)' }}>
      <div style={{ display: 'flex', alignItems: 'center', gap: '10px', marginBottom: 'var(--espace-3)' }}>
        <Retour href="/coloriages" className="btn alt teinte-activites" aria-label="Retour à mes coloriages" style={{ display: 'inline-flex', alignItems: 'center' }}>
          <ArrowLeft size={16} aria-hidden="true" />
        </Retour>
        <h2 style={{ margin: 0, fontSize: '1.2rem' }}>Roue du Destin</h2>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '6px', marginBottom: 'var(--espace-3)' }}>
        {onglet('libre', 'Destin libre', Dices)}
        {onglet('guide', 'Destin guidé', Compass)}
      </div>
      <p style={{ marginTop: 0, color: 'var(--texte-secondaire)', fontSize: '0.92rem' }}>
        {mode === 'libre'
          ? 'La Roue choisit un de tes tomes au hasard, puis une page que tu n’as pas encore faite.'
          : 'Choisis jusqu’à 10 tomes ou livres, la Roue en choisit un au hasard, puis une page que tu n’as pas encore faite.'}
      </p>

      {mode === 'libre' && typesPresents.length > 1 && (
        <div role="group" aria-label="Type de coloriage" style={{ display: 'grid', gridTemplateColumns: `repeat(${typesPresents.length + 1}, minmax(0, 1fr))`, gap: '6px', margin: '0 0 var(--espace-3)' }}>
          {[...typesPresents, { valeur: 'tous', label: 'Peu importe' }].map((t) => (
            <button key={t.valeur} type="button" className={`btn${filtreLibre === t.valeur ? ' contour-actif' : ''}`} aria-pressed={filtreLibre === t.valeur}
              onClick={() => { setTypeLibre(t.valeur); setResultat(null); setMessage(''); }}
              style={{ minHeight: '48px', fontSize: '0.88rem', minWidth: 0 }}>
              {t.label}
            </button>
          ))}
        </div>
      )}

      {mode === 'guide' && (
        <div className="carte" style={{ display: 'flex', flexDirection: 'column', gap: '8px', margin: '0 0 var(--espace-3)' }}>
          {selection.length > 0 && (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
              <b>Ta sélection ({selection.length}/{MAX_CHOISIS})</b>
              {selection.map((t) => <CarteTome key={t.nom} t={t} actif />)}
            </div>
          )}
          <div style={{ display: 'grid', gridTemplateColumns: `repeat(${typesPresents.length || 1}, minmax(0, 1fr))`, gap: '6px' }}>
            {typesPresents.map((t) => (
              <button key={t.valeur} type="button" className={`btn${typeChoisi === t.valeur ? ' contour-actif' : ''}`} aria-pressed={typeChoisi === t.valeur}
                onClick={() => { setTypeChoisi((x) => (x === t.valeur ? '' : t.valeur)); setRecherche(''); }}
                style={{ minHeight: '48px', fontSize: '0.88rem', minWidth: 0 }}>
                {t.label}
              </button>
            ))}
          </div>
          {!typesPresents.length && <p style={{ margin: 0, color: 'var(--texte-secondaire)' }}>Ajoute d'abord des tomes à ton profil pour que la Roue puisse choisir.</p>}
          {typeChoisi && plein && <p style={{ margin: 0, color: 'var(--texte-secondaire)' }}>Tu as choisi {MAX_CHOISIS} tomes ou livres, le maximum.</p>}
          {typeChoisi && !plein && (
            <>
              <div style={{ position: 'relative', display: 'flex', alignItems: 'center' }}>
                <Search size={16} aria-hidden="true" style={{ position: 'absolute', left: '10px', color: 'var(--texte-secondaire)' }} />
                <input type="search" placeholder={`Rechercher un ${motTome}…`} value={recherche} onChange={(e) => setRecherche(e.target.value)}
                  style={{ width: '100%', margin: 0, paddingLeft: '34px' }} />
              </div>
              {!listeTomes.length && <p style={{ margin: 0, color: 'var(--texte-secondaire)' }}>Aucun {motTome} trouvé.</p>}
              {listeTomes.map((t) => <CarteTome key={t.nom} t={t} />)}
            </>
          )}
        </div>
      )}
      {mode === 'guide' && !resultat && selection.some((t) => t.type === 'cozy') && (
        <AvisPagesCozy tome={selection.filter((t) => t.type === 'cozy').length === 1 ? selection.find((t) => t.type === 'cozy').nom : undefined} />
      )}

      <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '14px', margin: '10px 0 20px' }}>
        <div style={{ position: 'relative', width: 'min(70vw, 240px)', aspectRatio: '1 / 1' }}>
          <span aria-hidden="true" className="garde-contour" style={{
            position: 'absolute', top: '-6px', left: '50%', transform: 'translateX(-50%)', zIndex: 1,
            width: 0, height: 0, borderLeft: '12px solid transparent', borderRight: '12px solid transparent', borderTop: '20px solid var(--texte-principal)',
          }} />
          <div aria-hidden="true" className="garde-contour" style={{
            width: '100%', height: '100%', borderRadius: '50%', border: '4px solid var(--texte-principal)',
            background: `conic-gradient(${Array.from({ length: 8 }, (_, i) => `var(--roue-${i + 1}) ${i * 45}deg ${(i + 1) * 45}deg`).join(', ')})`,
            transform: `rotate(${angle}deg)`, transition: 'transform 2.2s cubic-bezier(0.17, 0.67, 0.21, 1)',
          }} />
        </div>
        <div style={{ display: 'flex', gap: '8px', alignItems: 'stretch', justifyContent: 'center' }}>
        <button type="button" className="btn" onClick={lancer} disabled={tourne}
          style={{ minHeight: '50px', minWidth: '200px', fontWeight: 700, display: 'inline-flex', alignItems: 'center', justifyContent: 'center', gap: '8px' }}>
          <Dices size={20} aria-hidden="true" /> {tourne ? 'La Roue tourne…' : 'Faire tourner la Roue'}
        </button>
        <button type="button" className={`btn alt${debut || choixDate ? ' contour-actif' : ''}`} onClick={() => setChoixDate((v) => !v)}
          aria-label={debut ? `Quête planifiée au ${debutTexte}` : 'Planifier la date de début'} aria-expanded={choixDate}
          style={{ minHeight: '50px', display: 'inline-flex', alignItems: 'center', justifyContent: 'center', gap: '6px', fontWeight: 700 }}>
          <CalendarDays size={20} aria-hidden="true" />{debut ? ` ${debutTexte}` : ''}
        </button>
        </div>
        {choixDate && (
          <div style={{ display: 'flex', flexWrap: 'wrap', alignItems: 'center', justifyContent: 'center', gap: '6px', width: '100%' }}>
            <input type="date" aria-label="Date de début de la quête" value={debut} {...bornesPlanif()} onChange={(e) => setDebut(e.target.value)} style={{ minHeight: '44px' }} />
            {debut && <button type="button" className="btn alt" onClick={() => setDebut('')} style={{ minHeight: '44px' }}>Retirer la date</button>}
          </div>
        )}
      </div>

      <p style={{ margin: '0 0 var(--espace-3)', fontSize: '0.88rem', color: 'var(--texte-secondaire)', background: 'var(--accent-doux)', borderRadius: 'var(--rayon-m)', padding: '10px 12px' }}>
        Tu as 14 jours pour réaliser la page choisie par le Destin et gagner 10 XP, sinon cette quête disparaîtra.
        Tu peux consulter le résultat de la Roue du Destin via ton Profil, dans la section Quêtes.
      </p>

      {message && <p className="carte" style={{ margin: 0 }}>{message}</p>}

      {resultat && (
        <div className="carte" style={{ display: 'flex', gap: '12px', alignItems: 'center', border: '2px solid var(--btn)' }}>
          <span style={{ width: '64px', flex: '0 0 auto', aspectRatio: '3 / 4', borderRadius: 'var(--rayon-s)', overflow: 'hidden', background: 'var(--carte)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
            <CouvertureTome src={resultat.tome.couverture} taille={24} style={{ height: '100%', aspectRatio: 'auto', borderRadius: 0 }} />
          </span>
          <div style={{ flex: 1, minWidth: 0 }}>
            <small style={{ color: 'var(--texte-secondaire)' }}>Ton prochain coloriage</small>
            <b style={{ display: 'block', fontSize: '1.1rem', overflowWrap: 'anywhere' }}>{resultat.tome.nom}</b>
            <b style={{ display: 'block', fontSize: '1.6rem' }}>Page {resultat.page}</b>
            <div style={{ display: 'flex', gap: '6px', flexWrap: 'wrap', marginTop: '6px' }}>
              <button type="button" className="btn" onClick={commencer} style={{ minHeight: '44px', display: 'inline-flex', alignItems: 'center', gap: '6px' }}>
                <Pencil size={16} aria-hidden="true" /> Commencer
              </button>
              {enQuete ? (
                <small style={{ display: 'inline-flex', alignItems: 'center', gap: '4px', fontWeight: 700, color: 'var(--btn)', minHeight: '44px' }}>
                  <Check size={16} aria-hidden="true" /> {debut ? `Ajoutée à tes quêtes, commence le ${debutTexte}` : 'Ajoutée à tes quêtes'}
                </small>
              ) : (
                <button type="button" className="btn alt" onClick={ajouterQuete} disabled={!tirage} style={{ minHeight: '44px', display: 'inline-flex', alignItems: 'center', gap: '6px' }}>
                  <Map size={16} aria-hidden="true" /> {debut ? `Ajouter à mes quêtes le ${debutTexte}` : 'Ajouter à mes quêtes'}
                </button>
              )}
            </div>
          </div>
        </div>
      )}

      {resultat?.tome.type === 'cozy' && <div style={{ marginTop: 'var(--espace-3)' }}><AvisPagesCozy tome={resultat.tome.nom} /></div>}
    </div>
  );
}
