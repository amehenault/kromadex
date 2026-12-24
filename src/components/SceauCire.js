// Sceau de cire : galette aux bords irréguliers, anneau en creux et K gravé au centre.
export default function SceauCire({ taille = 46, style }) {
  return (
    <svg className="sceau-cire" width={taille} height={taille} viewBox="0 0 48 48" aria-hidden="true" style={style}>
      <path fill="var(--framboise)" d="M24 2.5c3 0 4.2 2.4 7 2.9s5.2-1.2 7.3.7.8 4.6 2.4 6.9 4.5 3 4.8 5.9-2.2 4.3-2.2 7.1 2.3 4.6 1.6 7.3-3.6 3-5.2 5.3-.9 5.1-3.4 6.4-4.6-.6-7.3.1-4.3 3.1-7.1 2.9-3.9-2.9-6.6-3.7-5.2.7-7.1-1.2-.5-4.8-2-7.1-4.4-3.4-4.6-6.2 2.3-4.2 2.3-7-2.4-4.8-1.5-7.4 3.8-2.9 5.5-5.1 1.3-5 3.8-6.1 4.4.9 7.2.3S21 2.5 24 2.5z" />
      <circle cx="24" cy="24.5" r="14.5" fill="none" stroke="var(--mauve)" strokeWidth="2.2" opacity="0.55" />
      <circle cx="24" cy="24.5" r="12" fill="var(--framboise-clair)" opacity="0.35" />
      <text x="24" y="31" textAnchor="middle" fontSize="19" fontWeight="800" fill="var(--mauve)" fontFamily="Georgia, serif">K</text>
      <path d="M13 16.5c2.5-3.5 6-5.5 10.5-5.8" fill="none" stroke="var(--blanc)" strokeWidth="1.6" strokeLinecap="round" opacity="0.5" />
    </svg>
  );
}
