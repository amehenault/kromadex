'use client';
import { useState } from 'react';
import { Eye, EyeOff } from 'lucide-react';

// Champ de mot de passe avec un œil pour l'afficher ou le cacher.
export default function MotDePasse({ style, ...props }) {
  const [visible, setVisible] = useState(false);
  return (
    <span style={{ position: 'relative', display: 'block', margin: 'var(--espace-1) 0 var(--espace-2)' }}>
      <input {...props} type={visible ? 'text' : 'password'} autoCapitalize="none" autoCorrect="off" spellCheck={false}
        style={{ ...style, margin: 0, width: '100%', paddingRight: '48px', boxSizing: 'border-box' }} />
      <button type="button" onClick={() => setVisible((v) => !v)} aria-label={visible ? 'Cacher le mot de passe' : 'Afficher le mot de passe'} aria-pressed={visible}
        style={{ position: 'absolute', top: 0, right: 0, bottom: 0, width: '44px', minHeight: '44px', border: 'none', background: 'transparent', cursor: 'pointer',
          display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'var(--texte-secondaire)' }}>
        {visible ? <EyeOff size={20} aria-hidden="true" /> : <Eye size={20} aria-hidden="true" />}
      </button>
    </span>
  );
}
