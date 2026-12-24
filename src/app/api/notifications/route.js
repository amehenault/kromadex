import { NextResponse } from 'next/server';
import { getUser } from '@/lib/auth';
import { aLire } from '@/lib/notifications';
import { marquerCombatsVus } from '@/lib/combatsEnAttente';

export const dynamic = 'force-dynamic';

export async function GET() {
  const user = await getUser();
  if (!user) return NextResponse.json({ error: 'Non autorisé' }, { status: 401 });
  return NextResponse.json(await aLire(user.id));
}

export async function POST(req) {
  const user = await getUser();
  if (!user) return NextResponse.json({ error: 'Non autorisé' }, { status: 401 });
  const { combatsVus } = await req.json().catch(() => ({}));
  if (['joutes', 'tournois'].includes(combatsVus)) await marquerCombatsVus(user.id, combatsVus);
  return NextResponse.json(await aLire(user.id));
}
