'use client';
import { useEffect, useState } from 'react';
import Link from 'next/link';
import { Avatar, BoutonJaime, imagePage, poster } from './outils';
import FicheDetail from './ficheDetail';
import { CartePublication, PublicationDetail, aimerPublication } from './publications';
import Pseudo from '@/components/Pseudo';
import { mentionActivite } from '@/lib/activitesNoms';
import { MessageCircle } from 'lucide-react';
import FichePersonnage, { PhotoPersonnage, BandeCouleurs, nbCouleurs } from '@/components/Personnage';

const quand = (d) => new Date(d).toLocaleDateString('fr-CA', { day: 'numeric', month: 'long' });

export default function FilActualites({ vue = 'fil' }) {
  const [suivis, setSuivis] = useState(false);
  const [fil, setFil] = useState([]);
  const [fin, setFin] = useState(false);
  const [charge, setCharge] = useState(false);
  const [fiche, setFiche] = useState(null);
  const [publication, setPublication] = useState(null);
  const [personnage, setPersonnage] = useState(null);

  async function charger(reinit) {
    setCharge(true);
    const avant = !reinit && fil.length ? `&avant=${encodeURIComponent(fil.at(-1).date)}` : '';
    const r = await fetch(`/api/publications?vue=${vue}${suivis ? '&suivis=1' : ''}${avant}`);
    const d = r.ok ? (await r.json()).fil || [] : [];
    setFil((l) => (reinit ? d : [...l, ...d]));
    setFin(d.length < 20);
    setCharge(false);
  }
  useEffect(() => { charger(true); }, [suivis]);

  const estPage = (s) => s === 'coloriage' || s === 'participation';
  const maj = (sorte) => (id, champs) => setFil((l) => l.map((x) => ((estPage(sorte) ? estPage(x.sorte) : x.sorte === sorte) && (sorte === 'personnage' ? x.fiche_id : x.id) === id ? { ...x, ...champs } : x)));
  async function aimerColoriage(f) {
    maj('coloriage')(f.id, { aime: !f.aime, likes: f.likes + (f.aime ? -1 : 1) });
    const r = await poster('/api/communaute', { id: f.id });
    if (r) maj('coloriage')(f.id, r);
  }
  async function aimerPersonnage(p) {
    maj('personnage')(p.fiche_id, { aime: !p.aime, likes: p.likes + (p.aime ? -1 : 1) });
    const r = await poster('/api/personnages', { like: p.fiche_id });
    if (r) maj('personnage')(p.fiche_id, r);
  }

  const puce = { flex: '0 0 auto', minHeight: '44px', borderRadius: '999px', fontSize: '0.85rem', padding: '4px 12px' };

  return (
    <>
      <div style={{ display: 'flex', gap: '6px', marginBottom: '10px' }}>
        <button type="button" className={`btn alt teinte-communaute${!suivis ? ' contour-actif' : ''}`} style={puce} onClick={() => setSuivis(false)}>Tout</button>
        <button type="button" className={`btn alt teinte-communaute${suivis ? ' contour-actif' : ''}`} style={puce} onClick={() => setSuivis(true)}>Abonnements</button>
      </div>

      <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
        {fil.map((x) => (x.sorte === 'publication'
          ? <CartePublication key={`p${x.id}`} p={x} onOuvrir={setPublication} onLike={(p) => aimerPublication(p, maj('publication'))} />
          : x.sorte === 'personnage' ? (
            <div key={`pe${x.fiche_id}`} role="button" tabIndex={0} onClick={() => setPersonnage(x.fiche_id)} onKeyDown={(e) => e.key === 'Enter' && setPersonnage(x.fiche_id)}
              style={{ cursor: 'pointer', background: 'var(--fond-carte)', border: '1px solid var(--bordure-carte)', borderRadius: 'var(--rayon-m)', padding: '10px 12px', display: 'flex', flexDirection: 'column', gap: '8px', minWidth: 0 }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '8px', minWidth: 0 }}>
                <Link href={`/membre/${x.auteur_id}`} onClick={(e) => e.stopPropagation()} aria-label="Voir le profil"><Avatar x={x} taille={28} /></Link>
                <span style={{ flex: 1, minWidth: 0 }}>
                  <small style={{ display: 'block' }}><Pseudo x={x} /></small>
                  <small style={{ color: 'var(--texte-secondaire)' }}>Couleurs d’un personnage · {quand(x.date)}</small>
                </span>
              </div>
              <div style={{ display: 'flex', gap: '10px', alignItems: 'center', minWidth: 0 }}>
                <PhotoPersonnage p={x} taille="30%" />
                <div style={{ flex: 1, minWidth: 0, display: 'flex', flexDirection: 'column', gap: '6px' }}>
                  <b style={{ overflowWrap: 'anywhere' }}>{x.nom}</b>
                  {x.univers && <small style={{ color: 'var(--texte-secondaire)', overflowWrap: 'anywhere' }}>{x.univers}</small>}
                  <BandeCouleurs codes={x.codes} />
                  <small style={{ color: 'var(--texte-secondaire)' }}>{nbCouleurs(x.codes)} couleur{nbCouleurs(x.codes) > 1 ? 's' : ''}</small>
                </div>
              </div>
              <div><BoutonJaime aime={x.aime} likes={x.likes} onClick={() => aimerPersonnage(x)} petit /></div>
            </div>
          ) : x.sorte === 'participation' ? (
            <div key={x.cle} role="button" tabIndex={0} onClick={() => setFiche(x.id)} onKeyDown={(e) => e.key === 'Enter' && setFiche(x.id)}
              style={{ cursor: 'pointer', background: 'var(--fond-carte)', border: '1px solid var(--bordure-carte)', borderRadius: 'var(--rayon-m)', padding: '10px 12px', display: 'flex', flexDirection: 'column', gap: '8px', minWidth: 0 }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '8px', minWidth: 0 }}>
                <Link href={`/membre/${x.auteur_id}`} onClick={(e) => e.stopPropagation()} aria-label="Voir le profil"><Avatar x={x} taille={28} /></Link>
                <span style={{ flex: 1, minWidth: 0 }}>
                  <small style={{ display: 'block' }}><Pseudo x={x} /></small>
                  <small style={{ color: 'var(--texte-secondaire)' }}>Participation à une activité · {quand(x.date)}</small>
                </span>
              </div>
              <b style={{ fontSize: '0.9rem', color: 'var(--btn)', overflowWrap: 'anywhere' }}>{mentionActivite(x)}</b>
              {x.img_size ? (
                <div style={{ borderRadius: 'var(--rayon-s)', overflow: 'hidden', background: 'var(--carte)', aspectRatio: '4 / 3' }}>
                  <img src={imagePage(x)} alt="" loading="lazy" style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
                </div>
              ) : null}
              {(x.title || x.tome) && <small style={{ overflowWrap: 'anywhere' }}><b>{x.title}</b>{x.tome ? `${x.title ? ' · ' : ''}${x.tome}` : ''}{x.page_no ? `, p. ${x.page_no}` : ''}</small>}
              <div style={{ display: 'flex', alignItems: 'center', gap: '4px' }}>
                <BoutonJaime aime={x.aime} likes={x.likes} onClick={() => aimerColoriage(x)} petit />
                <button type="button" onClick={(e) => { e.stopPropagation(); setFiche(x.id); }} aria-label="Voir et écrire des commentaires"
                  style={{ display: 'inline-flex', alignItems: 'center', gap: '4px', border: 'none', background: 'transparent', cursor: 'pointer', color: 'var(--texte-secondaire)', fontWeight: 700, minHeight: '44px', fontSize: '0.8rem', padding: '4px' }}>
                  <MessageCircle size={16} aria-hidden="true" /> {x.nb_commentaires || 0}
                </button>
              </div>
            </div>
          ) : (
            <div key={`c${x.id}`} role="button" tabIndex={0} onClick={() => setFiche(x.id)} onKeyDown={(e) => e.key === 'Enter' && setFiche(x.id)}
              style={{ cursor: 'pointer', background: 'var(--fond-carte)', border: '1px solid var(--bordure-carte)', borderRadius: 'var(--rayon-m)', padding: '10px 12px', display: 'flex', flexDirection: 'column', gap: '8px', minWidth: 0 }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '8px', minWidth: 0 }}>
                <Link href={`/membre/${x.auteur_id}`} onClick={(e) => e.stopPropagation()} aria-label="Voir le profil"><Avatar x={x} taille={28} /></Link>
                <span style={{ flex: 1, minWidth: 0 }}>
                  <small style={{ display: 'block' }}><Pseudo x={x} /></small>
                  <small style={{ color: 'var(--texte-secondaire)' }}>Coloriage terminé · {quand(x.date)}</small>
                </span>
              </div>
              {x.img_size ? (
                <div style={{ borderRadius: 'var(--rayon-s)', overflow: 'hidden', background: 'var(--carte)', aspectRatio: '4 / 3' }}>
                  <img src={imagePage(x)} alt="" loading="lazy" style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
                </div>
              ) : null}
              <small style={{ overflowWrap: 'anywhere' }}><b>{x.title}</b>{x.tome ? ` · ${x.tome}` : ''}{x.page_no ? `, p. ${x.page_no}` : ''}</small>
              <div><BoutonJaime aime={x.aime} likes={x.likes} onClick={() => aimerColoriage(x)} petit /></div>
            </div>
          )))}
      </div>

      {!charge && !fil.length && (
        <p style={{ color: 'var(--texte-secondaire)', textAlign: 'center' }}>
          {vue === 'participations'
            ? (suivis ? 'Les membres que tu suis n’ont encore participé à aucune activité.' : 'Aucune participation aux activités pour l’instant.')
            : suivis ? 'Les membres que tu suis n’ont encore rien publié.' : 'Rien pour l’instant. Pose une question ou partage un coloriage !'}
        </p>
      )}
      {!fin && fil.length > 0 && (
        <button type="button" className="btn alt" disabled={charge} onClick={() => charger(false)} style={{ width: '100%', marginTop: '10px', minHeight: '44px' }}>
          {charge ? 'Chargement…' : 'Voir plus'}
        </button>
      )}

      {fiche && <FicheDetail id={fiche} onFermer={() => setFiche(null)} onLike={maj('coloriage')} />}
      {personnage && <FichePersonnage id={personnage} onFermer={() => setPersonnage(null)} onLike={(id, r) => maj('personnage')(id, r)} />}
      {publication && (
        <PublicationDetail id={publication} onFermer={() => setPublication(null)} onMaj={maj('publication')}
          onRetiree={(id) => setFil((l) => l.filter((x) => !(x.sorte === 'publication' && x.id === id)))} />
      )}
    </>
  );
}
