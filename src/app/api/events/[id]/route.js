import { NextResponse } from 'next/server';
import prisma from '@/lib/prisma';
import { requireOrgSession } from '@/lib/auth';
import { getOrgEventById } from '@/services/event.service';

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
    const allowedStatus = ['DRAFT', 'PUBLISHED', 'CLOSED', 'CANCELLED'];

    const updateData = {};
    if (body.name !== undefined) updateData.name = String(body.name).trim();
    if (body.description !== undefined) updateData.description = String(body.description).trim();
    if (body.category !== undefined) updateData.category = String(body.category).trim();
    if (body.date !== undefined) updateData.date = new Date(body.date);
    if (body.startTime !== undefined) updateData.startTime = String(body.startTime);
    if (body.endTime !== undefined) updateData.endTime = String(body.endTime);
    if (body.mode === 'ONLINE' || body.mode === 'OFFLINE') updateData.mode = body.mode;
    if (body.venue !== undefined) updateData.venue = String(body.venue).trim();
    if (body.organizerDetails !== undefined) updateData.organizerDetails = body.organizerDetails || null;
    if (body.contactEmail !== undefined) updateData.contactEmail = String(body.contactEmail).trim();
    if (body.contactPhone !== undefined) updateData.contactPhone = body.contactPhone || null;
    if (body.bannerUrl !== undefined) updateData.bannerUrl = body.bannerUrl || null;
    if (body.logoUrl !== undefined) updateData.logoUrl = body.logoUrl || null;
    if (body.galleryImages !== undefined) updateData.galleryImages = body.galleryImages;
    if (body.promoVideoUrl !== undefined) updateData.promoVideoUrl = body.promoVideoUrl || null;
    if (body.maxRegistrations !== undefined) updateData.maxRegistrations = Number(body.maxRegistrations);
    if (body.regStartDate !== undefined) updateData.regStartDate = new Date(body.regStartDate);
    if (body.regEndDate !== undefined) updateData.regEndDate = new Date(body.regEndDate);
    if (body.landingConfig !== undefined) updateData.landingConfig = body.landingConfig;
    if (body.formSchema !== undefined) updateData.formSchema = body.formSchema;
    if (body.status && allowedStatus.includes(body.status) && check.event.status !== 'TAKEDOWN') {
      updateData.status = body.status;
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
