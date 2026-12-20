'use client';
import { useState } from 'react';
import { Bell, X } from 'lucide-react';
import NotificationsAppareil from './NotificationsAppareil';
import { useAccord } from './Genre';

// Bandeau de l'accueil pour les membres qui n'ont pas activé les notifications sur cet appareil.
// Le X le ferme pour de bon (enregistré dans le compte) : on ne le redemande plus.
export default function InviteNotifications({ clePublique }) {
  const acc = useAccord();
  const [etat, setEtat] = useState(null);
  const [ferme, setFerme] = useState(false);

  function fermer() {
    setFerme(true);
    fetch('/api/user/invite-notifs', { method: 'POST' }).catch(() => {});
  }

  if (ferme || etat === 'actives' || etat === 'refusees' || etat === 'indisponible') return null;
  return (
    <div className="carte" style={{ display: etat === 'inactives' ? 'flex' : 'none', flexWrap: 'wrap', alignItems: 'center', gap: '8px', padding: '8px 4px 8px 14px', marginBottom: 'var(--espace-3)' }}>
      <Bell size={18} aria-hidden="true" style={{ flex: '0 0 auto' }} />
      <span style={{ flex: 1, minWidth: 0, display: 'flex', flexDirection: 'column', gap: '2px' }}>
        <b style={{ fontSize: '0.95rem' }}>Ne rate plus rien</b>
        <small style={{ color: 'var(--texte-secondaire)', lineHeight: 1.3 }}>Sois {acc('avisée', 'avisé')} dès qu’une joute commence ou qu’un verdict t’attend, pour ne jamais manquer ta chance de gagner.</small>
      </span>
      <NotificationsAppareil clePublique={clePublique} onEtat={setEtat} compact />
      <button type="button" onClick={fermer} aria-label="Fermer et ne plus me le demander"
        style={{ background: 'none', border: 0, padding: 0, width: '40px', height: '40px', display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'inherit', cursor: 'pointer' }}>
        <X size={18} aria-hidden="true" />
      </button>
    </div>
  );
}
