import { NextResponse } from 'next/server';
import prisma from '@/lib/prisma';
import { requireOrgSession } from '@/lib/auth';
import { getOrgEventById } from '@/services/event.service';
import { updateTicketsSchema } from '@/validations/event.schema';

export async function PUT(request, { params }) {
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

  try {
    const body = await request.json();
    const parsed = updateTicketsSchema.safeParse(body);

    if (!parsed.success) {
      return NextResponse.json(
        {
          error: parsed.error.issues[0]?.message || 'Invalid ticket configuration.',
          issues: parsed.error.issues,
        },
        { status: 400 }
      );
    }

    const { maxRegistrations, regStartDate, regEndDate, ticketCategories } = parsed.data;

    await prisma.$transaction(async (tx) => {
      await tx.event.update({
        where: { id },
        data: {
          maxRegistrations,
          regStartDate: new Date(regStartDate),
          regEndDate: new Date(regEndDate),
        },
      });

      const incomingIds = new Set(ticketCategories.filter((t) => t.id).map((t) => t.id));
      const existing = await tx.ticketCategory.findMany({
        where: { eventId: id },
        include: { _count: { select: { registrations: true } } },
      });

      for (const ex of existing) {
        if (!incomingIds.has(ex.id)) {
          if (ex._count.registrations > 0) {
            throw new Error(`Cannot delete "${ex.name}" because it already has registrations.`);
          }
          await tx.ticketCategory.delete({ where: { id: ex.id } });
        }
      }

      for (let i = 0; i < ticketCategories.length; i++) {
        const tier = ticketCategories[i];
        if (tier.id) {
          await tx.ticketCategory.update({
            where: { id: tier.id },
            data: {
              name: tier.name,
              description: tier.description || null,
              capacity: tier.capacity,
              sortOrder: i,
            },
          });
        } else {
          await tx.ticketCategory.create({
            data: {
              eventId: id,
              name: tier.name,
              description: tier.description || null,
              capacity: tier.capacity,
              sortOrder: i,
            },
          });
        }
      }
    });

    const refreshed = await getOrgEventById(session.orgId, id);
    return NextResponse.json({ event: refreshed.event });
  } catch (err) {
    return NextResponse.json(
      { error: err.message || 'Failed to update tickets.' },
      { status: 400 }
    );
  }
}
