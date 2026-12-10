'use client';
import { useState } from 'react';
import Link from 'next/link';
import { ArrowLeft, Crop, X, Plus, Check, AlertTriangle, Trash2 } from 'lucide-react';
import { ChampCodeCouleur } from '@/components/Editor';
import Recadrage from '@/components/Recadrage';
import Deroulant from '@/components/Deroulant';
import { Glyph } from '@/components/SymbolPicker';
import { useGardeQuitter } from '@/components/GardeQuitter';
import { useAccord } from '@/components/Genre';
import { compresserImage } from '@/lib/compressionImage';
import { SECTIONS_PROPOSEES, rangerCouleurs, utilisationSansSection } from '@/lib/sectionsPersonnage';
import { BandeCouleurs, MemoNumeros, OuLeRetrouver, symboleDans, imagePersonnage, nomColoriage, pourPersonnage, sectionsDuPersonnage } from '@/components/Personnage';

const uid = () => crypto.randomUUID();
const ligneVide = () => ({ id: uid(), label: '', num: '', hex: '' });
const sectionVide = (name = '') => ({ id: uid(), name, rows: [ligneVide()] });
const DEPART = ['Peau', 'Cheveux', 'Yeux', 'Vêtements'];

function normaliser(codes) {
  if (!Array.isArray(codes) || !codes.length) return DEPART.map(sectionVide);
  return codes.map((g) => ({ id: g.id || uid(), name: g.name || '', rows: (g.rows || []).map((r) => ({ id: r.id || uid(), label: utilisationSansSection(r.label, g.name), num: r.num || '', hex: r.hex || '' })) }));
}

const AUTRE_NOM = '__autre';

// Nom d'une section : choisi dans la liste, ou écrit à la main avec « Autre nom… ».
function NomSection({ valeur, onChange }) {
  const [libre, setLibre] = useState(!valeur);
  if (libre) {
    return (
      <input autoFocus={Boolean(valeur)} placeholder="Nom de la section (ex: Cape)" aria-label="Nom de la section" maxLength={60}
        value={valeur} onChange={(e) => onChange(e.target.value)} onBlur={() => valeur.trim() && setLibre(false)}
        style={{ flex: 1, minWidth: 0, fontWeight: 700, margin: 0 }} />
    );
  }
  const options = [...SECTIONS_PROPOSEES, 'Autres'].map((n) => ({ valeur: n, label: n }));
  if (valeur && !options.some((o) => o.valeur === valeur)) options.unshift({ valeur, label: valeur });
  options.push({ valeur: AUTRE_NOM, label: 'Autre nom…' });
  return (
    <div style={{ flex: 1, minWidth: 0 }}>
      <Deroulant titre="Nom de la section" ariaLabel="Nom de la section" value={valeur} recherche={false}
        onChange={(v) => (v === AUTRE_NOM ? setLibre(true) : onChange(v))} options={options} />
    </div>
  );
}

function Section({ g, maj, retirer, coloriage }) {
  const setRow = (id, champs) => maj({ ...g, rows: g.rows.map((r) => (r.id === id ? { ...r, ...champs } : r)) });
  const deplacer = (de, vers) => {
    if (vers < 0 || vers >= g.rows.length) return;
    const rows = [...g.rows]; const [x] = rows.splice(de, 1); rows.splice(vers, 0, x);
    maj({ ...g, rows });
  };
  const retirerLigne = (r) => { if ((!r.num && !r.label) || window.confirm('Retirer cette couleur ?')) maj({ ...g, rows: g.rows.filter((x) => x.id !== r.id) }); };

  return (
    <section className="carte" style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
      <div style={{ display: 'flex', gap: '6px', alignItems: 'center' }}>
        <NomSection valeur={g.name} onChange={(name) => maj({ ...g, name })} />
        <button type="button" className="retirer" aria-label="Retirer la section" onClick={retirer}><X size={14} aria-hidden="true" /></button>
      </div>
      {g.rows.map((r, i) => {
        const sym = coloriage ? symboleDans(coloriage, r.num) : null;
        return (
          <div key={r.id} style={{ display: 'flex', gap: '6px', alignItems: 'flex-start', borderTop: i ? '1px solid var(--bordure-carte)' : 'none', paddingTop: i ? '8px' : 0 }}>
            {coloriage && (
              <span title={sym ? 'Numéro dans ce coloriage' : 'Pas dans ce coloriage'} style={{
                flex: '0 0 auto', minWidth: '34px', height: '34px', marginTop: '4px', borderRadius: 'var(--rayon-s)', display: 'inline-flex', alignItems: 'center', justifyContent: 'center',
                border: sym ? '2px solid var(--btn)' : '1px dashed var(--bordure-carte)', fontFamily: 'var(--typo-code)', fontWeight: 800,
                color: sym ? 'inherit' : 'var(--texte-secondaire)', background: sym ? 'var(--fond-carte)' : 'transparent',
              }}>{sym ? <Glyph v={sym} /> : '–'}</span>
            )}
            <div style={{ flex: 1, minWidth: 0, display: 'flex', flexDirection: 'column', gap: '4px' }}>
              <ChampCodeCouleur value={r.num} hex={r.hex} label={r.label} onChange={(num, hex) => setRow(r.id, { num, hex })} />
              <input placeholder="Utilisation (ex: Ombre, reflet)" aria-label="Utilisation de la couleur" maxLength={100}
                value={r.label} onChange={(e) => setRow(r.id, { label: e.target.value })} style={{ margin: 0, width: '100%', fontSize: '0.9rem' }} />
            </div>
            <div className="actions-code">
              <button type="button" className="fleche" disabled={i === 0} aria-label="Monter" onClick={() => deplacer(i, i - 1)}>▲</button>
              <button type="button" className="fleche" disabled={i === g.rows.length - 1} aria-label="Descendre" onClick={() => deplacer(i, i + 1)}>▼</button>
              <button type="button" className="retirer" aria-label="Retirer la couleur" onClick={() => retirerLigne(r)}><X size={14} aria-hidden="true" /></button>
            </div>
          </div>
        );
      })}
      <button type="button" className="btn alt" onClick={() => maj({ ...g, rows: [...g.rows, ligneVide()] })}
        style={{ minHeight: '44px', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '6px' }}>
        <Plus size={16} aria-hidden="true" /> Couleur
      </button>
    </section>
  );
}

export default function EditeurPersonnage({ personnage, coloriages }) {
  const acc = useAccord();
  const [f, setF] = useState({ nom: personnage.nom, univers: personnage.univers || '', partagee: personnage.partagee });
  const [sections, setSections] = useState(() => normaliser(personnage.codes));
  const [image, setImage] = useState(null);
  const [retirerImage, setRetirerImage] = useState(false);
  const [apercu, setApercu] = useState(personnage.a_image ? imagePersonnage(personnage) : null);
  const [aRecadrer, setARecadrer] = useState(null);
  const [aRonder, setARonder] = useState(null);
  const [vignette, setVignette] = useState(null);
  const [apercuRond, setApercuRond] = useState(personnage.a_image ? `/api/personnages/${personnage.id}/image?rond=1&v=${new Date(personnage.maj_le).getTime()}` : null);
  const [photoOrigine, setPhotoOrigine] = useState(null);
  const [coloriage, setColoriage] = useState(null);
  const [busy, setBusy] = useState(false);
  const [erreur, setErreur] = useState('');
  const [enregistre, setEnregistre] = useState(false);

  const etat = JSON.stringify({ f, sections, image: Boolean(image), vignette: Boolean(vignette), retirerImage });
  const [depart, setDepart] = useState(etat);
  const { liberer } = useGardeQuitter(etat !== depart, `Es-tu ${acc('sûre', 'sûr')} de vouloir quitter ? Tes changements ne sont pas enregistrés.`);

  const choisi = pourPersonnage(coloriages.find((c) => String(c.id) === String(coloriage)), personnage.id);
  const majSection = (g) => setSections((l) => l.map((x) => (x.id === g.id ? g : x)));
  const retirerSection = (g) => {
    if (g.rows.some((r) => r.num || r.label) && !window.confirm('Retirer cette section et ses couleurs ?')) return;
    setSections((l) => l.filter((x) => x.id !== g.id));
  };
  const nomsPris = new Set(sections.map((s) => s.name.trim().toLowerCase()));

  async function choisirPhoto(e) {
    const x = e.target.files[0]; e.target.value = ''; if (!x) return;
    setARecadrer(await compresserImage(x, 1400, 0.82));
  }
  function recadree(b) {
    setPhotoOrigine(aRecadrer); setARecadrer(null);
    const url = URL.createObjectURL(b);
    setImage(b); setApercu(url); setApercuRond(url); setVignette(null); setRetirerImage(false);
    setARonder(b);
  }

  // Copie les couleurs d'un coloriage lié (sans les numéros, qui changent d'une page à l'autre),
  // chacune rangée dans sa section d'après son utilisation.
  function importer(id) {
    const c = coloriages.find((x) => String(x.id) === String(id));
    if (!c) return;
    const lignes = sectionsDuPersonnage(c, personnage.id).flatMap((g) => g.rows || []);
    const pleines = sections.filter((s) => s.rows.some((r) => r.num || r.label));
    const { groupes, ajoutees } = rangerCouleurs(pleines, lignes, uid);
    if (!ajoutees) { window.alert('Toutes les couleurs de ce coloriage sont déjà dans la fiche.'); return; }
    setSections(groupes);
  }

  async function enregistrer() {
    if (!f.nom.trim()) return;
    setBusy(true); setErreur(''); setEnregistre(false);
    const fd = new FormData();
    fd.append('id', String(personnage.id));
    fd.append('nom', f.nom);
    fd.append('univers', f.univers);
    fd.append('partagee', f.partagee ? '1' : '0');
    fd.append('codes', JSON.stringify(sections));
    if (image) fd.append('image', image, 'image.jpg');
    if (vignette) fd.append('vignette', vignette, 'rond.jpg');
    if (retirerImage) fd.append('retirer_image', '1');
    const r = await fetch('/api/personnages', { method: 'POST', body: fd });
    const d = await r.json().catch(() => ({}));
    setBusy(false);
    if (!r.ok) { setErreur(d.error || `Erreur ${r.status}`); return; }
    setDepart(etat); setEnregistre(true);
  }

  async function supprimer() {
    if (!window.confirm(`Supprimer ${f.nom || 'ce personnage'} pour toujours ? Les coloriages liés ne seront pas supprimés.`)) return;
    const r = await fetch('/api/personnages', { method: 'DELETE', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ id: personnage.id }) });
    if (r.ok) { liberer(); window.location.href = '/profil/personnages'; } else setErreur('Suppression impossible.');
  }

  const vides = SECTIONS_PROPOSEES.filter((n) => !nomsPris.has(n.toLowerCase()));

  const messages = (
    <>
      {enregistre && (
        <div role="status" style={{ display: 'flex', alignItems: 'center', gap: '8px', background: 'var(--accent-doux)', padding: '10px 14px', borderRadius: 'var(--rayon-m)', fontWeight: 700 }}>
          <Check size={18} aria-hidden="true" /> Personnage enregistré
        </div>
      )}
      {erreur && (
        <div role="alert" style={{ display: 'flex', alignItems: 'center', gap: '8px', background: '#fee2e2', color: '#dc2626', padding: '10px 14px', borderRadius: 'var(--rayon-m)', fontWeight: 700 }}>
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
          <span style={{ aspectRatio: '3 / 4', borderRadius: 'var(--rayon-m)', overflow: 'hidden', background: 'var(--carte)', border: '1px solid var(--bordure-carte)', display: 'flex', alignItems: 'center', justifyContent: 'center', textAlign: 'center', fontSize: '0.8rem', color: 'var(--texte-secondaire)', padding: apercu ? 0 : '6px' }}>
            {apercu ? <img src={apercu} alt="" style={{ width: '100%', height: '100%', objectFit: 'cover' }} /> : 'Ajoute une image du personnage'}
          </span>
          <label className="btn alt" style={{ minHeight: '44px', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '0.85rem', textAlign: 'center' }}>
            {apercu ? 'Changer' : 'Choisir une photo'}<input type="file" accept="image/*" hidden onChange={choisirPhoto} />
          </label>
          {apercu && (
            <div style={{ display: 'flex', gap: '6px' }}>
              <button type="button" className="btn alt" aria-label="Recadrer" onClick={() => setARecadrer(photoOrigine || apercu)} style={{ flex: 1, minHeight: '44px' }}><Crop size={16} aria-hidden="true" /></button>
              <button type="button" className="btn alt" aria-label="Retirer la photo" onClick={() => { setImage(null); setApercu(null); setPhotoOrigine(null); setVignette(null); setApercuRond(null); setRetirerImage(true); }} style={{ flex: 1, minHeight: '44px' }}><Trash2 size={16} aria-hidden="true" /></button>
            </div>
          )}
          {apercuRond && (
            <button type="button" className="btn alt" onClick={() => setARonder(image || apercu)} aria-label="Choisir ce qu’on voit dans le rond"
              style={{ minHeight: '44px', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '6px', fontSize: '0.8rem', padding: '4px 6px' }}>
              <img src={apercuRond} alt="" style={{ width: 32, height: 32, borderRadius: '50%', objectFit: 'cover', flex: '0 0 auto' }} /> Rond
            </button>
          )}
        </div>
        <div style={{ flex: 1, minWidth: 0, display: 'flex', flexDirection: 'column', gap: '8px' }}>
          <label>Nom *
            <input required maxLength={80} value={f.nom} onChange={(e) => setF({ ...f, nom: e.target.value })} style={{ width: '100%' }} />
          </label>
          <label>Univers ou série
            <input maxLength={80} placeholder="ex: Princesses" value={f.univers} onChange={(e) => setF({ ...f, univers: e.target.value })} style={{ width: '100%' }} />
          </label>
          <label style={{ display: 'flex', alignItems: 'flex-start', gap: '8px', cursor: 'pointer', fontWeight: 700 }}>
            <input type="checkbox" checked={f.partagee} onChange={(e) => setF({ ...f, partagee: e.target.checked })} style={{ width: '22px', height: '22px', margin: 0, flex: '0 0 auto' }} />
            <span style={{ minWidth: 0 }}>Partager dans la communauté
              <small style={{ display: 'block', fontWeight: 400, color: 'var(--texte-secondaire)' }}>Ta combinaison de couleurs apparaît dans le fil d’actualités et dans Personnages.</small>
            </span>
          </label>
        </div>
      </div>

      <BandeCouleurs codes={sections} />
      <MemoNumeros coloriages={coloriages} valeur={coloriage} onChange={setColoriage} />

      {coloriages.length > 0 && (
        <Deroulant titre="Importer les couleurs d’un coloriage" placeholder="Importer les couleurs d’un coloriage lié" value=""
          onChange={importer} options={coloriages.map((c) => ({ valeur: c.id, label: nomColoriage(c), aide: c.title }))} />
      )}

      <h3 style={{ margin: '4px 0 0' }}>Couleurs</h3>
      {sections.map((g) => <Section key={g.id} g={g} maj={majSection} retirer={() => retirerSection(g)} coloriage={choisi} />)}
      <div style={{ display: 'flex', flexWrap: 'wrap', gap: '6px' }}>
        {vides.slice(0, 6).map((n) => (
          <button key={n} type="button" className="btn alt" onClick={() => setSections((l) => [...l, sectionVide(n)])}
            style={{ minHeight: '40px', borderRadius: '999px', fontSize: '0.85rem', padding: '4px 12px', display: 'inline-flex', alignItems: 'center', gap: '4px' }}>
            <Plus size={14} aria-hidden="true" /> {n}
          </button>
        ))}
        <button type="button" className="btn alt" onClick={() => setSections((l) => [...l, sectionVide()])}
          style={{ minHeight: '40px', borderRadius: '999px', fontSize: '0.85rem', padding: '4px 12px', display: 'inline-flex', alignItems: 'center', gap: '4px' }}>
          <Plus size={14} aria-hidden="true" /> Autre section
        </button>
      </div>

      <OuLeRetrouver coloriages={coloriages} liens />
      {!coloriages.length && <small style={{ color: 'var(--texte-secondaire)' }}>Pour lier ce personnage, ouvre un coloriage et touche « Lier un personnage ».</small>}

      {messages}
      <div style={{ display: 'flex', gap: '8px', marginTop: '6px' }}>
        <button type="button" className="btn danger" onClick={supprimer} style={{ minHeight: '48px' }}>Supprimer</button>
        {boutonEnregistrer}
      </div>

      {aRecadrer && <Recadrage source={aRecadrer} onValider={recadree} onFermer={() => setARecadrer(null)} />}
      {aRonder && (
        <Recadrage source={aRonder} ratio={1} coteMax={400} rond titre="Choisir le rond"
          aide="Place le visage dans le rond : c’est ce qu’on verra quand tu lies le personnage. Glisse la photo et pince pour zoomer."
          onValider={(b) => { setVignette(b); setApercuRond(URL.createObjectURL(b)); setARonder(null); }} onFermer={() => setARonder(null)} />
      )}
    </div>
  );
}
