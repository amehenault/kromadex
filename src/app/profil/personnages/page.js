import { redirect } from 'next/navigation';
import { getUser } from '@/lib/auth';
import MesPersonnages from './mesPersonnages';

export const dynamic = 'force-dynamic';

export default async function PersonnagesPage() {
  if (!(await getUser())) redirect('/login');
  return <MesPersonnages />;
}
