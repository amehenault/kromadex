'use client';
import { useState } from 'react';
import { Bell, X } from 'lucide-react';
import NotificationsAppareil from './NotificationsAppareil';

// Bandeau de l'accueil pour les membres qui n'ont pas activé les notifications sur cet appareil.
// Le X le ferme pour de bon (enregistré dans le compte) : on ne le redemande plus.
export default function InviteNotifications({ clePublique }) {
  const [etat, setEtat] = useState(null);
  const [ferme, setFerme] = useState(false);

  function fermer() {
    setFerme(true);
    fetch('/api/user/invite-notifs', { method: 'POST' }).catch(() => {});
  }

  if (ferme || etat === 'actives' || etat === 'refusees' || etat === 'indisponible') return null;
  return (
    <div className="carte" style={{ display: etat === 'inactives' ? 'flex' : 'none', flexDirection: 'column', gap: '8px', marginBottom: 'var(--espace-3)' }}>
      <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
        <Bell size={20} aria-hidden="true" />
        <b style={{ flex: 1 }}>Ne rate plus rien</b>
        <button type="button" onClick={fermer} aria-label="Fermer et ne plus me le demander"
          style={{ background: 'none', border: 0, padding: 0, width: '44px', height: '44px', display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'inherit', cursor: 'pointer', marginRight: '-10px' }}>
          <X size={20} aria-hidden="true" />
        </button>
      </div>
      <NotificationsAppareil clePublique={clePublique} onEtat={setEtat} />
    </div>
  );
}
