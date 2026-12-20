'use client';
import { useEffect, useState } from 'react';
import { Flag } from 'lucide-react';
import Feuille from './Feuille';
import Deroulant from './Deroulant';
import TexteErreur from './TexteErreur';

// Signaler un personnage commun : en double (avec lequel) ou inapproprié. L'équipe d'admin est prévenue.
export default function SignalerPersonnage({ personnage }) {
  const [ouvert, setOuvert] = useState(false);
  const [raison, setRaison] = useState('');
  const [doublon, setDoublon] = useState('');
  const [details, setDetails] = useState('');
  const [tous, setTous] = useState([]);
  const [envoi, setEnvoi] = useState(false);
  const [erreur, setErreur] = useState('');
  const [envoye, setEnvoye] = useState(false);

  useEffect(() => {
    if (raison !== 'double' || tous.length) return;
    fetch('/api/personnages?vue=tous').then((r) => r.json()).then((d) => setTous(d.personnages || [])).catch(() => {});
  }, [raison, tous.length]);

  async function envoyer(e) {
    e.preventDefault();
    setEnvoi(true); setErreur('');
    const r = await fetch('/api/personnages', {
      method: 'POST', headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ signaler: personnage.id, raison, doublon_de: doublon || null, details }),
    });
    setEnvoi(false);
    if (r.ok) setEnvoye(true);
    else setErreur((await r.json().catch(() => ({}))).error || 'Erreur, réessaie.');
  }

  function fermer() { setOuvert(false); setEnvoye(false); setRaison(''); setDoublon(''); setDetails(''); setErreur(''); }

  const autres = tous.filter((x) => String(x.id) !== String(personnage.id))
    .map((x) => ({ valeur: String(x.id), label: x.nom, aide: x.univers || undefined }));

  return (
    <>
      <button type="button" onClick={(e) => { e.stopPropagation(); setOuvert(true); }}
        style={{
          display: 'inline-flex', alignItems: 'center', justifyContent: 'center', gap: '4px', border: 'none', background: 'transparent', cursor: 'pointer',
          color: 'var(--texte-secondaire)', fontWeight: 700, fontSize: '0.85rem', minHeight: '44px', padding: '0 6px',
        }}>
        <Flag size={16} aria-hidden="true" /> Signaler ce personnage
      </button>
      {ouvert && (
        <Feuille titre="Signaler ce personnage" onFermer={fermer}>
          {envoye ? (
            <>
              <p style={{ margin: 0 }}>Merci ! Ton signalement a été envoyé à l’équipe. Il reste anonyme.</p>
              <button type="button" className="btn" onClick={fermer} style={{ minHeight: '44px' }}>Fermer</button>
            </>
          ) : (
            <form onSubmit={envoyer} style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
              <small style={{ color: 'var(--texte-secondaire)' }}>Qu’est-ce qui ne va pas avec « {personnage.nom} » ?</small>
              {[['double', 'Il est en double'], ['inapproprie', 'Il est inapproprié']].map(([v, l]) => (
                <button key={v} type="button" role="radio" aria-checked={raison === v} onClick={() => setRaison(v)}
                  className={`btn${raison === v ? ' contour-actif' : ''}`} style={{ justifyContent: 'flex-start', textAlign: 'left', minHeight: '44px', fontSize: '0.9rem' }}>
                  {l}
                </button>
              ))}
              {raison === 'double' && (
                <label style={{ display: 'flex', flexDirection: 'column', gap: '4px', fontSize: '0.9rem', fontWeight: 600 }}>
                  C’est le même personnage que…
                  <Deroulant value={doublon} onChange={setDoublon} titre="Le même personnage que…" ariaLabel="Le même personnage que"
                    recherche options={[{ valeur: '', label: tous.length ? 'Choisir un personnage' : 'Chargement…' }, ...autres]} />
                </label>
              )}
              <label style={{ display: 'flex', flexDirection: 'column', gap: '4px', fontSize: '0.9rem', fontWeight: 600 }}>
                Précisions (facultatif)
                <textarea rows={3} maxLength={500} value={details} onChange={(e) => setDetails(e.target.value)} style={{ resize: 'vertical', font: 'inherit' }} />
              </label>
              {erreur && <small style={{ color: 'var(--danger)', fontWeight: 600 }}><TexteErreur texte={erreur} /></small>}
              <button type="submit" className="btn" disabled={!raison || envoi} style={{ minHeight: '44px', fontWeight: 700 }}>
                {envoi ? 'Envoi…' : 'Envoyer le signalement'}
              </button>
            </form>
          )}
        </Feuille>
      )}
    </>
  );
}
