import { redirect } from 'next/navigation';
import { getUser } from '@/lib/auth';
import CommentairesRecus from './commentairesRecus';

export const dynamic = 'force-dynamic';

export default async function CommentairesPage() {
  if (!(await getUser())) redirect('/login');
  return <CommentairesRecus />;
}
