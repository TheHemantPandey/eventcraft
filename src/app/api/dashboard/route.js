import { NextResponse } from 'next/server';
import prisma from '@/lib/prisma';
import { requireOrgSession } from '@/lib/auth';

export async function GET() {
  const session = await requireOrgSession();
  if (!session) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  try {
    const events = await prisma.event.findMany({
      where: { organizationId: session.orgId },
      orderBy: { date: 'asc' },
      include: {
        ticketCategories: {
          orderBy: { sortOrder: 'asc' },
        },
        _count: {
          select: { registrations: true },
        },
      },
    });

    const recentRegistrations = await prisma.registration.findMany({
      where: {
        event: { organizationId: session.orgId },
      },
      orderBy: { createdAt: 'desc' },
      take: 10,
      select: {
        id: true,
        registrationCode: true,
        participantName: true,
        participantEmail: true,
        createdAt: true,
        event: { select: { id: true, name: true, slug: true } },
        ticketCategory: { select: { name: true } },
      },
    });

    const now = new Date();
    now.setHours(0, 0, 0, 0);

    const upcomingEvents = events.filter((e) => new Date(e.date) >= now);
    const pastEvents = events.filter((e) => new Date(e.date) < now).reverse();

    const totalEvents = events.length;
    const activeEvents = events.filter((e) => e.status === 'PUBLISHED').length;
    const totalRegistrations = events.reduce((acc, e) => acc + e._count.registrations, 0);

    return NextResponse.json({
      organization: session.org,
      stats: { totalEvents, activeEvents, totalRegistrations },
      upcomingEvents,
      pastEvents,
      recentRegistrations,
    });
  } catch (err) {
    console.error('Dashboard error:', err);
    return NextResponse.json({ error: 'Failed to load dashboard.' }, { status: 500 });
  }
}
