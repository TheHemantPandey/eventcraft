import { NextResponse } from 'next/server';
import prisma from '@/lib/prisma';
import { requireAdminSession } from '@/lib/auth';

export async function GET() {
  const session = await requireAdminSession();
  if (!session) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  const [organizations, events, totalRegistrations] = await Promise.all([
    prisma.organization.findMany({
      orderBy: { createdAt: 'desc' },
      select: {
        id: true,
        name: true,
        email: true,
        phone: true,
        isActive: true,
        createdAt: true,
        _count: { select: { events: true } },
      },
    }),
    prisma.event.findMany({
      orderBy: { createdAt: 'desc' },
      select: {
        id: true,
        name: true,
        slug: true,
        category: true,
        date: true,
        status: true,
        organization: { select: { id: true, name: true } },
        _count: { select: { registrations: true } },
      },
    }),
    prisma.registration.count(),
  ]);

  return NextResponse.json({
    admin: session.admin,
    stats: {
      totalOrganizations: organizations.length,
      totalEvents: events.length,
      totalRegistrations,
    },
    organizations,
    events,
  });
}
