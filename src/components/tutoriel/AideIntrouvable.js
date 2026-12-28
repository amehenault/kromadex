'use client';
import Link from 'next/link';
import { MessageCircle } from 'lucide-react';

// « Tu ne trouves pas tes crayons ? Envoie-nous un message » : ouvre la page d'aide avec le bon sujet.
export default function AideIntrouvable({ quoi, type }) {
  return (
    <Link href={`/aide?type=${type}`} className="btn alt"
      style={{ minHeight: '44px', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '6px', fontWeight: 700, fontSize: '0.85rem', textAlign: 'center', whiteSpace: 'normal', textDecoration: 'none' }}>
      <MessageCircle size={16} aria-hidden="true" style={{ flex: '0 0 auto' }} /> Tu ne trouves pas tes {quoi} ? Envoie-nous un message
    </Link>
  );
}
