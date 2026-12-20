import Link from 'next/link';

// Cadre selon la rareté : commune (couleur de la série), rare (corail), précieuse (jaune).
const CADRES = { rare: '#FFA17A', precieuse: '#FDD871' };
const MOTS = { rare: 'Rare', precieuse: 'Précieuse' };

// Carte à collectionner : numéro, image, nom, détails.
export default function CarteCollection({ href, image, icone, titre, details, numero, couleur, rarete, children }) {
  const cadre = CADRES[rarete] || couleur;
  return (
    <Link href={href} className={`carte-collection${rarete ? ' brillante' : ''}`} style={{ '--cadre': cadre }}>
      <span className="carte-collection-tete">
        <span>n° {numero}</span>
        {MOTS[rarete] && <span>{MOTS[rarete]}</span>}
      </span>
      <span className="carte-collection-image">
        {image ? <img src={image} alt="" loading="lazy" decoding="async" /> : icone}
      </span>
      <span className="carte-collection-corps">
        <b>{titre}</b>
        {details && <small>{details}</small>}
        {children}
      </span>
    </Link>
  );
}
