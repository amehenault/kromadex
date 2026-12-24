'use client';
import { useEffect, useState } from 'react';
import { Users, Tag, Trophy, ScrollText, Grid3x3, Compass, ShieldAlert, Inbox, Tags, ClipboardCheck, Flag, Gift, Rocket, Award, BookOpen, Settings, Sparkles, ChevronRight, ArrowLeft, Palette } from 'lucide-react';
import Membres from './membres';
import Titres from './titres';
import Defis from './defis';
import Missives from './missives';
import Bingos from './bingos';
import Aventures from './aventures';
import ValidationBingos from './validationBingos';
import SignalementsEpreuves from './signalementsEpreuves';
import ContenuSignale from './contenuSignale';
import TomesAdmin from './tomesAdmin';
import Moderation from './moderation';
import Demandes from './demandes';
import MotsCles from './motsCles';
import Lancement from './lancement';
import ReglageParrainage from './reglageParrainage';
import Recompenses from './recompenses';
import PersonnagesAdmin from './personnagesAdmin';
import CouleursCrayons from './couleursCrayons';
import { ChessQueen } from 'lucide-react';

const ONGLETS = [
  { cle: 'demandes', couleur: 'lime', label: 'Demandes', icone: Inbox, roles: ['admin'] },
  { cle: 'reglages', couleur: 'framboise', label: 'Réglages', icone: Settings, roles: ['admin'] },
  { cle: 'signalements', couleur: 'mauve', label: 'Contenu signalé', icone: Flag, roles: ['admin', 'modo'] },
  { cle: 'personnages', couleur: 'turquoise', label: 'Personnages', icone: ChessQueen, roles: ['admin', 'modo'] },
  { cle: 'moderation', couleur: 'violet', label: 'Modération', icone: ShieldAlert, roles: ['admin', 'modo'] },
  { cle: 'motscles', couleur: 'lime', label: 'Mots-clefs', icone: Tags, roles: ['admin', 'modo'] },
  { cle: 'titres', couleur: 'framboise', label: 'Titres', icone: Tag, roles: ['admin'] },
  { cle: 'membres', couleur: 'mauve', label: 'Postes', icone: Users, roles: ['admin', 'modo'] },
  { cle: 'activites', couleur: 'violet', label: 'Activités', icone: Sparkles, roles: ['admin', 'modo', 'cheffe', 'menestrel'] },
  { cle: 'validation', couleur: 'lime', label: 'Validation des bingos', icone: ClipboardCheck, roles: ['admin', 'modo'] },
  { cle: 'missives', couleur: 'parchemin', label: 'Missives', icone: ScrollText, roles: ['admin', 'modo'] },
  { cle: 'lancement', couleur: 'turquoise', label: 'Lancement', icone: Rocket, roles: ['admin'] },
  { cle: 'recompenses', couleur: 'violet', label: 'Récompenses', icone: Award, roles: ['admin'] },
  { cle: 'tomes', couleur: 'mauve', label: 'Tomes et livres', icone: BookOpen, roles: ['admin'] },
  { cle: 'crayons', couleur: 'lime', label: 'Pastilles des crayons', icone: Palette, roles: ['admin'] },
];

// Regroupées sous le bouton Activités.
const ACTIVITES = [
  { cle: 'defis', label: 'Épreuves', aide: 'Créer et gérer les épreuves', icone: Trophy, roles: ['admin', 'modo', 'cheffe', 'menestrel'] },
  { cle: 'bingos', label: 'Bingos', aide: 'Créer et gérer les bingos', icone: Grid3x3, roles: ['admin', 'menestrel'] },
  { cle: 'aventures', label: 'Aventures', aide: 'Expéditions, épopées et prophéties', icone: Compass, roles: ['admin'] },
];

export default function EspaceAdmin({ role, monId }) {
  const onglets = ONGLETS.filter((o) => o.roles.includes(role) && (o.cle !== 'activites' || ACTIVITES.some((a) => a.roles.includes(role))));
  const activites = ACTIVITES.filter((a) => a.roles.includes(role));
  const [actif, setActif] = useState(onglets[0]?.cle);
  const [activite, setActivite] = useState(activites.length === 1 ? activites[0].cle : null);

  useEffect(() => {
    window.scrollTo({ top: 0, left: 0, behavior: 'instant' });
    const o = new URLSearchParams(window.location.search).get('onglet');
    if (activites.some((x) => x.cle === o)) { setActif('activites'); setActivite(o); }
    else if (onglets.some((x) => x.cle === o)) setActif(o);
  }, []);

  function choisirOnglet(cle) {
    setActif(cle);
    if (cle === 'activites') setActivite(activites.length === 1 ? activites[0].cle : null);
  }

  const [aTraiter, setATraiter] = useState({});
  useEffect(() => {
    const verifier = () => fetch('/api/notifications').then((r) => (r.ok ? r.json() : null))
      .then((d) => d && setATraiter({
        demandes: d.demandes, signalements: d.signales, motscles: d.mots_cles_signales, personnages: d.personnages_signales,
        validation: d.validation, missives: d.missives_attente, lancement: d.inscriptions, crayons: d.douteuses,
      })).catch(() => {});
    verifier();
    window.addEventListener('kromadex-lu', verifier);
    return () => window.removeEventListener('kromadex-lu', verifier);
  }, []);

  return (
    <>
      {onglets.length > 1 && (
        <div style={{
          display: 'grid', gridTemplateColumns: `repeat(${Math.min(3, onglets.length)}, minmax(0, 1fr))`, gap: '6px',
          marginBottom: 'var(--espace-3)',
        }}>
          {onglets.map(({ cle, couleur, label, icone: Icone }) => (
            <button key={cle} type="button" onClick={() => choisirOnglet(cle)} className={`btn admin-tuile admin-${couleur}${actif === cle ? ' contour-actif' : ''}`}
              aria-label={aTraiter[cle] > 0 ? `${label}, ${aTraiter[cle]} à traiter` : undefined}
              style={{
                position: 'relative',
                display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', gap: '2px',
                minHeight: '54px', padding: '6px 4px', fontSize: '0.78rem', lineHeight: 1.2, minWidth: 0, overflowWrap: 'normal', wordBreak: 'normal', hyphens: 'manual',
              }}>
              <Icone size={18} /> {label}
              {aTraiter[cle] > 0 && <span className="pastille" aria-hidden="true" style={{ position: 'absolute', top: 6, right: 6 }} />}
            </button>
          ))}
        </div>
      )}

      <div className={`zone-c-${onglets.find((o) => o.cle === actif)?.couleur || 'turquoise'}`}>
      {actif === 'demandes' && <Demandes />}
      {actif === 'membres' && <Membres role={role} />}
      {actif === 'moderation' && <Moderation role={role} monId={monId} />}
      {actif === 'activites' && !activite && (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
          {activites.map(({ cle, label, aide, icone: Icone }) => (
            <button key={cle} type="button" onClick={() => setActivite(cle)} className="carte"
              style={{ display: 'flex', alignItems: 'center', gap: '12px', minHeight: '64px', cursor: 'pointer', textAlign: 'left', width: '100%', border: '1px solid var(--bordure-carte)', color: 'inherit' }}>
              <span style={{ width: 44, height: 44, flex: '0 0 auto', borderRadius: '50%', background: 'var(--accent-doux)', display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'var(--btn)' }}>
                <Icone size={22} aria-hidden="true" />
              </span>
              <span style={{ flex: 1, minWidth: 0 }}>
                <b style={{ display: 'block' }}>{label}</b>
                <small style={{ color: 'var(--texte-secondaire)' }}>{aide}</small>
              </span>
              <ChevronRight size={20} aria-hidden="true" />
            </button>
          ))}
        </div>
      )}
      {actif === 'activites' && activite && activites.length > 1 && (
        <button type="button" className="btn alt" onClick={() => setActivite(null)}
          style={{ display: 'inline-flex', alignItems: 'center', gap: '6px', minHeight: '44px', marginBottom: 'var(--espace-3)', fontWeight: 700 }}>
          <ArrowLeft size={16} aria-hidden="true" /> Toutes les activités
        </button>
      )}
      {actif === 'activites' && activite === 'defis' && <Defis role={role} monId={monId} />}
      {actif === 'activites' && activite === 'bingos' && <Bingos role={role} />}
      {actif === 'activites' && activite === 'aventures' && <Aventures />}
      {actif === 'missives' && <Missives role={role} monId={monId} />}
      {actif === 'titres' && <Titres />}
      {actif === 'validation' && <ValidationBingos />}
      {actif === 'signalements' && <><ContenuSignale /><SignalementsEpreuves /></>}
      {actif === 'motscles' && <MotsCles />}
      {actif === 'personnages' && <PersonnagesAdmin />}
      {actif === 'lancement' && <Lancement />}
      {actif === 'reglages' && <ReglageParrainage />}
      {actif === 'recompenses' && <Recompenses />}
      {actif === 'tomes' && <TomesAdmin />}
      {actif === 'crayons' && <CouleursCrayons />}
      </div>
    </>
  );
}
