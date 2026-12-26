import { Loader2 } from 'lucide-react';

// S'affiche dès qu'on touche Profil, le temps que la page se prépare.
export default function Chargement() {
  return (
    <div className="contenu" style={{ display: 'grid', placeItems: 'center', minHeight: '50vh' }}>
      <Loader2 size={36} aria-label="Chargement" className="chargement-tourne" style={{ color: 'var(--couleur-principale)' }} />
    </div>
  );
}
