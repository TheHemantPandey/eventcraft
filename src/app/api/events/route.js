import { NextResponse } from 'next/server';
import prisma from '@/lib/prisma';
import { requireOrgSession } from '@/lib/auth';
import { createEventSchema } from '@/validations/event.schema';
import { createEventWithTickets } from '@/services/event.service';

export async function GET() {
  const session = await requireOrgSession();
  if (!session) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  const events = await prisma.event.findMany({
    where: { organizationId: session.orgId },
    orderBy: { createdAt: 'desc' },
    include: {
      ticketCategories: { orderBy: { sortOrder: 'asc' } },
      _count: { select: { registrations: true } },
    },
  });

  return NextResponse.json({ events });
}

export async function POST(request) {
  const session = await requireOrgSession();
  if (!session) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  try {
    const body = await request.json();
    const parsed = createEventSchema.safeParse(body);

    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message || 'Invalid event data' },
        { status: 400 }
      );
    }

    const event = await createEventWithTickets(session.orgId, parsed.data);
    return NextResponse.json({ event }, { status: 201 });
  } catch (err) {
    console.error('Create event error:', err);
    return NextResponse.json({ error: 'Failed to create event.' }, { status: 500 });
  }
}
