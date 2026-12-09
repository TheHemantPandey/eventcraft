import { NextResponse } from 'next/server';
import { requireOrgSession } from '@/lib/auth';

export async function GET() {
  const session = await requireOrgSession();
  if (!session) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }
  return NextResponse.json({ organization: session.org });
}
