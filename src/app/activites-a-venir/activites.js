'use client';
import { useEffect, useState } from 'react';
import Link from 'next/link';
import { ArrowLeft, AlertTriangle, CheckCircle2, ChevronRight, CalendarX, CalendarPlus, MinusCircle } from 'lucide-react';
import NotificationsAppareil from '@/components/NotificationsAppareil';
import { quand } from '@/lib/planificationTexte';
import Retour from '@/components/Retour';

const jour = (d) => new Date(`${d}T12:00:00`).toLocaleDateString('fr-CA', { day: 'numeric', month: 'long', year: 'numeric' });

export default function ActivitesAVenir({ clePublique }) {
  const [donnees, setDonnees] = useState(null);

  useEffect(() => {
    fetch('/api/planification').then((r) => (r.ok ? r.json() : null)).then(setDonnees);
  }, []);

  const [occupe, setOccupe] = useState('');
  async function ignorer(a, oui) {
    setOccupe(a.cle);
    const r = await fetch('/api/planification', { method: 'PATCH', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ cle: a.cle, ignorer: oui }) });
    const d = r.ok ? await r.json().catch(() => null) : null;
    if (d?.activites) setDonnees((x) => ({ ...x, activites: d.activites }));
    setOccupe('');
  }

  const aPlanifier = (donnees?.activites || []).filter((a) => !a.planifiee && !a.ignoree);
  const ignorees = (donnees?.activites || []).filter((a) => a.ignoree);
  const planifiees = (donnees?.activites || []).filter((a) => a.planifiee);
  const ligne = (a) => (
    <div key={a.cle} className="carte" style={{ display: 'flex', flexDirection: 'column', gap: '6px', border: a.rappel ? '2px solid var(--danger)' : undefined, marginBottom: '8px', opacity: a.ignoree ? 0.7 : 1 }}>
    <Link href={a.lien}
      style={{ display: 'flex', alignItems: 'center', gap: '10px', color: 'inherit', textDecoration: 'none' }}>
      {a.planifiee
        ? <CheckCircle2 size={22} aria-hidden="true" style={{ flex: '0 0 auto', color: 'var(--btn)' }} />
        : a.ignoree ? <MinusCircle size={22} aria-hidden="true" style={{ flex: '0 0 auto', color: 'var(--texte-secondaire)' }} />
        : <AlertTriangle size={22} aria-hidden="true" style={{ flex: '0 0 auto', color: a.rappel ? 'var(--danger)' : 'var(--texte-secondaire)' }} />}
      <span style={{ flex: 1, minWidth: 0, display: 'flex', flexDirection: 'column', gap: '2px' }}>
        <b style={{ overflowWrap: 'anywhere' }}>{a.nom}</b>
        {a.titre && <small style={{ overflowWrap: 'anywhere' }}>{a.titre}</small>}
        <small style={{ color: 'var(--texte-secondaire)' }}>Début : {jour(a.debut)} ({quand(a.jours)})</small>
        {a.rappel && <small style={{ color: 'var(--danger)', fontWeight: 700 }}>{a.texte}</small>}
      </span>
      <ChevronRight size={20} aria-hidden="true" style={{ flex: '0 0 auto' }} />
    </Link>
    {!a.planifiee && (
      <button type="button" className="btn alt" disabled={occupe === a.cle} onClick={() => ignorer(a, !a.ignoree)}
        style={{ alignSelf: 'flex-start', minHeight: '44px', display: 'inline-flex', alignItems: 'center', gap: '6px', fontSize: '0.88rem' }}>
        {a.ignoree ? <><CalendarPlus size={16} aria-hidden="true" /> Remettre à planifier</> : <><CalendarX size={16} aria-hidden="true" /> Ne pas planifier</>}
      </button>
    )}
    </div>
  );

  return (
    <div style={{ maxWidth: 'var(--largeur-max)', margin: '0 auto', padding: 'var(--espace-3)' }}>
      <div style={{ display: 'flex', alignItems: 'center', gap: '10px', marginBottom: 'var(--espace-3)' }}>
        <Retour href="/profil" className="btn alt" aria-label="Retour au profil" style={{ display: 'inline-flex', alignItems: 'center' }}>
          <ArrowLeft size={16} aria-hidden="true" />
        </Retour>
        <h2 style={{ margin: 0, fontSize: '1.2rem' }}>Activités à venir</h2>
      </div>
      <p style={{ marginTop: 0, color: 'var(--texte-secondaire)', fontSize: '0.9rem' }}>
        Rappels : 2 semaines avant chaque mois pour l’épreuve mensuelle et les 2 bingos, 1 mois avant chaque expédition, 2 mois avant chaque épopée et avant la prophétie.
      </p>
      <div className="carte" style={{ display: 'flex', flexDirection: 'column', gap: '8px', marginBottom: 'var(--espace-3)' }}>
        <b>Rappels sur cet appareil</b>
        <NotificationsAppareil clePublique={clePublique} />
        <Link href="/parametres/notifications" style={{ color: 'inherit', fontWeight: 600, fontSize: '0.85rem', minHeight: '44px', display: 'inline-flex', alignItems: 'center' }}>Choisir mes notifications dans Paramètres</Link>
      </div>
      {!donnees && <p>Chargement…</p>}
      {aPlanifier.length > 0 && <h3 style={{ margin: '0 0 8px', fontSize: '1rem' }}>À planifier</h3>}
      {aPlanifier.map(ligne)}
      {planifiees.length > 0 && <h3 style={{ margin: '16px 0 8px', fontSize: '1rem' }}>Planifiées</h3>}
      {planifiees.map(ligne)}
      {ignorees.length > 0 && <h3 style={{ margin: '16px 0 8px', fontSize: '1rem' }}>Pas planifiées</h3>}
      {ignorees.map(ligne)}
    </div>
  );
}
