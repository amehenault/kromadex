import { NextResponse } from 'next/server';
import { getUser } from '@/lib/auth';
import { commentairesRecus, marquerCommentairesVus } from '@/lib/commentairesRecus';

export const dynamic = 'force-dynamic';

export async function GET() {
  const user = await getUser();
  if (!user) return NextResponse.json({ error: 'Non autorisé' }, { status: 401 });
  return NextResponse.json({ commentaires: await commentairesRecus(user.id) });
}

export async function POST() {
  const user = await getUser();
  if (!user) return NextResponse.json({ error: 'Non autorisé' }, { status: 401 });
  await marquerCommentairesVus(user.id);
  return NextResponse.json({ ok: true });
}
