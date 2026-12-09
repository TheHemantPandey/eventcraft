import { NextResponse } from 'next/server';
import prisma from '@/lib/prisma';
import { requireOrgSession } from '@/lib/auth';
import { getOrgEventById } from '@/services/event.service';
import { formatParticipantsCsv } from '@/lib/csv';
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

  const participants = await prisma.registration.findMany({
    where,
    orderBy: { createdAt: 'desc' },
    include: {
      ticketCategory: { select: { name: true } },
    },
  });

  const csv = formatParticipantsCsv(check.event.formSchema, participants);
  const filename = `${check.event.slug}-participants.csv`;

  return new NextResponse(csv, {
    status: 200,
    headers: {
      'Content-Type': 'text/csv; charset=utf-8',
      'Content-Disposition': `attachment; filename="${filename}"`,
    },
  });
}
