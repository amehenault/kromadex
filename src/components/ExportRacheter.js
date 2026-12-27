'use client';
import { useRef, useState } from 'react';
import { toPng } from 'html-to-image';
import { Camera } from 'lucide-react';
import { useLogoExport } from './ExportPersonnage';

// Bouton « Exporter en image » de la liste de crayons à racheter :
// par marque, puis par sorte (Brush, High Gloss…), chaque numéro avec sa quantité.
export default function ExportRacheter({ crayons }) {
  const logo = useLogoExport();
  const [enExport, setEnExport] = useState(false);
  const [message, setMessage] = useState('');
  const cadre = useRef(null);
  const total = crayons.reduce((t, c) => t + (Number(c.quantite) || 1), 0);

  // { marque: { « sorte · coffret »: [crayons] } }, dans l'ordre de la liste.
  const groupes = new Map();
  for (const c of crayons) {
    const marque = c.marque || 'Autre';
    const sorte = [c.sorte, c.coffret].filter(Boolean).join(' · ') || 'Autre';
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
      const fichier = new File([await (await fetch(url)).blob()], 'crayons-a-racheter-kromadex.png', { type: 'image/png' });
      if (navigator.canShare?.({ files: [fichier] })) {
        await navigator.share({ files: [fichier], title: 'Mes crayons à racheter' }).catch(() => {});
      } else {
        const a = document.createElement('a');
        a.download = fichier.name; a.href = url; a.click();
        setMessage('Image téléchargée.');
      }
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
        <Camera size={16} aria-hidden="true" /> {enExport ? 'Création de l’image…' : 'Exporter la liste en image'}
      </button>
      {message && <small style={{ color: 'var(--texte-secondaire)' }}>{message}</small>}
      {enExport && (
        <div aria-hidden="true" style={{ position: 'fixed', left: '-10000px', top: 0, pointerEvents: 'none' }}>
          <div ref={cadre} style={{ width: '540px', boxSizing: 'border-box', padding: '22px', background: '#FFFFFF', color: '#0B1F2A', display: 'flex', flexDirection: 'column', gap: '14px', fontFamily: 'inherit' }}>
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: '12px' }}>
              <div>
                <h2 style={{ margin: 0, fontSize: '1.4rem' }}>Crayons à racheter</h2>
                <small style={{ color: '#5A6670' }}>{total} crayon{total > 1 ? 's' : ''} · {new Date().toLocaleDateString('fr-CA', { day: 'numeric', month: 'long', year: 'numeric' })}</small>
              </div>
              <img src={logo} alt="" style={{ height: '34px', width: 'auto' }} />
            </div>
            {[...groupes].map(([marque, sortes]) => (
              <div key={marque} style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
                <h3 style={{ margin: 0, fontSize: '1.15rem', borderBottom: '2px solid #0B1F2A', paddingBottom: '2px' }}>{marque}</h3>
                {[...sortes].map(([sorte, liste]) => (
                  <div key={sorte} style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
                    <b style={{ fontSize: '0.95rem' }}>{sorte}</b>
                    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, minmax(0, 1fr))', gap: '6px' }}>
                      {liste.map((c) => (
                        <div key={c.id} style={{ display: 'flex', alignItems: 'center', gap: '6px', padding: '5px 8px', borderRadius: '10px', background: '#F4F1EC', minWidth: 0 }}>
                          <span style={{ width: '16px', height: '16px', flex: '0 0 auto', borderRadius: '50%', background: c.hex || '#DDDDDD', boxShadow: 'inset 0 0 0 1px rgb(11 31 42 / 0.2)' }} />
                          <b style={{ flex: 1, minWidth: 0, overflowWrap: 'anywhere', fontSize: '0.9rem' }}>{c.code}</b>
                          <span style={{ flex: '0 0 auto', fontWeight: 800, fontSize: '0.9rem' }}>× {Number(c.quantite) || 1}</span>
                        </div>
                      ))}
                    </div>
                  </div>
                ))}
              </div>
            ))}
          </div>
        </div>
      )}
    </>
  );
}
