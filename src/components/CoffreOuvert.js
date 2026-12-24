// Coffre au trésor qui s'ouvre : le couvercle bascule, une gemme monte et des étincelles à 4 branches jaillissent.
// Bois : teintes du parchemin (exception de brun permise) ; ferrures en ocre ; gemme framboise.
const ETINCELLE = 'M0 -10 C1 -3 3 -1 10 0 C3 1 1 3 0 10 C-1 3 -3 1 -10 0 C-3 -1 -1 -3 0 -10Z';
const ETINCELLES = [
  { x: 22, y: 30, t: 0.9, d: 0.55 }, { x: 98, y: 26, t: 1.1, d: 0.7 }, { x: 40, y: 12, t: 0.6, d: 0.8 },
  { x: 82, y: 10, t: 0.75, d: 0.62 }, { x: 60, y: 4, t: 0.55, d: 0.9 }, { x: 12, y: 54, t: 0.5, d: 0.95 }, { x: 108, y: 52, t: 0.6, d: 0.75 },
];

export default function CoffreOuvert({ taille = 140 }) {
  return (
    <svg className="coffre-ouvert" width={taille} height={taille * 0.85} viewBox="0 0 120 102" aria-hidden="true">
      {/* Lueur qui sort du coffre */}
      <ellipse className="coffre-lueur" cx="60" cy="58" rx="34" ry="20" fill="var(--ocre-clair)" />
      {/* Gemme qui monte */}
      <g className="coffre-gemme">
        <path d="M60 34 l10 10 -10 14 -10 -14z" fill="var(--framboise)" />
        <path d="M60 34 l10 10 h-20z" fill="var(--framboise-clair)" />
        <path d="M55 41 l3 -3" stroke="var(--blanc)" strokeWidth="1.5" strokeLinecap="round" />
      </g>
      {/* Corps du coffre */}
      <rect x="24" y="58" width="72" height="38" rx="4" fill="var(--parchemin-rouleau-fonce)" />
      <rect x="24" y="58" width="72" height="9" fill="var(--parchemin-brule)" />
      <rect x="24" y="70" width="72" height="3" fill="var(--parchemin-brule)" opacity="0.5" />
      <rect x="24" y="82" width="72" height="3" fill="var(--parchemin-brule)" opacity="0.5" />
      <rect x="30" y="58" width="6" height="38" fill="var(--ocre)" />
      <rect x="84" y="58" width="6" height="38" fill="var(--ocre)" />
      <rect x="53" y="64" width="14" height="16" rx="2" fill="var(--ocre)" />
      <circle cx="60" cy="71" r="2.5" fill="var(--parchemin-brule)" />
      {/* Couvercle (bascule autour de la charnière arrière) */}
      <g className="coffre-couvercle">
        <path d="M24 58 V48 Q60 30 96 48 V58 Z" fill="var(--parchemin-rouleau)" />
        <path d="M24 48 Q60 30 96 48" fill="none" stroke="var(--parchemin-brule)" strokeWidth="2.5" />
        <rect x="30" y="40" width="6" height="18" fill="var(--ocre)" />
        <rect x="84" y="40" width="6" height="18" fill="var(--ocre)" />
      </g>
      {/* Étincelles à 4 branches */}
      {ETINCELLES.map((e, i) => (
        <path key={i} className="coffre-etincelle" d={ETINCELLE} fill={i % 2 ? 'var(--ocre-clair)' : 'var(--framboise-clair)'}
          style={{ '--x': `${e.x}px`, '--y': `${e.y}px`, '--t': e.t, animationDelay: `${e.d}s` }} />
      ))}
    </svg>
  );
}
