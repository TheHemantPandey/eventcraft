import { NextResponse } from 'next/server';
import prisma from '@/lib/prisma';
import { requireAdminSession } from '@/lib/auth';

export async function GET() {
  const session = await requireAdminSession();
  if (!session) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  const [rawOrganizations, events, totalRegistrations] = await Promise.all([
    prisma.organization.findMany({
      orderBy: { createdAt: 'desc' },
      select: {
        id: true,
        name: true,
        email: true,
        phone: true,
        logoUrl: true,
        isActive: true,
        createdAt: true,
        _count: { select: { events: true } },
        events: {
          select: {
            _count: { select: { registrations: true } },
          },
        },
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

  const organizations = rawOrganizations.map(({ events: orgEvents, ...org }) => ({
    ...org,
    registrationsCount: orgEvents.reduce((sum, ev) => sum + ev._count.registrations, 0),
  }));

  const activeOrganizationsCount = organizations.filter((o) => o.isActive).length;
  const publishedEventsCount = events.filter((e) => e.status === 'PUBLISHED').length;

  return NextResponse.json({
    admin: session.admin,
    stats: {
      totalOrganizations: organizations.length,
      activeOrganizationsCount,
      totalEvents: events.length,
      publishedEventsCount,
      totalRegistrations,
    },
    organizations,
    events,
  });
}
