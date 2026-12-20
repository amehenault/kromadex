// Mention légale : le contenu vient des membres, et Kromadex n'est affilié à aucune marque.
export const TEXTE_MENTION_LEGALE = 'Les noms, titres, personnages et images sont publiés par les membres. Les titres, couvertures et personnages cités restent la propriété exclusive de leurs éditeurs et ayants droit respectifs. Kromadex n’est affilié à aucune de ces marques ni approuvé par elles.';

export default function MentionLegale({ style }) {
  return (
    <p style={{ margin: 'var(--espace-4) 0 0', fontSize: '0.6rem', lineHeight: 1.35, color: 'var(--texte-secondaire)', textAlign: 'center', ...style }}>
      {TEXTE_MENTION_LEGALE}
    </p>
  );
}
