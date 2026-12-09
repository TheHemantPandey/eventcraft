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

  if (typeof body.isActive !== 'boolean') {
    return NextResponse.json({ error: 'isActive boolean is required.' }, { status: 400 });
  }

  try {
    const org = await prisma.organization.update({
      where: { id },
      data: { isActive: body.isActive },
      select: { id: true, isActive: true },
    });

    return NextResponse.json({ organization: org });
  } catch (err) {
    if (err?.code === 'P2025') {
      return NextResponse.json({ error: 'Organization not found.' }, { status: 404 });
    }
    console.error('Admin toggle org error:', err);
    return NextResponse.json({ error: 'Failed to update organization.' }, { status: 500 });
  }
}
