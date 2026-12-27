'use client';
import { useRef, useState } from 'react';
import { toPng } from 'html-to-image';
import { Camera } from 'lucide-react';
import { useLogoExport } from './ExportPersonnage';
import { Pastille } from './Personnage';

// Bouton « Exporter en image » de la liste de crayons à racheter :
// par marque, puis par sorte (Brush, High Gloss…), chaque numéro avec sa quantité.
// Même présentation et même téléchargement direct que l'export d'un coloriage.
export default function ExportRacheter({ crayons }) {
  const logo = useLogoExport();
  const [enExport, setEnExport] = useState(false);
  const [message, setMessage] = useState('');
  const cadre = useRef(null);
  const total = crayons.reduce((t, c) => t + (Number(c.quantite) || 1), 0);

  // { marque: { « sorte, coffret »: [crayons] } }, dans l'ordre de la liste.
  const groupes = new Map();
  for (const c of crayons) {
    const marque = c.marque || 'Autre';
    const sorte = [c.sorte, c.coffret].filter(Boolean).join(', ') || 'Autre';
    if (!groupes.has(marque)) groupes.set(marque, new Map());
    const sortes = groupes.get(marque);
    if (!sortes.has(sorte)) sortes.set(sorte, []);
    sortes.get(sorte).push(c);
  }

  async function exporter() {
    setEnExport(true); setMessage('');
    await new Promise((ok) => setTimeout(ok, 200));
    try {
      await Promise.all([...cadre.current.querySelectorAll('img')].map((i) => (i.decode ? i.decode().catch(() => {}) : null)));
      const url = await toPng(cadre.current, { cacheBust: true, pixelRatio: 2 });
      const lien = document.createElement('a');
      lien.download = 'crayons-a-racheter-kromadex.png';
      lien.href = url;
      lien.click();
      setMessage('Image téléchargée.');
    } catch (err) {
      console.error('Erreur lors de l’export :', err);
      setMessage('Impossible de créer l’image, réessaie.');
    } finally {
      setEnExport(false);
    }
  }

  return (
    <>
      <button type="button" className="btn" onClick={exporter} disabled={enExport || !crayons.length}
        style={{ minHeight: '44px', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '6px', fontWeight: 700 }}>
        <Camera size={16} aria-hidden="true" /> {enExport ? 'Export…' : 'Exporter en image'}
      </button>
      {message && <small style={{ color: 'var(--texte-secondaire)' }}>{message}</small>}
      {enExport && (
        <div aria-hidden="true" style={{ position: 'fixed', left: '-10000px', top: 0, pointerEvents: 'none' }}>
          <div ref={cadre} style={{ width: '540px', boxSizing: 'border-box', padding: '20px', background: 'var(--turquoise-pale)', color: 'var(--texte-principal)', display: 'flex', flexDirection: 'column', gap: '12px' }}>
            <div>
              <h2 style={{ margin: 0, fontSize: '1.4rem' }}>Crayons à racheter</h2>
              <div style={{ color: 'var(--texte-secondaire)', marginTop: '4px' }}>{total} crayon{total > 1 ? 's' : ''}, {new Date().toLocaleDateString('fr-CA', { day: 'numeric', month: 'long', year: 'numeric' })}</div>
            </div>
            {[...groupes].map(([marque, sortes]) => (
              <section key={marque} style={{ background: 'var(--blanc)', borderRadius: 'var(--rayon-m)', padding: '10px 12px', display: 'flex', flexDirection: 'column', gap: '10px' }}>
                <b style={{ color: 'var(--btn)', fontSize: '1.1rem' }}>{marque}</b>
                {[...sortes].map(([sorte, liste]) => (
                  <div key={sorte} style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
                    <b style={{ fontSize: '0.9rem' }}>{sorte}</b>
                    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, minmax(0, 1fr))', gap: '8px' }}>
                      {liste.map((c) => (
                        <div key={c.id} style={{ display: 'flex', alignItems: 'center', gap: '6px', minWidth: 0 }}>
                          <Pastille hex={c.hex} taille={28} />
                          <b style={{ flex: 1, minWidth: 0, overflowWrap: 'anywhere', fontSize: '0.9rem' }}>{c.code}</b>
                          <span style={{ flex: '0 0 auto', fontWeight: 800, fontSize: '0.9rem' }}>× {Number(c.quantite) || 1}</span>
                        </div>
                      ))}
                    </div>
                  </div>
                ))}
              </section>
            ))}
            <div className="pied-export" style={{ marginTop: '4px' }}>
              <img src={logo} alt="Kromadex" width={162} height={28} style={{ width: '162px', height: '28px' }} />
              <span>app.kromadex.com</span>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
