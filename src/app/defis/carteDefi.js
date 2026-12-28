'use client';
import { useState } from 'react';
import Link from 'next/link';
import { Check, Image as ImageIcon, Trash2, Pencil, Gift, Trophy, Gavel, Plus } from 'lucide-react';
import { nomCategorie } from '@/lib/defis';
import { Avatar, poster } from '@/app/communaute/outils';
import { TempsRestant } from '@/components/Fuseau';
import ChoixColoriage from '@/components/ChoixColoriage';
import Verdict from '@/components/Verdict';
import { nomPoste, couleurPoste } from '@/lib/postes';
import { XP_EPREUVES, XP_GROUPE } from '@/lib/activites';
import Pseudo from '@/components/Pseudo';
import { useAccord } from '@/components/Genre';
import NombreParticipants from '@/components/NombreParticipants';
import { pagesDuNumero, debutDoublePage } from '@/lib/doublePage';

// Grille d'une épreuve « Faire le tome » : la même que la page d'un tome, remplie avec mes envois.
function GrilleTome({ d, termine, onCase }) {
  const parPage = new Map();
  for (const p of d.mes_pages_tome || []) for (const n of pagesDuNumero(p.page_no)) if (!parPage.has(n)) parPage.set(n, p);
  const total = d.tome_pages || 0;
  const faites = [...parPage.keys()].filter((n) => n <= total).length;
  const pct = total ? Math.min(100, Math.round((faites / total) * 100)) : 0;
  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
      <div>
        <b style={{ fontSize: '1.2rem' }}>{faites} / {total}</b>
        <span style={{ color: 'var(--texte-secondaire)' }}> pages de {d.tome}</span>
        <div style={{ height: '10px', borderRadius: '999px', background: 'rgb(11 31 42 / 0.15)', overflow: 'hidden', marginTop: '6px' }}>
          <div style={{ width: `${pct}%`, height: '100%', background: pct >= 100 ? 'var(--btn-save)' : 'var(--btn)' }} />
        </div>
        {pct >= 100 && <small style={{ display: 'block', fontWeight: 800, color: 'var(--btn)', marginTop: '4px' }}>Tome terminé, bravo !</small>}
      </div>
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, minmax(0, 1fr))', gap: '8px' }}>
        {Array.from({ length: total }, (_, i) => i + 1).map((n) => {
          const p = parPage.get(n);
          const fond = p ? `url(/api/pages/${p.id}/image?s=${p.img_size || 0})` : null;
          const debut = p ? debutDoublePage(p.page_no) : null;
          const etiquette = debut ? String(p.page_no).trim() : n;
          const posFond = debut ? `${n === debut ? 'left' : 'right'} center / 200% auto` : 'center / cover';
          return (
            <button key={n} type="button" disabled={termine} onClick={() => onCase(n, p)}
              aria-label={p ? `Page ${etiquette} : envoyée${termine ? '' : ', toucher pour la retirer'}` : `Page ${n} : envoyer un coloriage`}
              style={{
                aspectRatio: '1 / 1', borderRadius: 'var(--rayon-m)', display: 'flex', alignItems: 'center', justifyContent: 'center',
                fontWeight: 800, fontSize: debut ? '0.95rem' : '1.15rem', position: 'relative', overflow: 'hidden', cursor: termine ? 'default' : 'pointer',
                border: '2px solid var(--couleur-secondaire)', padding: 0, minWidth: 0,
                background: fond ? `${fond} ${posFond} no-repeat` : 'var(--couleur-secondaire)',
                color: fond ? 'var(--blanc)' : 'var(--noir)', textShadow: fond ? '0 1px 3px rgb(11 31 42 / 0.85)' : 'none',
              }}>
              {etiquette}
            </button>
          );
        })}
      </div>
    </div>
  );
}

const ETIQUETTE = { officiel: 'Épreuve du mois', modo: 'Épreuve de sentinelle', cheffe: 'Épreuve de cheffe', menestrel: 'Épreuve de ménestrelle', groupe: 'Épreuve de groupe' };
const jour = (d) => new Date(`${d}T12:00:00`).toLocaleDateString('fr-CA', { day: 'numeric', month: 'long' });
const image = (f) => `/api/pages/${f.id}/image?s=${f.img_size || 0}`;

function recompenses(d) {
  const xp = XP_EPREUVES[d.genre];
  if (d.genre === 'groupe') {
    return `${XP_GROUPE.complete} XP chacun si l’objectif est atteint, sinon ${XP_GROUPE.participation} XP de participation${d.multiple ? `, ${XP_GROUPE.supplementaire} XP par coloriage supplémentaire` : ''}`;
  }
  const titre = d.titre_gagnant ? `, titre ${d.titre_gagnant}` : '';
  if (d.genre === 'officiel') return `Participation ${xp.participation} XP, la personne gagnante : +${xp.victoire} XP, Coffre au trésor, badge du mois${titre}, et elle devient Cheffe des coloristes`;
  if (d.genre === 'menestrel') return `Participation ${xp.participation} XP, la personne gagnante : +${xp.victoire} XP${titre}`;
  if (d.genre === 'modo') return `Participation ${xp.participation} XP, la personne gagnante : +${xp.victoire} XP, badge de l’épreuve et un fragment de relique${titre}`;
  return `Participation ${xp.participation} XP, la personne gagnante : +${xp.victoire} XP et le sceau de la cheffe${titre}`;
}

export default function CarteDefi({ defi: d, onChange, monId, onModifier }) {
  const acc = useAccord();
  const [choix, setChoix] = useState(false);
  const [galerie, setGalerie] = useState(null);
  const [verdict, setVerdict] = useState(false);
  const [erreur, setErreur] = useState('');
  const [pageVisee, setPageVisee] = useState(null);
  const termine = d.cloture || (d.fin_instant && new Date(d.fin_instant).getTime() <= Date.now());
  const groupe = d.genre === 'groupe';

  async function participer() {
    setErreur('');
    const r = await fetch('/api/defis/participer', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ defiId: d.id }) });
    if (r.ok) onChange(); else setErreur((await r.json().catch(() => ({}))).error || 'Erreur');
  }
  async function quitter() {
    if (!confirm('Quitter cette épreuve ? Les XP gagnés avec elle seront retirés.')) return;
    await poster('/api/defis/participer', { defiId: d.id }, 'DELETE');
    onChange();
  }
  async function envoyer(f) {
    setErreur('');
    const r = await fetch('/api/defis/participer', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ defiId: d.id, pageId: f.id }) });
    if (r.ok) { setChoix(false); setGalerie(null); setPageVisee(null); onChange(); } else setErreur((await r.json().catch(() => ({}))).error || 'Erreur');
  }
  async function voirGalerie() {
    if (galerie) { setGalerie(null); return; }
    const r = await fetch(`/api/defis/participer?defi=${d.id}`).then((x) => x.json());
    setGalerie(r.fiches || []);
  }
  async function retirerEnvoi(f) {
    if (!confirm('Retirer ce coloriage de l’épreuve ?')) return;
    await poster('/api/defis/participer', { defiId: d.id, pageId: f.id }, 'DELETE');
    setGalerie((g) => g?.filter((x) => x.id !== f.id));
    onChange();
  }
  async function supprimer() {
    if (!confirm(`Supprimer l’épreuve ${d.titre} ?`)) return;
    await poster('/api/defis', { id: d.id }, 'DELETE');
    onChange();
  }

  const petit = { minHeight: '44px', fontSize: '0.85rem', display: 'inline-flex', alignItems: 'center', gap: '6px' };
  const pct = d.objectif ? Math.min(100, Math.round((d.envois / d.objectif) * 100)) : 0;
  const peutEnvoyer = d.je_participe && !termine && (!groupe || d.multiple || !d.mes_envois);
  const tome = Boolean(d.tome);
  async function caseTome(n, p) {
    if (p) {
      if (!confirm(`Retirer ton coloriage de la page ${p.page_no} de l’épreuve ?`)) return;
      await poster('/api/defis/participer', { defiId: d.id, pageId: p.id }, 'DELETE');
      onChange();
      return;
    }
    setErreur('');
    setPageVisee(pageVisee === n ? null : n);
  }

  return (
    <div className="carte" style={{ display: 'flex', flexDirection: 'column', gap: '8px', border: d.genre === 'officiel' ? '2px solid var(--btn)' : undefined, opacity: termine && !d.cloture ? 0.7 : 1 }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', gap: '8px', flexWrap: 'wrap' }}>
        <small style={{ textTransform: 'uppercase', fontWeight: 700, color: 'var(--btn)' }}>{ETIQUETTE[d.genre]}</small>
        <small style={{ fontWeight: 700 }}>{nomCategorie(d.categorie)}</small>
      </div>
      <b style={{ fontSize: '1.1rem', overflowWrap: 'anywhere' }}>{d.titre}</b>
      {d.createur_id && (
        <Link href={`/membre/${d.createur_id}`} style={{ display: 'inline-flex', alignItems: 'center', gap: '6px', minHeight: '44px', color: 'inherit', textDecoration: 'none', alignSelf: 'flex-start' }}>
          <Avatar x={{ user_id: d.createur_id, a_avatar: d.a_avatar, avatar_maj: d.avatar_maj }} taille={28} />
          <small>
            Créée par <Pseudo x={{ pseudo: d.choisi_par, name: d.nom_createur, role: d.role_createur }} />
            <span style={{ color: couleurPoste(d.role_createur), fontWeight: 700 }}>, {nomPoste(d.role_createur, d.genre_createur)}</span>
          </small>
        </Link>
      )}
      {d.description && <p style={{ margin: 0, whiteSpace: 'pre-wrap', fontSize: '0.92rem', overflowWrap: 'anywhere' }}>{d.description}</p>}
      <small style={{ display: 'flex', gap: '6px', alignItems: 'flex-start', color: 'var(--texte-secondaire)' }}>
        <Gift size={16} aria-hidden="true" style={{ flex: '0 0 auto', color: 'var(--btn)', marginTop: '1px' }} /> <span>{recompenses(d)}</span>
      </small>
      <small style={{ color: 'var(--texte-secondaire)' }}>
        {d.debut && d.fin ? `Du ${jour(d.debut)} au ${jour(d.fin)}${termine ? ', terminée' : ''}, ` : ''}
        {groupe ? d.envois : d.coloriages} coloriage{(groupe ? d.envois : d.coloriages) > 1 ? 's' : ''}
      </small>
      {!termine && <TempsRestant fin={d.fin_instant} sansFin={Boolean(d.debut && d.fin)} />}

      {tome && (
        <small style={{ display: 'flex', alignItems: 'center', gap: '6px', fontWeight: 800 }}>
          Faire le tome : {d.tome}{d.tome_pages ? `, ${d.tome_pages} pages à finir avant la fin de l’épreuve` : ''}
        </small>
      )}

      {groupe && d.objectif > 0 && (
        <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
          <div className="profil-xp-barre" style={{ flex: 1, margin: 0 }} role="progressbar" aria-valuemin={0} aria-valuemax={100} aria-valuenow={pct} aria-label="Progression de l’épreuve">
            <div className="profil-xp-remplissage" style={{ width: `${pct}%` }} />
          </div>
          <small style={{ flex: '0 0 auto', fontWeight: 700 }}>{d.envois} / {d.objectif}</small>
        </div>
      )}

      {d.cloture && !groupe && (
        <small style={{ display: 'flex', alignItems: 'center', gap: '6px', fontWeight: 700, color: 'var(--btn)' }}>
          <Trophy size={16} aria-hidden="true" />
          {d.j_ai_gagne ? 'Bravo, tu as gagné cette épreuve !' : d.nom_gagnant ? `Victoire de ${d.nom_gagnant}` : 'Épreuve terminée sans gagnante'}
        </small>
      )}
      {d.cloture && groupe && (
        <small style={{ fontWeight: 700, color: 'var(--btn)' }}>{d.objectif && d.envois >= d.objectif ? 'Objectif atteint, bravo à tout le monde !' : 'Épreuve terminée'}</small>
      )}

      <div style={{ display: 'flex', gap: '6px', flexWrap: 'wrap', alignItems: 'center' }}>
        {!d.je_participe && !termine && <button type="button" className="btn" style={petit} onClick={participer}>S’inscrire</button>}
        {peutEnvoyer && (
          <button type="button" className="btn" style={petit} onClick={() => setChoix(true)}>
            {tome ? <><Plus size={16} aria-hidden="true" /> Envoyer un coloriage du tome</> : groupe && d.mes_envois ? <><Plus size={16} aria-hidden="true" /> Ajouter un coloriage</> : <><ImageIcon size={16} aria-hidden="true" /> {d.ma_page ? 'Changer mon coloriage' : 'Envoyer mon coloriage'}</>}
          </button>
        )}
        {d.je_participe && <span style={{ ...petit, fontWeight: 700, color: 'var(--btn)' }}><Check size={16} aria-hidden="true" /> {acc('Inscrite', 'Inscrit')}</span>}
        {!groupe && d.coloriages > 0 && (
          <button type="button" className="btn alt" style={petit} onClick={() => setVerdict(!verdict)}>
            <Gavel size={16} aria-hidden="true" /> {verdict ? 'Masquer' : termine ? 'Voir les coloriages' : 'Rendre mon verdict'}
          </button>
        )}
        {groupe && d.envois > 0 && (
          <button type="button" className="btn alt" style={petit} onClick={voirGalerie}>{galerie ? 'Masquer' : 'Voir les coloriages'}</button>
        )}
        {d.je_participe && !termine && String(d.createur_id) !== monId && (
          <button type="button" className="btn alt" style={petit} onClick={quitter}>Quitter</button>
        )}
        {onModifier && String(d.createur_id) === monId && !termine && (
          <>
            <button type="button" className="btn alt" style={petit} onClick={() => onModifier(d)}><Pencil size={14} aria-hidden="true" /> Modifier</button>
            <button type="button" className="btn alt danger" style={petit} onClick={supprimer}><Trash2 size={14} aria-hidden="true" /> Supprimer</button>
          </>
        )}
      </div>
      <NombreParticipants n={d.participants} />
      {erreur && !choix && <small style={{ color: 'var(--danger)' }}>{erreur}</small>}

      {tome && d.je_participe && d.tome_pages > 0 && (
        <>
          <GrilleTome d={d} termine={termine} onCase={caseTome} />
          {pageVisee && !termine && (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '6px', padding: '10px', borderRadius: 'var(--rayon-m)', background: 'var(--carte)' }}>
              <b>Page {pageVisee}</b>
              <button type="button" className="btn" style={petit} onClick={() => setChoix(true)}>
                <ImageIcon size={16} aria-hidden="true" /> Choisir dans mes coloriages
              </button>
              <Link href={`/pages/new?tome=${encodeURIComponent(d.tome)}&page=${pageVisee}`} className="btn alt" style={{ ...petit, justifyContent: 'center', textDecoration: 'none' }}>
                <Plus size={16} aria-hidden="true" /> Ajouter le coloriage de la page {pageVisee}
              </Link>
              <small style={{ color: 'var(--texte-secondaire)' }}>Une fois ton coloriage ajouté et publié, reviens ici pour l’envoyer.</small>
            </div>
          )}
        </>
      )}

      {verdict && <Verdict activite={`epreuve:${d.id}`} signalerDefi={d.id} />}

      {galerie && (
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(90px, 1fr))', gap: '6px' }}>
          {galerie.map((f) => (
            <div key={f.id} style={{ position: 'relative', aspectRatio: '1 / 1', borderRadius: 'var(--rayon-s)', overflow: 'hidden', background: 'var(--carte)' }}>
              <img src={image(f)} alt="" loading="lazy" style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
              {f.a_moi && !termine && (
                <button type="button" onClick={() => retirerEnvoi(f)} aria-label="Retirer mon coloriage"
                  style={{ position: 'absolute', top: 4, right: 4, width: 36, height: 36, borderRadius: '50%', border: 'none', background: 'rgb(247 243 234 / 0.9)', display: 'inline-flex', alignItems: 'center', justifyContent: 'center', cursor: 'pointer' }}>
                  <Trash2 size={16} aria-hidden="true" />
                </button>
              )}
            </div>
          ))}
        </div>
      )}

      {choix && tome && (
        <ChoixColoriage
          titre={pageVisee ? `Ton coloriage de la page ${pageVisee}` : 'Choisis un coloriage du tome'}
          type={d.categorie} publiees tome={d.tome} depuis={d.debut} exclure={(d.mes_pages_tome || []).map((p) => p.id)}
          aide={`Tes coloriages publiés de ${d.tome} faits depuis le ${jour(d.debut)}, un par page.`}
          onChoisir={envoyer} onFermer={() => setChoix(false)} erreur={erreur} />
      )}
      {choix && !tome && (
        <ChoixColoriage
          type={d.categorie} publiees
          aide={`Seuls tes coloriages publiés dans la communauté${d.categorie !== 'tous' ? ` de type ${nomCategorie(d.categorie)}` : ''} peuvent être envoyés.`}
          onChoisir={envoyer} onFermer={() => setChoix(false)} erreur={erreur} />
      )}
    </div>
  );
}
