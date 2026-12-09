import { redirect } from 'next/navigation';
import { requireOrgSession } from '@/lib/auth';
import { DashboardShell } from '@/components/layout/DashboardShell';

export default async function DashboardLayout({ children }) {
  const session = await requireOrgSession();
  if (!session) {
    redirect('/login');
  }

  return <DashboardShell organization={session.org}>{children}</DashboardShell>;
}
