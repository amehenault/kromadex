'use client';
import { useEffect, useMemo, useRef, useState } from 'react';
import Link from 'next/link';
import { ArrowLeft, Crop, Trash2, X, Plus, Check, AlertTriangle, SlidersHorizontal, Eye, EyeOff, FolderInput, Copy, GripVertical, Paintbrush } from 'lucide-react';
import Feuille from '@/components/Feuille';
import { ChampCodeCouleur } from '@/components/Editor';
import VignetteTag from '@/components/VignetteTag';
import Recadrage from '@/components/Recadrage';
import { compresserImage } from '@/lib/compressionImage';
import { slugTag } from '@/lib/tags';
import Deroulant from '@/components/Deroulant';
import SignalerPersonnage from '@/components/SignalerPersonnage';
import { Combinaison } from '@/components/EnsemblesPersonnage';
import { partPossedee, TOLERANCE_MANQUANTS } from '@/lib/possession';
import { Glyph } from '@/components/SymbolPicker';
import { useGardeQuitter } from '@/components/GardeQuitter';
import { useAccord } from '@/components/Genre';
import { ajouterCouleurs, lignesDe, enGroupes, GROUPES, placer } from '@/lib/couleursPersonnage';
import { BandeCouleurs, MemoNumeros, OuLeRetrouver, symboleDans, nomColoriage, pourPersonnage, sectionsDuPersonnage } from '@/components/Personnage';

const uid = () => crypto.randomUUID();
const ligneVide = (groupe) => ({ id: uid(), label: '', num: '', hex: '', groupe });

function normaliser(codes) {
  return lignesDe(codes).map((r) => ({ id: r.id || uid(), label: r.label || '', num: r.num || '', hex: r.hex || '', groupe: r.groupe }));
}

// Couleurs rangées par groupe : utilisation (ex. « Pelage »), puis le code du crayon et le groupe.
// Le numéro du coloriage choisi s'affiche devant.
// Avec « autres » (groupe -> combinaisons), les combinaisons des autres s'affichent sous les miennes dans chaque groupe.
function Couleurs({ lignes, setLignes, coloriage, autres, onAppliquer }) {
  const setRow = (id, champs) => setLignes((l) => l.map((r) => (r.id === id ? { ...r, ...champs } : r)));
  // Quand on a changé une utilisation, la couleur se place avec celles de la même partie (sans toucher aux autres).
  const labelAuFocus = useRef('');
  const trier = (r) => { if (r.label !== labelAuFocus.current) setLignes((l) => placer(l, r.id)); };
  // Déplacer une couleur dans une autre catégorie, ou la copier pour qu'elle apparaisse aussi dans une autre.
  const [aClasser, setAClasser] = useState(null);
  const deplacerVers = (r, g) => { setLignes((l) => placer([...l.filter((x) => x.id !== r.id), { ...r, groupe: g }], r.id)); setAClasser(null); };
  const dupliquerDans = (r, g) => { const id = uid(); setLignes((l) => placer([...l, { ...r, id, groupe: g }], id)); setAClasser(null); };

  // Glisser une couleur avec la poignée (au doigt ou à la souris) pour changer son ordre dans son groupe.
  const [glisseId, setGlisseId] = useState(null);
  function debutGlisser(e, r) {
    e.preventDefault();
    e.currentTarget.setPointerCapture?.(e.pointerId);
    setGlisseId(r.id);
  }
  function glisser(e) {
    if (!glisseId) return;
    if (e.clientY < 70) window.scrollBy(0, -14);
    else if (e.clientY > window.innerHeight - 70) window.scrollBy(0, 14);
    const cible = document.elementFromPoint(e.clientX, e.clientY)?.closest('[data-ligne]')?.dataset.ligne;
    if (!cible || cible === glisseId) return;
    setLignes((l) => {
      const ia = l.findIndex((x) => x.id === glisseId);
      const ib = l.findIndex((x) => x.id === cible);
      if (ia < 0 || ib < 0 || l[ia].groupe !== l[ib].groupe) return l;
      const copie = [...l];
      const [a] = copie.splice(ia, 1);
      copie.splice(ib, 0, a);
      return copie;
    });
  }
  const finGlisser = () => setGlisseId(null);
  const retirerLigne = (r) => { if ((!r.num && !r.label) || window.confirm('Retirer cette couleur ?')) setLignes((l) => l.filter((x) => x.id !== r.id)); };
  const ajouter = (groupe) => setLignes((l) => [...l, ligneVide(groupe)]);
  const aDesAutres = (g) => (autres?.get(g) || []).length > 0;
  const vides = GROUPES.filter((g) => !lignes.some((r) => r.groupe === g) && !aDesAutres(g));

  return (
    <>
      {GROUPES.filter((g) => lignes.some((r) => r.groupe === g) || aDesAutres(g)).map((groupe) => {
        const rows = lignes.filter((r) => r.groupe === groupe);
        return (
          <section key={groupe} className="carte" style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
            {!rows.length ? <b style={{ color: 'var(--btn)', fontWeight: 800, fontSize: '1.05rem' }}>{groupe}</b> : <Deroulant titre="Changer le groupe" ariaLabel={`Groupe ${groupe} : toucher pour le changer`} value={groupe} recherche={false}
              onChange={(g) => setLignes((l) => l.map((r) => (r.groupe === groupe ? { ...r, groupe: g } : r)))}
              options={GROUPES.map((g) => ({ valeur: g, label: g }))}
              style={{ background: 'transparent', border: 'none', padding: '2px 0', margin: 0, width: 'auto', alignSelf: 'flex-start', gap: '6px',
                color: 'var(--btn)', fontWeight: 800, fontSize: '1.05rem' }} />}
            {rows.map((r, i) => {
              const sym = coloriage ? symboleDans(coloriage, r.num) : null;
              return (
                <div key={r.id} data-ligne={r.id} style={{ display: 'flex', gap: '6px', alignItems: 'flex-start', borderTop: '1px solid var(--bordure-carte)', paddingTop: '8px',
                  ...(glisseId === r.id ? { background: 'var(--accent-doux)', borderRadius: 'var(--rayon-s)', boxShadow: '0 4px 12px rgba(0,0,0,0.15)' } : {}) }}>
                  {rows.length > 1 && (
                    <button type="button" className="poignee" aria-label="Glisser pour changer l’ordre" title="Glisser pour changer l’ordre"
                      onPointerDown={(e) => debutGlisser(e, r)} onPointerMove={glisser} onPointerUp={finGlisser} onPointerCancel={finGlisser}>
                      <GripVertical size={18} aria-hidden="true" />
                    </button>
                  )}
                  {coloriage && (
                    <span title={sym ? 'Numéro dans ce coloriage' : 'Pas dans ce coloriage'} style={{
                      flex: '0 0 auto', minWidth: '34px', height: '34px', marginTop: '4px', borderRadius: 'var(--rayon-s)', display: 'inline-flex', alignItems: 'center', justifyContent: 'center',
                      border: sym ? '2px solid var(--btn)' : '1px solid var(--bordure-carte)', fontFamily: 'var(--typo-code)', fontWeight: 800,
                      color: sym ? 'inherit' : 'var(--texte-secondaire)', background: sym ? 'var(--fond-carte)' : 'transparent',
                    }}>{sym ? <Glyph v={sym} /> : '–'}</span>
                  )}
                  <div style={{ flex: 1, minWidth: 0, display: 'flex', flexDirection: 'column', gap: '4px' }}>
                    <input placeholder="Utilisation (ex: Pelage, ombre pelage)" aria-label="Utilisation de la couleur" maxLength={100}
                      value={r.label} onFocus={() => { labelAuFocus.current = r.label; }} onChange={(e) => setRow(r.id, { label: e.target.value })} onBlur={() => trier(r)} style={{ margin: 0, width: '100%' }} />
                    <ChampCodeCouleur value={r.num} hex={r.hex} label={r.label} onChange={(num, hex) => setRow(r.id, { num, hex })} />
                  </div>
                  <div className="actions-code">
                    <button type="button" className="fleche" aria-label="Changer de catégorie ou dupliquer" title="Changer de catégorie ou dupliquer" onClick={() => setAClasser(r)}><FolderInput size={15} aria-hidden="true" /></button>
                    <button type="button" className="retirer" aria-label="Retirer la couleur" onClick={() => retirerLigne(r)}><X size={14} aria-hidden="true" /></button>
                  </div>
                </div>
              );
            })}
            <button type="button" className="btn alt" onClick={() => ajouter(groupe)}
              style={{ minHeight: '44px', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '6px' }}>
              <Plus size={16} aria-hidden="true" /> Couleur
            </button>
            {aDesAutres(groupe) && (
              <div style={{ display: 'flex', flexDirection: 'column', gap: '8px', borderTop: '1px solid var(--bordure-carte)', paddingTop: '8px' }}>
                <small style={{ fontWeight: 700, color: 'var(--texte-secondaire)' }}>Combinaisons des autres</small>
                {autres.get(groupe).map(({ e, lignes: l }) => <Combinaison key={e.fiche_id} e={e} lignes={l} onAppliquer={() => onAppliquer(e.fiche_id)} />)}
              </div>
            )}
          </section>
        );
      })}
      {!lignes.length && <small style={{ color: 'var(--texte-secondaire)' }}>Choisis un groupe pour ajouter une couleur, ou lie ce personnage à une sous-catégorie d’un coloriage.</small>}
      {vides.length > 0 && (
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: '6px' }}>
          {vides.map((g) => (
            <button key={g} type="button" className="btn alt" onClick={() => ajouter(g)}
              style={{ minHeight: '40px', borderRadius: '999px', fontSize: '0.85rem', padding: '4px 12px', display: 'inline-flex', alignItems: 'center', gap: '4px' }}>
              <Plus size={14} aria-hidden="true" /> {g}
            </button>
          ))}
        </div>
      )}
      {aClasser && (
        <Feuille titre={aClasser.label || 'Cette couleur'} onFermer={() => setAClasser(null)}>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '8px', overflowY: 'auto', minHeight: 0 }}>
            <b style={{ display: 'flex', alignItems: 'center', gap: '6px' }}><FolderInput size={16} aria-hidden="true" /> Déplacer vers</b>
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: '6px' }}>
              {GROUPES.filter((g) => g !== aClasser.groupe).map((g) => (
                <button key={g} type="button" className="btn alt" onClick={() => deplacerVers(aClasser, g)} style={{ minHeight: '44px', borderRadius: '999px', padding: '4px 14px' }}>{g}</button>
              ))}
            </div>
            <b style={{ display: 'flex', alignItems: 'center', gap: '6px', marginTop: '6px' }}><Copy size={16} aria-hidden="true" /> Dupliquer dans</b>
            <small style={{ color: 'var(--texte-secondaire)' }}>La couleur reste dans {aClasser.groupe} et apparaît aussi dans la catégorie choisie.</small>
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: '6px' }}>
              {GROUPES.filter((g) => g !== aClasser.groupe).map((g) => (
                <button key={g} type="button" className="btn alt" onClick={() => dupliquerDans(aClasser, g)} style={{ minHeight: '44px', borderRadius: '999px', padding: '4px 14px' }}>{g}</button>
              ))}
            </div>
          </div>
        </Feuille>
      )}
    </>
  );
}

export default function EditeurPersonnage({ personnage, coloriages, mesColoriages = [] }) {
  const acc = useAccord();
  const [voirAutres, setVoirAutres] = useState(false);
  const [ensembles, setEnsembles] = useState(null);
  const [filtres, setFiltres] = useState(false);
  const [mesCrayons, setMesCrayons] = useState(false);
  const [crayons, setCrayons] = useState(null);

  useEffect(() => {
    if (!voirAutres || ensembles) return;
    fetch(`/api/personnages?vue=ensembles&personnage=${personnage.id}`).then((r) => (r.ok ? r.json() : {}))
      .then((d) => setEnsembles(d.ensembles || [])).catch(() => setEnsembles([]));
  }, [voirAutres, ensembles, personnage.id]);
  useEffect(() => {
    if (!mesCrayons || crayons) return;
    fetch('/api/mes-crayons').then((r) => (r.ok ? r.json() : {})).then((d) => setCrayons((d.crayons || []).filter((c) => c.code))).catch(() => setCrayons([]));
  }, [mesCrayons, crayons]);

  // Combinaisons des autres, par groupe ; avec le filtre, seulement celles faites à 95 % ou plus avec mes crayons.
  const autres = useMemo(() => {
    if (!voirAutres || !ensembles) return null;
    const parGroupe = new Map();
    for (const e of ensembles) {
      const toutes = lignesDe(e.codes).filter((r) => r.num || r.label);
      for (const g of GROUPES) {
        const l = toutes.filter((r) => r.groupe === g);
        if (!l.length) continue;
        if (mesCrayons) {
          const part = crayons ? partPossedee([{ rows: l }], crayons) : null;
          if (part === null || part < 1 - TOLERANCE_MANQUANTS) continue;
        }
        parGroupe.set(g, [...(parGroupe.get(g) || []), { e, lignes: l }]);
      }
    }
    return parGroupe;
  }, [voirAutres, ensembles, mesCrayons, crayons]);
  const [f, setF] = useState({ nom: personnage.nom, univers: personnage.univers || '', partagee: personnage.partagee });
  const [lignes, setLignes] = useState(() => normaliser(personnage.codes));
  const [coloriage, setColoriage] = useState(null);
  const [aAppliquer, setAAppliquer] = useState(null);
  const [busy, setBusy] = useState(false);
  const [erreur, setErreur] = useState('');
  const [enregistre, setEnregistre] = useState(false);

  // Image du personnage : touchée pour en choisir une, recadrable ; sans image choisie, le dernier coloriage publié.
  const [image, setImage] = useState(null);
  const [retirerImage, setRetirerImage] = useState(false);
  const [apercu, setApercu] = useState(null);
  const [aRecadrer, setARecadrer] = useState(null);
  const [photoOrigine, setPhotoOrigine] = useState(null);
  const imageConfirmee = useRef(false);
  function confirmerImage() {
    if (imageConfirmee.current) return true;
    imageConfirmee.current = window.confirm(`Es-tu ${acc('sûre', 'sûr')} de vouloir changer l’image ? Tous les utilisateurs verront ces modifications.`);
    return imageConfirmee.current;
  }
  async function choisirPhoto(e) {
    const x = e.target.files[0]; e.target.value = ''; if (!x || !confirmerImage()) return;
    setARecadrer(await compresserImage(x, 1400, 0.82));
  }
  function recadree(b) {
    if (aRecadrer instanceof Blob) setPhotoOrigine(aRecadrer);
    setARecadrer(null);
    setImage(b); setApercu(URL.createObjectURL(b)); setRetirerImage(false);
  }
  const sourceRecadrage = photoOrigine || apercu || (personnage.a_image && !retirerImage ? `/api/personnages/${personnage.id}/image?t=${Date.now()}` : null);
  const aImagePropre = Boolean(image) || (personnage.image_propre && !retirerImage);

  const etat = JSON.stringify({ f, lignes, image: Boolean(image), retirerImage });
  const [depart, setDepart] = useState(etat);
  const { liberer } = useGardeQuitter(etat !== depart, `Es-tu ${acc('sûre', 'sûr')} de vouloir quitter ? Tes changements ne sont pas enregistrés.`);


  const choisi = pourPersonnage(coloriages.find((c) => String(c.id) === String(coloriage)), personnage.id);


  // Copie les couleurs d'un coloriage lié (sans les numéros, qui changent d'une page à l'autre),
  // seulement celles qui ont une utilisation.
  function importer(id) {
    const c = coloriages.find((x) => String(x.id) === String(id));
    if (!c) return;
    const nouvelles = sectionsDuPersonnage(c, personnage.id).flatMap((g) => g.rows || []);
    const pleines = lignes.filter((r) => r.num || r.label);
    const { lignes: toutes, ajoutees } = ajouterCouleurs(pleines, nouvelles, uid);
    if (!ajoutees) { window.alert('Aucune nouvelle couleur avec une utilisation dans ce coloriage.'); return; }
    setLignes(toutes);
  }

  async function enregistrer() {
    if (!f.nom.trim()) return;
    setBusy(true); setErreur(''); setEnregistre(false);
    const fd = new FormData();
    fd.append('id', String(personnage.id));
    fd.append('nom', f.nom);
    fd.append('univers', f.univers);
    fd.append('partagee', f.partagee ? '1' : '0');
    fd.append('codes', JSON.stringify(enGroupes(lignes)));
    if (image) fd.append('image', image, 'image.jpg');
    if (retirerImage) fd.append('retirer_image', '1');
    const r = await fetch('/api/personnages', { method: 'POST', body: fd });
    const d = await r.json().catch(() => ({}));
    setBusy(false);
    if (!r.ok) { setErreur(d.error || `Erreur ${r.status}`); return false; }
    setDepart(etat); setEnregistre(true);
    return true;
  }

  // Ouvre le coloriage choisi (ou un nouveau) avec la combinaison ; mes changements sont enregistrés avant.
  async function appliquerA(pageId) {
    const fiche = aAppliquer;
    setAAppliquer(null);
    if (etat !== depart && !(await enregistrer())) return;
    liberer();
    window.location.href = `/pages/${pageId || 'new'}?combinaison=${encodeURIComponent(fiche)}&personnage=${personnage.id}`;
  }

  async function supprimer() {
    if (!window.confirm(`Retirer ${f.nom || 'ce personnage'} de tes personnages ? Tes couleurs et tes liens vers tes coloriages seront retirés (les coloriages restent).`)) return;
    const r = await fetch('/api/personnages', { method: 'DELETE', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ id: personnage.id }) });
    if (r.ok) { liberer(); window.location.href = '/profil/personnages'; } else setErreur('Suppression impossible.');
  }


  const messages = (
    <>
      {enregistre && (
        <div role="status" style={{ display: 'flex', alignItems: 'center', gap: '8px', background: 'var(--accent-doux)', padding: '10px 14px', borderRadius: 'var(--rayon-m)', fontWeight: 700 }}>
          <Check size={18} aria-hidden="true" /> Personnage enregistré
        </div>
      )}
      {erreur && (
        <div role="alert" style={{ display: 'flex', alignItems: 'center', gap: '8px', background: '#FCD6E2', color: 'var(--danger)', padding: '10px 14px', borderRadius: 'var(--rayon-m)', fontWeight: 700 }}>
          <AlertTriangle size={16} aria-hidden="true" /> {erreur}
        </div>
      )}
    </>
  );
  const boutonEnregistrer = (
    <button type="button" className="btn btn-save" onClick={enregistrer} disabled={busy || !f.nom.trim()} style={{ flex: 1, minHeight: '48px' }}>
      {busy ? 'Enregistrement…' : 'Enregistrer'}
    </button>
  );

  return (
    <div style={{ maxWidth: 'var(--largeur-max)', margin: '0 auto', padding: 'var(--espace-3)', display: 'flex', flexDirection: 'column', gap: '12px' }}>
      <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
        <Link href="/profil/personnages" className="btn alt" aria-label="Retour à mes personnages" style={{ display: 'inline-flex', alignItems: 'center' }}>
          <ArrowLeft size={16} aria-hidden="true" />
        </Link>
        <h2 style={{ margin: 0, fontSize: '1.2rem', flex: 1, minWidth: 0, overflowWrap: 'anywhere' }}>{f.nom || 'Personnage'}</h2>
      </div>
      <div style={{ display: 'flex' }}>{boutonEnregistrer}</div>
      {messages}

      <div style={{ display: 'flex', gap: '12px', alignItems: 'flex-start' }}>
        <div style={{ width: '40%', flex: '0 0 auto', display: 'flex', flexDirection: 'column', gap: '6px' }}>
          <label aria-label="Changer l’image du personnage" style={{ cursor: 'pointer', display: 'block' }}>
            {apercu
              ? <img src={apercu} alt="" style={{ width: '100%', aspectRatio: '3 / 4', objectFit: 'cover', borderRadius: 'var(--rayon-m)', display: 'block' }} />
              : <VignetteTag tag={retirerImage ? { ...personnage, a_image: personnage.a_image_coloriage } : personnage} key={retirerImage ? 'sans' : 'avec'} />}
            <input type="file" accept="image/*" hidden onChange={choisirPhoto} />
          </label>
          {(sourceRecadrage || aImagePropre) && (
            <div style={{ display: 'flex', gap: '6px' }}>
              {sourceRecadrage && (
                <button type="button" className="btn alt" aria-label="Recadrer" onClick={() => confirmerImage() && setARecadrer(sourceRecadrage)} style={{ flex: 1, minHeight: '44px' }}>
                  <Crop size={16} aria-hidden="true" />
                </button>
              )}
              {aImagePropre && (
                <button type="button" className="btn alt" aria-label="Retirer l’image choisie"
                  onClick={() => { if (!confirmerImage()) return; setImage(null); setApercu(null); setPhotoOrigine(null); setRetirerImage(true); }} style={{ flex: 1, minHeight: '44px' }}>
                  <Trash2 size={16} aria-hidden="true" />
                </button>
              )}
            </div>
          )}
          <Link href={`/tag/${slugTag(personnage.nom)}`} className="btn alt" style={{ minHeight: '44px', fontSize: '0.85rem' }}>Voir la galerie</Link>
        </div>
        <div style={{ flex: 1, minWidth: 0, display: 'flex', flexDirection: 'column', gap: '8px' }}>
          {personnage.peutRenommer ? (
            <>
              <label>Nom *
                <input required maxLength={80} value={f.nom} onChange={(e) => setF({ ...f, nom: e.target.value })} style={{ width: '100%' }} />
              </label>
              <label>Univers ou série
                <input maxLength={80} placeholder="ex. Contes de fées" value={f.univers} onChange={(e) => setF({ ...f, univers: e.target.value })} style={{ width: '100%' }} />
              </label>
            </>
          ) : (
            <>
              {f.univers && <small style={{ color: 'var(--texte-secondaire)', overflowWrap: 'anywhere' }}>{f.univers}</small>}
              <small style={{ color: 'var(--texte-secondaire)' }}>Ce personnage est commun à tous : seule la personne qui l’a créé peut changer son nom.</small>
            </>
          )}
          <label style={{ display: 'flex', alignItems: 'flex-start', gap: '8px', cursor: 'pointer', fontWeight: 700 }}>
            <input type="checkbox" checked={f.partagee} onChange={(e) => setF({ ...f, partagee: e.target.checked })} style={{ width: '22px', height: '22px', margin: 0, flex: '0 0 auto' }} />
            <span style={{ minWidth: 0 }}>Partager dans la communauté
              <small style={{ display: 'block', fontWeight: 400, color: 'var(--texte-secondaire)' }}>Ta combinaison de couleurs apparaît dans le fil d’actualités et dans Personnages.</small>
            </span>
          </label>
        </div>
      </div>

      <BandeCouleurs codes={enGroupes(lignes)} />
      <MemoNumeros coloriages={coloriages} valeur={coloriage} onChange={setColoriage} />

      {coloriages.length > 0 && (
        <Deroulant titre="Importer les couleurs d’un coloriage" placeholder="Importer les couleurs d’un coloriage lié" value=""
          onChange={importer} options={coloriages.map((c) => ({ valeur: c.id, label: nomColoriage(c), aide: c.title }))} />
      )}

      <h3 style={{ margin: '4px 0 0' }}>Couleurs</h3>
      <div style={{ display: 'flex', gap: '8px' }}>
        <button type="button" className={voirAutres ? 'btn' : 'btn alt'} aria-pressed={voirAutres} onClick={() => setVoirAutres((v) => !v)}
          style={{ flex: 1, minHeight: '44px', fontWeight: 700, display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '6px' }}>
          {voirAutres ? <EyeOff size={16} aria-hidden="true" /> : <Eye size={16} aria-hidden="true" />}
          {voirAutres ? 'Cacher le code des autres' : 'Voir le code des autres utilisateurs'}
        </button>
        {voirAutres && (
          <button type="button" className={filtres || mesCrayons ? 'btn' : 'btn alt'} aria-expanded={filtres} onClick={() => setFiltres((x) => !x)}
            style={{ minHeight: '44px', display: 'inline-flex', alignItems: 'center', gap: '6px', flex: '0 0 auto', padding: '4px 12px' }}>
            <SlidersHorizontal size={16} aria-hidden="true" /> Filtre{mesCrayons ? ' (1)' : ''}
          </button>
        )}
      </div>
      {voirAutres && filtres && (
        <div className="carte">
          <label style={{ display: 'flex', alignItems: 'flex-start', gap: '10px', cursor: 'pointer', fontWeight: 700 }}>
            <input type="checkbox" checked={mesCrayons} onChange={(e) => setMesCrayons(e.target.checked)} style={{ width: '22px', height: '22px', margin: 0, flex: '0 0 auto' }} />
            <span style={{ minWidth: 0 }}>Utiliser mes crayons uniquement
              <small style={{ display: 'block', fontWeight: 400, color: 'var(--texte-secondaire)' }}>Montre seulement les combinaisons faites avec tes crayons (jusqu’à 5 % de couleurs manquantes acceptées).</small>
            </span>
          </label>
        </div>
      )}
      {voirAutres && ensembles === null && <small>Chargement du code des autres…</small>}
      {voirAutres && mesCrayons && crayons && !crayons.length && <small style={{ color: 'var(--texte-secondaire)' }}>Ajoute tes coffrets dans tes Collections (onglet Crayons) pour utiliser ce filtre.</small>}
      {voirAutres && autres && !autres.size && <small style={{ color: 'var(--texte-secondaire)' }}>{mesCrayons ? 'Aucune combinaison des autres avec tes crayons.' : 'Personne d’autre n’a encore partagé ses couleurs pour ce personnage.'}</small>}
      <Couleurs lignes={lignes} setLignes={setLignes} coloriage={choisi} autres={autres} onAppliquer={setAAppliquer} />
      {lignes.some((r) => r.num) && (
        <button type="button" className="btn alt" onClick={() => setAAppliquer('moi')}
          style={{ minHeight: '44px', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '6px' }}>
          <Paintbrush size={16} aria-hidden="true" /> Appliquer mes couleurs à un coloriage
        </button>
      )}
      {aAppliquer && (
        <Feuille titre="Appliquer à un coloriage" onFermer={() => setAAppliquer(null)}>
          <button type="button" className="btn" onClick={() => appliquerA(null)}
            style={{ minHeight: '48px', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '6px' }}>
            <Plus size={16} aria-hidden="true" /> Nouveau coloriage
          </button>
          {mesColoriages.length > 0 && (
            <Deroulant titre="Mes coloriages" placeholder="Choisir un de mes coloriages" value="" recherche
              onChange={(id) => appliquerA(id)} options={mesColoriages.map((c) => ({ valeur: c.id, label: nomColoriage(c), aide: c.title }))} />
          )}
        </Feuille>
      )}

      <OuLeRetrouver coloriages={coloriages} liens />
      {!coloriages.length && <small style={{ color: 'var(--texte-secondaire)' }}>Pour lier ce personnage, ouvre un coloriage et touche « Lier un personnage ».</small>}

      {messages}
      <div style={{ display: 'flex', gap: '8px', marginTop: '6px' }}>
        <button type="button" className="btn danger" onClick={supprimer} style={{ minHeight: '48px' }}>Retirer</button>
        {boutonEnregistrer}
      </div>

      <SignalerPersonnage personnage={personnage} />

      {aRecadrer && (
        <Recadrage source={aRecadrer} onValider={recadree} onFermer={() => setARecadrer(null)}
          aide="Glisse la photo et pince pour zoomer. Tout ce qui est dans le cadre sera l’image du personnage." />
      )}

    </div>
  );
}
