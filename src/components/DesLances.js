import { Dice3, Dice5 } from 'lucide-react';

// Deux dés séparés qui se brassent, se mélangent (ils échangent leur place) puis retombent.
// S'utilise comme une icône : <DesLances size={18} />.
export default function DesLances({ size = 20, style, className = '', ...reste }) {
  const de = Math.round(size * 0.72);
  return (
    <span className={`des-lances ${className}`} aria-hidden="true" {...reste}
      style={{ '--ecart': `${Math.round(size * 0.62)}px`, display: 'inline-flex', alignItems: 'center', gap: Math.round(size * 0.06), height: size, ...style }}>
      <Dice5 size={de} className="de-a" />
      <Dice3 size={de} className="de-b" />
    </span>
  );
}
