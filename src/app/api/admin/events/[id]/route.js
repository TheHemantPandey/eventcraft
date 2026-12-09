import { NextResponse } from 'next/server';
import prisma from '@/lib/prisma';
import { requireAdminSession } from '@/lib/auth';

export async function PATCH(request, { params }) {
  const session = await requireAdminSession();
  if (!session) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  const { id } = await params;
  const body = await request.json();
  const allowed = ['TAKEDOWN', 'PUBLISHED', 'DRAFT'];

  if (!allowed.includes(body.status)) {
    return NextResponse.json({ error: 'Invalid status' }, { status: 400 });
  }

  const event = await prisma.event.update({
    where: { id },
    data: { status: body.status },
    select: { id: true, status: true },
  });

  return NextResponse.json({ event });
}
