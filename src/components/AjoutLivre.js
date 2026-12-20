'use client';
import { useEffect, useRef, useState } from 'react';
import { ScanBarcode, Camera } from 'lucide-react';
import Feuille from './Feuille';
import { compresserImage } from '@/lib/compressionImage';
import { isbn13 } from '@/lib/isbn';

const peutScanner = () => typeof window !== 'undefined' && 'BarcodeDetector' in window && !!navigator.mediaDevices?.getUserMedia;

// Lit le code-barres avec la caméra (navigateurs qui ont BarcodeDetector).
function Scanner({ onCode, onFermer }) {
  const video = useRef(null);
  const [erreur, setErreur] = useState('');
  useEffect(() => {
    let flux, minuterie, fini = false;
    (async () => {
      try {
        flux = await navigator.mediaDevices.getUserMedia({ video: { facingMode: 'environment' } });
        if (fini) return;
        video.current.srcObject = flux;
        await video.current.play();
        const detecteur = new window.BarcodeDetector({ formats: ['ean_13', 'isbn', 'ean_8'].filter(Boolean) });
        const lire = async () => {
          if (fini) return;
          try {
            const codes = await detecteur.detect(video.current);
            const bon = codes.map((c) => isbn13(c.rawValue)).find(Boolean);
            if (bon) { onCode(bon); return; }
          } catch { /* image pas prête */ }
          minuterie = setTimeout(lire, 250);
        };
        lire();
      } catch {
        setErreur('Caméra inaccessible. Écris les chiffres sous le code-barres.');
      }
    })();
    return () => { fini = true; clearTimeout(minuterie); flux?.getTracks().forEach((t) => t.stop()); };
  }, [onCode]);
  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
      {erreur ? <p style={{ color: 'var(--danger)', margin: 0 }}>{erreur}</p> : (
        <video ref={video} muted playsInline style={{ width: '100%', aspectRatio: '4 / 3', objectFit: 'cover', borderRadius: 'var(--rayon-m)', background: 'var(--noir)' }} />
      )}
      <button type="button" className="btn alt" onClick={onFermer} style={{ minHeight: '44px' }}>Annuler le scan</button>
    </div>
  );
}

// Ajoute un livre manquant à la base commune.
export default function AjoutLivre({ type, isbnDepart = '', titreDepart = '', onAjoute, onFermer }) {
  const [isbn, setIsbn] = useState(isbnDepart);
  const [nom, setNom] = useState(titreDepart);
  const [editeur, setEditeur] = useState('');
  const [nbPages, setNbPages] = useState('');
  const [fichier, setFichier] = useState(null);
  const [apercu, setApercu] = useState('');
  const [scan, setScan] = useState(false);
  const [scanPossible, setScanPossible] = useState(false);
  const [envoi, setEnvoi] = useState(false);
  const [erreur, setErreur] = useState('');

  useEffect(() => { setScanPossible(peutScanner()); }, []);
  useEffect(() => () => { if (apercu) URL.revokeObjectURL(apercu); }, [apercu]);

  async function choisirPhoto(e) {
    const f = e.target.files?.[0];
    if (!f) return;
    const petit = await compresserImage(f, 900).catch(() => f);
    setFichier(petit);
    setApercu(URL.createObjectURL(petit));
  }

  async function envoyer(e) {
    e.preventDefault();
    setErreur('');
    if (!isbn13(isbn)) { setErreur('Code-barres invalide : vérifie les 13 chiffres sous le code-barres.'); return; }
    if (!nom.trim()) { setErreur('Écris le titre.'); return; }
    setEnvoi(true);
    try {
      const f = new FormData();
      f.append('isbn', isbn); f.append('nom', nom); f.append('editeur', editeur); f.append('nbPages', nbPages); f.append('type', type);
      if (fichier) f.append('image', fichier, 'couverture.jpg');
      const r = await fetch('/api/tomes/communaute', { method: 'POST', body: f });
      const d = await r.json().catch(() => ({}));
      if (!r.ok) { setErreur(d.error || 'Erreur, réessaie.'); return; }
      onAjoute(d.tome);
    } catch {
      setErreur('Connexion perdue, réessaie.');
    } finally {
      setEnvoi(false);
    }
  }

  return (
    <Feuille titre="Ajouter un livre manquant" onFermer={onFermer} haute>
      <form onSubmit={envoyer} style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
        <label style={{ display: 'flex', flexDirection: 'column', gap: '4px' }}>
          <b>Code-barres (ISBN)</b>
          <input inputMode="numeric" autoComplete="off" placeholder="ex. 9782295016652" value={isbn} onChange={(e) => setIsbn(e.target.value)} />
        </label>
        {scanPossible && !scan && (
          <button type="button" className="btn alt" onClick={() => setScan(true)}
            style={{ minHeight: '44px', display: 'inline-flex', alignItems: 'center', justifyContent: 'center', gap: '6px' }}>
            <ScanBarcode size={18} aria-hidden="true" /> Scanner le code-barres
          </button>
        )}
        {scan && <Scanner onCode={(c) => { setIsbn(c); setScan(false); }} onFermer={() => setScan(false)} />}
        <label style={{ display: 'flex', flexDirection: 'column', gap: '4px' }}>
          <b>Titre</b>
          <input value={nom} maxLength={120} onChange={(e) => setNom(e.target.value)} />
        </label>
        <label style={{ display: 'flex', flexDirection: 'column', gap: '4px' }}>
          <b>Éditeur</b>
          <input value={editeur} maxLength={80} onChange={(e) => setEditeur(e.target.value)} />
        </label>
        <label style={{ display: 'flex', flexDirection: 'column', gap: '4px' }}>
          <b>Nombre de pages</b>
          <input type="number" inputMode="numeric" min={1} max={500} value={nbPages} onChange={(e) => setNbPages(e.target.value)} />
        </label>
        <label className="btn alt" style={{ minHeight: '44px', display: 'inline-flex', alignItems: 'center', justifyContent: 'center', gap: '6px', cursor: 'pointer' }}>
          <Camera size={18} aria-hidden="true" /> {fichier ? 'Changer la photo de la couverture' : 'Photo de la couverture'}
          <input type="file" accept="image/*" capture="environment" onChange={choisirPhoto} style={{ display: 'none' }} />
        </label>
        {apercu && <img src={apercu} alt="" style={{ width: '120px', aspectRatio: '3 / 4', objectFit: 'contain', alignSelf: 'center', borderRadius: 'var(--rayon-s)' }} />}
        {erreur && <p style={{ color: 'var(--danger)', margin: 0 }}>{erreur}</p>}
        <button type="submit" className="btn" disabled={envoi} style={{ minHeight: '48px' }}>
          {envoi ? 'Ajout…' : 'Ajouter au catalogue'}
        </button>
      </form>
    </Feuille>
  );
}
