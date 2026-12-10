'use client';
import { useEffect, useRef, useState } from 'react';
import { Search, Check, BookOpen, Plus, RefreshCw, ImagePlus, Hash } from 'lucide-react';
import { envoyer, colonne, ligneCarte, aide, petitBtn, champ } from './outils';
import { compresserImage } from '@/lib/compressionImage';

const NOMS_TYPES = { mystere: 'Tome', cozy: 'Cozy colo' };

export default function TomesAdmin() {
  const [tomes, setTomes] = useState(null);
  const [recherche, setRecherche] = useState('');
  const [valeurs, setValeurs] = useState({});
  const [message, setMessage] = useState('');
  const [enAttente, setEnAttente] = useState(0);
  const [vue, setVue] = useState('ajouter');

  function charger() {
    fetch('/api/tomes/admin').then((r) => (r.ok ? r.json() : null)).then((d) => {
      if (!d) return;
      setTomes(d.tomes || []);
      setEnAttente(d.enAttente || 0);
    });
  }
  useEffect(charger, []);

  async function enregistrer(t) {
    const r = await envoyer('/api/tomes/admin', 'PUT', { id: t.id, nbPages: valeurs[t.id] });
    if (!r.ok) { setMessage(r.error); return; }
    setTomes((l) => l.map((x) => (x.id === t.id ? { ...x, nb_pages: r.nb_pages, nb_pages_manuel: true } : x)));
    setValeurs((v) => { const c = { ...v }; delete c[t.id]; return c; });
    setMessage(`${t.nom} : ${r.nb_pages} ${t.type === 'mystere' ? 'coloriages enregistrés' : 'pages enregistrées'}.`);
  }

  if (!tomes) return <p>Chargement…</p>;
  const q = recherche.trim().toLowerCase();
  const liste = q ? tomes.filter((t) => (t.nom || '').toLowerCase().includes(q) || (t.collection || '').toLowerCase().includes(q)) : [];

  return (
    <div style={colonne}>
    {enAttente > 0 && <MiseAJour nb={enAttente} apres={charger} />}
    <div role="tablist" aria-label="Tomes et livres" style={{ display: 'grid', gridTemplateColumns: 'repeat(2, minmax(0, 1fr))', gap: '6px' }}>
      {[['ajouter', 'Ajouter', Plus], ['pages', 'Nb de pages', Hash]].map(([cle, label, Icone]) => (
        <button key={cle} type="button" role="tab" aria-selected={vue === cle} onClick={() => setVue(cle)} className={vue === cle ? 'btn' : 'btn alt'}
          style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '6px', minHeight: '44px', padding: '6px 4px', fontSize: '0.85rem', minWidth: 0 }}>
          <Icone size={16} aria-hidden="true" /> {label}
        </button>
      ))}
    </div>
    {vue === 'ajouter' && <AjoutTome apres={(t) => { setTomes((l) => [...l, t]); }} />}
    {vue === 'pages' && <div className="carte" style={colonne}>
      <b style={{ display: 'flex', alignItems: 'center', gap: '6px' }}><BookOpen size={18} aria-hidden="true" /> Nombre de pages</b>
      <p style={aide}>
        Cherche un tome ou un livre, change son nombre de pages et enregistre : c’est tout de suite à jour pour tout le monde,
        sans npm run db:tomes. Un nombre changé ici n’est plus écrasé par db/tomes.json.
      </p>
      <div style={{ position: 'relative', display: 'flex', alignItems: 'center' }}>
        <Search size={16} aria-hidden="true" style={{ position: 'absolute', left: '10px', color: 'var(--texte-secondaire)' }} />
        <input type="search" value={recherche} onChange={(e) => setRecherche(e.target.value)} placeholder="Nom du tome ou du livre"
          aria-label="Rechercher un tome ou un livre" style={{ width: '100%', paddingLeft: '32px' }} />
      </div>
      {message && <small>{message}</small>}
      {q && !liste.length && <p style={aide}>Aucun tome trouvé.</p>}
      {liste.slice(0, 30).map((t) => {
        const valeur = valeurs[t.id] ?? (t.nb_pages ?? '');
        const change = String(valeur) !== String(t.nb_pages ?? '');
        return (
          <div key={t.id} style={{ ...ligneCarte, flexDirection: 'row', alignItems: 'center', gap: '10px' }}>
            <span style={{ width: 40, flex: '0 0 auto', aspectRatio: '3 / 4', borderRadius: 'var(--rayon-s)', overflow: 'hidden', background: 'var(--carte)' }}>
              {t.couverture && <img src={t.couverture} alt="" style={{ width: '100%', height: '100%', objectFit: 'cover' }} />}
            </span>
            <div style={{ flex: 1, minWidth: 0 }}>
              <b style={{ display: 'block', fontSize: '0.9rem', overflowWrap: 'anywhere' }}>{t.nom}</b>
              <small style={aide}>{NOMS_TYPES[t.type] || t.type}{t.collection ? ` · ${t.collection}` : ''}{t.nb_pages_manuel ? ' · changé ici' : ''}</small>
            </div>
            <input type="number" inputMode="numeric" min={1} max={500} value={valeur} aria-label={`Nombre de pages de ${t.nom}`}
              onChange={(e) => setValeurs((v) => ({ ...v, [t.id]: e.target.value }))} style={{ width: '72px', flex: '0 0 auto' }} />
            <button type="button" className="btn" disabled={!change || !valeur} onClick={() => enregistrer(t)} aria-label={`Enregistrer le nombre de pages de ${t.nom}`}
              style={{ ...petitBtn, minWidth: '44px', justifyContent: 'center', flex: '0 0 auto' }}>
              <Check size={16} aria-hidden="true" />
            </button>
          </div>
        );
      })}
    </div>}
    </div>
  );
}

function MiseAJour({ nb, apres }) {
  const [enCours, setEnCours] = useState(false);
  const [message, setMessage] = useState('');
  async function appliquer() {
    setEnCours(true);
    const r = await envoyer('/api/tomes/admin', 'PATCH', {});
    setEnCours(false);
    if (!r.ok) { setMessage(r.error); return; }
    setMessage('Catalogue à jour.');
    apres();
  }
  return (
    <div className="carte" style={colonne}>
      <b style={{ display: 'flex', alignItems: 'center', gap: '6px' }}><RefreshCw size={18} aria-hidden="true" /> Mise à jour du catalogue</b>
      <p style={aide}>
        {nb} tome{nb > 1 ? 's' : ''} ou livre{nb > 1 ? 's' : ''} du code ne {nb > 1 ? 'sont' : 'est'} pas encore à jour dans l’appli
        (nouveaux, renommés ou nombre de pages corrigé). Ce bouton fait la même chose que npm run db:tomes.
      </p>
      <button type="button" className="btn" disabled={enCours} onClick={appliquer} style={{ ...petitBtn, justifyContent: 'center' }}>
        <RefreshCw size={16} aria-hidden="true" /> {enCours ? 'Mise à jour…' : 'Mettre le catalogue à jour'}
      </button>
      {message && <small role="status">{message}</small>}
    </div>
  );
}

function AjoutTome({ apres }) {
  const [type, setType] = useState('');
  const [nom, setNom] = useState('');
  const [nbPages, setNbPages] = useState('');
  const [auteur, setAuteur] = useState('');
  const [image, setImage] = useState(null);
  const [apercu, setApercu] = useState('');
  const [enCours, setEnCours] = useState(false);
  const [message, setMessage] = useState('');
  const [nomFichier, setNomFichier] = useState('');
  const fichierRef = useRef(null);

  async function choisirImage(e) {
    const f = e.target.files?.[0];
    if (!f) return;
    setNomFichier(f.name);
    const petite = await compresserImage(f, 1200);
    setImage(petite);
    setApercu(URL.createObjectURL(petite));
  }

  async function ajouter(e) {
    e.preventDefault();
    setEnCours(true);
    setMessage('');
    const fd = new FormData();
    fd.append('type', type);
    fd.append('nom', nom);
    fd.append('nbPages', nbPages);
    fd.append('auteur', auteur);
    if (image) fd.append('image', image, 'couverture.jpg');
    const res = await fetch('/api/tomes/admin', { method: 'POST', body: fd });
    const d = await res.json().catch(() => ({}));
    setEnCours(false);
    if (!res.ok) { setMessage(d.error || 'Erreur'); return; }
    setMessage(`${d.tome.nom} est ajouté au catalogue.`);
    setNom(''); setNbPages(''); setAuteur(''); setImage(null); setApercu(''); setNomFichier('');
    if (fichierRef.current) fichierRef.current.value = '';
    apres(d.tome);
  }

  const choix = (valeur, label) => (
    <button type="button" className={type === valeur ? 'btn' : 'btn alt'} aria-pressed={type === valeur} onClick={() => setType(valeur)}
      style={{ ...petitBtn, justifyContent: 'center', flex: 1 }}>{label}</button>
  );

  return (
    <form className="carte" style={colonne} onSubmit={ajouter}>
      <b style={{ display: 'flex', alignItems: 'center', gap: '6px' }}><Plus size={18} aria-hidden="true" /> Nouveau tome ou livre</b>
      <div role="group" aria-label="Type" style={{ display: 'flex', gap: '6px' }}>
        {choix('mystere', 'Coloriage mystère')}
        {choix('cozy', 'Cozy colo')}
      </div>
      <label style={champ}>
        Nom
        <input type="text" value={nom} onChange={(e) => setNom(e.target.value)} maxLength={120} required
          placeholder={type === 'cozy' ? 'Ex. : Cozy Woodlands' : 'Ex. : Les Grands classiques Tome 14'} />
      </label>
      <label style={champ}>
        {type === 'mystere' ? 'Nombre de coloriages' : 'Nombre de pages'}
        <input type="number" inputMode="numeric" min={1} max={500} value={nbPages} onChange={(e) => setNbPages(e.target.value)} required />
      </label>
      <label style={champ}>
        Auteur ou collection (facultatif)
        <input type="text" value={auteur} onChange={(e) => setAuteur(e.target.value)} maxLength={80}
          placeholder={type === 'cozy' ? 'Ex. : Jade Summer' : 'Ex. : Disney'} />
      </label>
      <div style={champ}>
        Couverture
        <span style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
          <span style={{ width: 56, flex: '0 0 auto', aspectRatio: '3 / 4', borderRadius: 'var(--rayon-s)', overflow: 'hidden', background: 'var(--carte)',
            display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
            {apercu ? <img src={apercu} alt="" style={{ width: '100%', height: '100%', objectFit: 'contain' }} /> : <ImagePlus size={20} aria-hidden="true" />}
          </span>
          <span style={{ display: 'flex', flexDirection: 'column', gap: '4px', minWidth: 0, flex: 1 }}>
            <button type="button" className="btn alt" onClick={() => fichierRef.current?.click()} style={{ ...petitBtn, justifyContent: 'center' }}>
              <ImagePlus size={16} aria-hidden="true" /> {apercu ? 'Changer l’image' : 'Choisir une image'}
            </button>
            <small style={{ ...aide, overflowWrap: 'anywhere', fontWeight: 400 }}>{nomFichier || 'Aucune image choisie (facultatif)'}</small>
          </span>
          <input ref={fichierRef} type="file" accept="image/jpeg,image/png,image/webp" onChange={choisirImage} hidden />
        </span>
      </div>
      <button type="submit" className="btn" disabled={enCours || !type || !nom.trim() || !nbPages}
        style={{ ...petitBtn, justifyContent: 'center' }}>
        <Plus size={16} aria-hidden="true" /> {enCours ? 'Ajout…' : 'Ajouter au catalogue'}
      </button>
      {message && <small role="status">{message}</small>}
    </form>
  );
}
