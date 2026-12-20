'use client';
import { useEffect, useState } from 'react';
import Link from 'next/link';
import { useAccord } from '@/components/Genre';
import { Compass, Shield, Sparkles, ChevronRight, Check, Backpack } from 'lucide-react';
import { TempsRestant } from '@/components/Fuseau';
import { FETES, NOMS_AVENTURES } from '@/lib/activites';
import { fondAventure } from '@/lib/fondAventure';

const ICONES = { expedition: Compass, epopee: Shield, prophetie: Sparkles };
const TEINTES = { expedition: 'teinte-expedition', epopee: 'teinte-epopee', prophetie: 'teinte-prophetie' };
const jour = (d) => new Date(`${d}T12:00:00`).toLocaleDateString('fr-CA', { day: 'numeric', month: 'long' });

export default function ListeAventures() {
  const acc = useAccord();
  const [donnees, setDonnees] = useState(null);
  const [voirTerminees, setVoirTerminees] = useState(false);

  useEffect(() => {
    fetch('/api/aventures').then((r) => (r.ok ? r.json() : null)).then((d) => setDonnees(d || { aventures: [], parchemins: 0 }));
    fetch('/api/activites-vues', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ sorte: 'aventures' }) })
      .then(() => window.dispatchEvent(new Event('kromadex-lu'))).catch(() => {});
  }, []);

  if (!donnees) return <p>Chargement…</p>;
  const { parchemins } = donnees;
  // Les aventures terminées sont cachées, sauf si on coche « Voir les aventures terminées ».
  const nbTerminees = donnees.aventures.filter((a) => a.terminee).length;
  const aventures = donnees.aventures.filter((a) => !a.terminee);
  const terminees = donnees.aventures.filter((a) => a.terminee);

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
      {parchemins > 0 && (
        <div className="carte" style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
          <span style={{ width: 44, height: 44, flex: '0 0 auto', borderRadius: '50%', background: 'var(--accent-doux)', display: 'inline-flex', alignItems: 'center', justifyContent: 'center', color: 'var(--accent-primaire)' }}>
            <Backpack size={22} aria-hidden="true" />
          </span>
          <span style={{ minWidth: 0 }}>
            <b style={{ display: 'block' }}>Mon inventaire</b>
            <b style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
              <img src="/inventaire/kromadex-parchemin.svg" alt="" aria-hidden="true" style={{ width: 20, height: 20 }} /> {parchemins} Parchemin{parchemins > 1 ? 's' : ''} du Destin
            </b>
            <small style={{ color: 'var(--texte-secondaire)' }}>Élimine une contrainte obligatoire lors d’une expédition, d’une épopée ou d’une prophétie.</small>
          </span>
        </div>
      )}
      {!aventures.length && (
        <p style={{ color: 'var(--texte-secondaire)', margin: 0 }}>
          Aucune aventure en cours. Les expéditions arrivent à chaque fête, les épopées à chaque saison et la prophétie une fois par année.
        </p>
      )}
      {[...aventures, 'bascule', ...(voirTerminees ? terminees : [])].map((a) => {
        if (a === 'bascule') {
          return nbTerminees > 0 && (
            <button key="bascule" type="button" role="switch" aria-checked={voirTerminees} onClick={() => setVoirTerminees((v) => !v)} className="interrupteur">
              <span className="interrupteur-piste" aria-hidden="true"><span className="interrupteur-bouton" /></span>
              Voir les aventures terminées ({nbTerminees})
            </button>
          );
        }
        const Icone = ICONES[a.genre];
        const fete = FETES.find((f) => f.valeur === a.fete);
        return (
          <Link key={a.id} href={`/aventures/${a.id}`} className={`carte ${TEINTES[a.genre] || ''}`}
            style={{ display: 'flex', alignItems: 'center', gap: '12px', color: 'inherit', textDecoration: 'none', opacity: a.terminee ? 0.7 : 1, background: fondAventure(a) }}>
            <span style={{ '--fond-icone': 'none', width: 44, height: 44, flex: '0 0 auto', borderRadius: '50%', background: 'var(--teinte)', display: 'inline-flex', alignItems: 'center', justifyContent: 'center', color: 'var(--teinte-texte, var(--noir))' }}>
              <Icone size={22} aria-hidden="true" />
            </span>
            <span style={{ flex: 1, minWidth: 0, display: 'flex', flexDirection: 'column', gap: '2px' }}>
              <small><span className="etiquette-teinte">{NOMS_AVENTURES[a.genre].singulier}</span>{fete ? <b style={{ marginLeft: '6px' }}>{fete.nom}</b> : null}</small>
              <b style={{ overflowWrap: 'anywhere' }}>{a.titre}</b>
              <small style={{ color: 'var(--texte-secondaire)' }}>Du {jour(a.debut)} au {jour(a.fin)}{a.terminee ? ', terminée' : ''}</small>
              {!a.terminee && <TempsRestant fin={a.fin_instant} sansFin />}
              {(a.mes_soumissions > 0 || a.inscrit) && (
                <small style={{ display: 'flex', alignItems: 'center', gap: '4px', fontWeight: 700 }}>
                  <Check size={14} aria-hidden="true" /> {a.mes_soumissions ? `${a.mes_soumissions} coloriage${a.mes_soumissions > 1 ? 's' : ''} soumis` : acc('Inscrite', 'Inscrit')}
                </small>
              )}
            </span>
            <ChevronRight size={20} aria-hidden="true" style={{ flex: '0 0 auto' }} />
          </Link>
        );
      })}
    </div>
  );
}
