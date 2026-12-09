import { NextResponse } from 'next/server';
import prisma from '@/lib/prisma';
import { requireOrgSession } from '@/lib/auth';
import { getOrgEventById } from '@/services/event.service';
import { buildParticipantWhere } from '@/services/registration.service';

export async function GET(request, { params }) {
  const session = await requireOrgSession();
  if (!session) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  const { id } = await params;
  const check = await getOrgEventById(session.orgId, id);
  if (check.status !== 200) {
    return NextResponse.json(
      { error: check.status === 403 ? 'Forbidden' : 'Event not found' },
      { status: check.status }
    );
  }

  const { searchParams } = new URL(request.url);
  const where = buildParticipantWhere(id, searchParams);

  const [participants, allDates] = await Promise.all([
    prisma.registration.findMany({
      where,
      orderBy: { createdAt: 'desc' },
      include: {
        ticketCategory: { select: { id: true, name: true } },
      },
    }),
    prisma.registration.findMany({
      where: { eventId: id },
      select: { createdAt: true },
      orderBy: { createdAt: 'asc' },
    }),
  ]);

  return NextResponse.json({
    event: check.event,
    participants,
    registrationDates: allDates.map((r) => r.createdAt),
  });
}
