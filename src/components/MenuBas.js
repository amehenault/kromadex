'use client';
import { useEffect, useState } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { Trophy, Plus, User } from 'lucide-react';

export default function MenuBas({ avatar }) {
  const chemin = usePathname() || '/';
  const surDefis = chemin === '/' || chemin.startsWith('/defis') || chemin.startsWith('/communaute');
  const surProfil = chemin.startsWith('/profil');
  const [aLire, setALire] = useState(false);
  const [combats, setCombats] = useState(false);

  useEffect(() => {
    const verifier = () => fetch('/api/notifications').then((r) => (r.ok ? r.json() : null))
      .then((d) => { if (d) { setALire(d.total > 0); setCombats(d.combats?.total > 0); } }).catch(() => {});
    verifier();
    window.addEventListener('kromadex-lu', verifier);
    return () => window.removeEventListener('kromadex-lu', verifier);
  }, [chemin]);

  return (
    <nav className="menu-bas garde-contour" aria-label="Navigation principale">
      <Link href="/" aria-label={combats ? 'Épreuves, combat en attente' : 'Épreuves'} aria-current={surDefis ? 'page' : undefined}
        className={`menu-bas-lien${surDefis ? ' actif' : ''}`} style={{ position: 'relative' }}>
        <Trophy size={24} aria-hidden="true" />
        <span aria-hidden="true">Accueil</span>
        {combats && <span className="pastille pastille-coin" aria-hidden="true" />}
      </Link>
      <Link href="/pages/new" className="menu-bas-plus garde-contour" aria-label="Ajouter un coloriage">
        <Plus size={32} aria-hidden="true" />
      </Link>
      <Link href="/profil" aria-label={aLire ? 'Profil, contenu à lire' : 'Profil'} aria-current={surProfil ? 'page' : undefined}
        className={`menu-bas-lien${surProfil ? ' actif' : ''}`} style={{ position: 'relative' }}>
        {avatar
          ? <img src={avatar} alt="" width={26} height={26} style={{ borderRadius: '50%', objectFit: 'cover', border: '2px solid var(--blanc)' }} />
          : <User size={24} aria-hidden="true" />}
        <span aria-hidden="true">Profil</span>
        {aLire && <span className="pastille pastille-coin" aria-hidden="true" />}
      </Link>
    </nav>
  );
}
