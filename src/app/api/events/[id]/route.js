import { NextResponse } from 'next/server';
import prisma from '@/lib/prisma';
import { requireOrgSession } from '@/lib/auth';
import { getOrgEventById } from '@/services/event.service';
import { updateEventSchema } from '@/validations/event.schema';

export async function GET(_request, { params }) {
  const session = await requireOrgSession();
  if (!session) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  const { id } = await params;
  const result = await getOrgEventById(session.orgId, id);
  if (result.status === 404) {
    return NextResponse.json({ error: 'Event not found' }, { status: 404 });
  }
  if (result.status === 403) {
    return NextResponse.json({ error: 'Forbidden' }, { status: 403 });
  }

  return NextResponse.json({ event: result.event });
}

export async function PATCH(request, { params }) {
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
    const parsed = updateEventSchema.safeParse(body);

    if (!parsed.success) {
      return NextResponse.json(
        {
          error: parsed.error.issues[0]?.message || 'Invalid event update data',
          issues: parsed.error.issues,
        },
        { status: 400 }
      );
    }

    const d = parsed.data;
    const updateData = {};
    if (d.name !== undefined) updateData.name = d.name;
    if (d.description !== undefined) updateData.description = d.description;
    if (d.category !== undefined) updateData.category = d.category;
    if (d.date !== undefined) updateData.date = new Date(d.date);
    if (d.startTime !== undefined) updateData.startTime = d.startTime;
    if (d.endTime !== undefined) updateData.endTime = d.endTime;
    if (d.mode !== undefined) updateData.mode = d.mode;
    if (d.venue !== undefined) updateData.venue = d.venue;
    if (d.organizerDetails !== undefined) updateData.organizerDetails = d.organizerDetails || null;
    if (d.contactEmail !== undefined) updateData.contactEmail = d.contactEmail;
    if (d.contactPhone !== undefined) updateData.contactPhone = d.contactPhone || null;
    if (d.bannerUrl !== undefined) updateData.bannerUrl = d.bannerUrl || null;
    if (d.logoUrl !== undefined) updateData.logoUrl = d.logoUrl || null;
    if (d.galleryImages !== undefined) updateData.galleryImages = d.galleryImages;
    if (d.promoVideoUrl !== undefined) updateData.promoVideoUrl = d.promoVideoUrl || null;
    if (d.maxRegistrations !== undefined) updateData.maxRegistrations = d.maxRegistrations;
    if (d.regStartDate !== undefined) updateData.regStartDate = new Date(d.regStartDate);
    if (d.regEndDate !== undefined) updateData.regEndDate = new Date(d.regEndDate);
    if (d.landingConfig !== undefined) updateData.landingConfig = d.landingConfig;
    if (d.formSchema !== undefined) updateData.formSchema = d.formSchema;
    if (d.status && check.event.status !== 'TAKEDOWN') {
      updateData.status = d.status;
    }

    const updated = await prisma.event.update({
      where: { id },
      data: updateData,
      include: {
        ticketCategories: { orderBy: { sortOrder: 'asc' } },
      },
    });

    return NextResponse.json({ event: updated });
  } catch (err) {
    console.error('Update event error:', err);
    return NextResponse.json({ error: 'Failed to update event.' }, { status: 500 });
  }
}

export async function DELETE(_request, { params }) {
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

  await prisma.event.delete({ where: { id } });
  return NextResponse.json({ ok: true });
}
