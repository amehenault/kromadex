import Link from 'next/link';

// Rareté d'une carte : symbole, nom et règle affichée dans la légende.
export const RARETES = {
  commune: { symbole: '●', nom: 'Commune' },
  rare: { symbole: '◆', nom: 'Rare' },
  precieuse: { symbole: '★', nom: 'Précieuse' },
};

// Couleurs de chaque série de cartes (palette Kromadex).
const SERIES = {
  coloriage: { fond: '#CDF4EA', accent: '#4BBCA1' },
  personnage: { fond: '#DDEEFC', accent: '#6CACE0' },
};

// Carte à collectionner, façon carte à échanger : nom et statistique en haut, image encadrée,
// bandeau d'infos, lignes de détails, numéro et symbole de rareté en bas.
export default function CarteCollection({ href, serie = 'coloriage', nom, stat, image, icone, visuel, bandeau, lignes = [], numero, total, rarete = 'commune', texte }) {
  const s = SERIES[serie] || SERIES.coloriage;
  const r = RARETES[rarete] || RARETES.commune;
  return (
    <Link href={href} className={`carte-collection rarete-${rarete}`} style={{ '--serie-fond': s.fond, '--serie-accent': s.accent }}
      aria-label={`${nom}, carte ${numero} sur ${total}, ${r.nom}`}>
      <span className="cc-interieur">
        <span className="cc-tete">
          <b className="cc-nom">{nom}</b>
          {stat && <span className="cc-stat">{stat}</span>}
        </span>
        <span className="cc-image">
          {visuel || (image ? <img src={image} alt="" loading="lazy" decoding="async" /> : icone)}
        </span>
        {bandeau && <span className="cc-bandeau">{bandeau}</span>}
        {lignes.map((l, i) => (
          <span key={i} className="cc-ligne">
            {l.icone}<span className="cc-ligne-titre">{l.titre}</span>{l.valeur != null && <b>{l.valeur}</b>}
          </span>
        ))}
        {texte && <span className="cc-texte">{texte}</span>}
        <span className="cc-pied">
          <span>{numero}/{total}</span>
          <span className="cc-rarete" aria-hidden="true">{r.symbole}</span>
        </span>
      </span>
    </Link>
  );
}

// Légende des raretés, avec la règle de chaque série.
export function LegendeRaretes({ regles }) {
  return (
    <div className="cc-legende">
      {Object.entries(RARETES).map(([cle, r]) => (
        <span key={cle}><b className={`cc-symbole rarete-${cle}`}>{r.symbole}</b> {r.nom}{regles?.[cle] ? ` : ${regles[cle]}` : ''}</span>
      ))}
    </div>
  );
}
