// Progression en jalons : une étincelle à 4 branches par étape, allumée quand l'étape est faite.
// Au-delà de 14 étapes, on garde une barre (trop d'étincelles deviendraient illisibles).
const ETINCELLE = 'M0 -10 C1 -3 3 -1 10 0 C3 1 1 3 0 10 C-1 3 -3 1 -10 0 C-3 -1 -1 -3 0 -10Z';

export default function Jalons({ valeur, objectif }) {
  const fait = Math.max(0, Math.min(valeur, objectif));
  if (objectif > 14) {
    return (
      <div className="profil-xp-barre" style={{ flex: 1, margin: 0 }}>
        <div className="profil-xp-remplissage" style={{ width: `${Math.round((fait / objectif) * 100)}%` }} />
      </div>
    );
  }
  const taille = objectif > 7 ? 16 : 22;
  return (
    <span className="jalons" role="img" aria-label={`${fait} sur ${objectif}`} style={{ flex: 1, display: 'flex', flexWrap: 'wrap', alignItems: 'center', gap: objectif > 7 ? '3px' : '6px', minWidth: 0 }}>
      {Array.from({ length: objectif }, (_, i) => (
        <svg key={i} className={i < fait ? 'jalon jalon-fait' : 'jalon'} width={taille} height={taille} viewBox="-11 -11 22 22" aria-hidden="true"
          style={{ animationDelay: `${i * 60}ms` }}>
          <path d={ETINCELLE} />
        </svg>
      ))}
    </span>
  );
}
