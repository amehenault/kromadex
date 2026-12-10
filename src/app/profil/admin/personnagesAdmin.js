'use client';
import { useEffect, useState } from 'react';
import { Check, Merge, Trash2 } from 'lucide-react';
import { ChessQueen as IconePersonnage } from 'lucide-react';
import { envoyer, colonne, ligneCarte, champ, aide, actions, petitBtn } from './outils';
import Pseudo from '@/components/Pseudo';
import Deroulant from '@/components/Deroulant';

const RAISONS = { double: 'En double', inapproprie: 'Inapproprié' };
const imageDe = (p) => `/api/personnages/${p.id}/image?v=${new Date(p.maj_le).getTime()}`;

function Vignette({ p, taille = 56 }) {
  return (
    <span style={{ width: taille * 3 / 4, height: taille, flex: '0 0 auto', borderRadius: '8px', overflow: 'hidden', background: 'var(--carte)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
      {p?.a_image ? <img src={imageDe(p)} alt="" style={{ width: '100%', height: '100%', objectFit: 'cover', objectPosition: 'center' }} /> : <IconePersonnage size={taille / 2} aria-hidden="true" />}
    </span>
  );
}

const nomComplet = (p) => (p ? `${p.nom}${p.univers ? ` (${p.univers})` : ''}` : '');

// Personnages signalés (en double ou inappropriés), et fusion de deux personnages identiques.
export default function PersonnagesAdmin() {
  const [donnees, setDonnees] = useState(null);
  const [message, setMessage] = useState('');
  const [fusion, setFusion] = useState({ garder: '', retirer: '' });
  const [busy, setBusy] = useState(false);

  async function charger() {
    const r = await fetch('/api/personnages?vue=admin');
    if (r.ok) setDonnees(await r.json());
  }
  useEffect(() => { charger(); }, []);

  const tous = donnees?.tous || [];
  const parId = new Map(tous.map((p) => [String(p.id), p]));
  const options = [{ valeur: '', label: 'Choisir un personnage' },
    ...tous.map((p) => ({ valeur: String(p.id), label: p.nom, aide: `${p.univers ? `${p.univers} · ` : ''}${p.nb_fiches} fiche${p.nb_fiches > 1 ? 's' : ''} · ${p.nb_coloriages} coloriage${p.nb_coloriages > 1 ? 's' : ''}` }))];

  async function agir(corps, texte) {
    setBusy(true); setMessage('');
    const r = await envoyer('/api/personnages', 'POST', corps);
    setBusy(false);
    setMessage(r.ok ? texte : r.error);
    if (r.ok) { await charger(); window.dispatchEvent(new Event('kromadex-lu')); }
    return r.ok;
  }

  async function fusionner(garder, retirer) {
    const g = parId.get(String(garder)); const x = parId.get(String(retirer));
    if (!g || !x) return;
    if (!window.confirm(`Fusionner « ${nomComplet(x)} » dans « ${nomComplet(g)} » ? Les couleurs, les « J’aime » et les coloriages liés passent à « ${g.nom} », et « ${x.nom} » disparaît.`)) return;
    if (await agir({ fusionner: { garder, retirer } }, 'Personnages fusionnés.')) setFusion({ garder: '', retirer: '' });
  }

  async function supprimer(p) {
    if (!window.confirm(`Supprimer « ${nomComplet(p)} » pour tout le monde ? Les fiches de couleurs de ce personnage seront perdues (les coloriages restent).`)) return;
    agir({ supprimer_personnage: p.id }, 'Personnage supprimé.');
  }

  if (!donnees) return <p>Chargement…</p>;

  return (
    <div style={colonne}>
      <h3 style={{ margin: 0 }}>Personnages signalés</h3>
      {message && <p role="status" style={{ margin: 0, fontWeight: 700 }}>{message}</p>}
      {!donnees.signales.length && <p style={aide}>Aucun personnage signalé pour l’instant.</p>}
      {donnees.signales.map((p) => {
        const doublons = [...new Set(p.signalements.map((s) => s.doublon_de).filter(Boolean).map(String))].filter((id) => parId.has(id));
        return (
          <div key={p.id} style={ligneCarte}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '10px', minWidth: 0 }}>
              <Vignette p={p} />
              <span style={{ minWidth: 0, overflowWrap: 'anywhere' }}>
                <b>{p.nom}</b>{p.univers && <small style={{ display: 'block', color: 'var(--texte-secondaire)' }}>{p.univers}</small>}
              </span>
            </div>
            {p.signalements.map((s, i) => (
              <small key={i} style={{ overflowWrap: 'anywhere' }}>
                <b>{RAISONS[s.raison]}</b>
                {s.doublon_de && parId.has(String(s.doublon_de)) ? ` de « ${nomComplet(parId.get(String(s.doublon_de)))} »` : ''}
                {s.details ? ` : ${s.details}` : ''} · <Pseudo x={s} />
              </small>
            ))}
            {doublons.map((id) => {
              const autre = parId.get(id);
              return (
                <div key={id} style={{ display: 'flex', alignItems: 'center', gap: '8px', minWidth: 0 }}>
                  <Vignette p={autre} taille={40} />
                  <small style={{ flex: 1, minWidth: 0, overflowWrap: 'anywhere' }}>Le même que « {nomComplet(autre)} » ?</small>
                </div>
              );
            })}
            <div style={actions}>
              <button type="button" className="btn alt" style={petitBtn} disabled={busy} onClick={() => agir({ ignorer: p.id }, 'Signalement ignoré.')}>
                <Check size={16} aria-hidden="true" /> Ignorer
              </button>
              {donnees.admin && doublons.map((id) => (
                <button key={id} type="button" className="btn" style={petitBtn} disabled={busy} onClick={() => fusionner(Number(id), p.id)}>
                  <Merge size={16} aria-hidden="true" /> Fusionner dans « {parId.get(id).nom} »
                </button>
              ))}
              {donnees.admin && (
                <button type="button" className="btn alt" style={petitBtn} disabled={busy} onClick={() => setFusion({ garder: '', retirer: String(p.id) })}>
                  <Merge size={16} aria-hidden="true" /> Fusionner avec…
                </button>
              )}
              {donnees.admin && (
                <button type="button" className="btn danger" style={petitBtn} disabled={busy} onClick={() => supprimer(p)}>
                  <Trash2 size={16} aria-hidden="true" /> Supprimer
                </button>
              )}
            </div>
          </div>
        );
      })}

      {donnees.admin && (
        <>
          <h3 style={{ margin: '12px 0 0' }}>Fusionner deux personnages</h3>
          <p style={aide}>Le personnage à retirer disparaît : ses couleurs, ses « J’aime » et ses coloriages liés passent à celui que tu gardes.</p>
          <div style={ligneCarte}>
            <label style={champ}>Personnage à garder
              <Deroulant value={fusion.garder} onChange={(v) => setFusion((x) => ({ ...x, garder: v }))} titre="Personnage à garder" ariaLabel="Personnage à garder" recherche options={options} />
            </label>
            <label style={champ}>Personnage à retirer
              <Deroulant value={fusion.retirer} onChange={(v) => setFusion((x) => ({ ...x, retirer: v }))} titre="Personnage à retirer" ariaLabel="Personnage à retirer" recherche options={options} />
            </label>
            {fusion.garder && fusion.retirer && (
              <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                <Vignette p={parId.get(fusion.retirer)} taille={44} /> → <Vignette p={parId.get(fusion.garder)} taille={44} />
              </div>
            )}
            <button type="button" className="btn" style={petitBtn} disabled={busy || !fusion.garder || !fusion.retirer || fusion.garder === fusion.retirer}
              onClick={() => fusionner(Number(fusion.garder), Number(fusion.retirer))}>
              <Merge size={16} aria-hidden="true" /> Fusionner
            </button>
          </div>
        </>
      )}
    </div>
  );
}
