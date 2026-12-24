// Emplacements vides, comme dans un jeu : des cases en losange qui attendent d'être remplies.
export default function Emplacements({ nombre = 5, texte }) {
  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '8px', minWidth: 0 }}>
      <div className="emplacements" aria-hidden="true">
        {Array.from({ length: nombre }, (_, i) => <span key={i} className="emplacement" />)}
      </div>
      {texte && <small style={{ color: 'var(--texte-secondaire)' }}>{texte}</small>}
    </div>
  );
}
