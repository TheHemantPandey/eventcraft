import { NextResponse } from 'next/server';
import prisma from '@/lib/prisma';
import { requireOrgSession } from '@/lib/auth';
import { orgUpdateSchema } from '@/validations/auth.schema';

export async function GET() {
  const session = await requireOrgSession();
  if (!session) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }
  return NextResponse.json({ organization: session.org });
}

export async function PATCH(request) {
  const session = await requireOrgSession();
  if (!session) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  try {
    const body = await request.json();
    const parsed = orgUpdateSchema.safeParse(body);

    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message || 'Invalid profile data' },
        { status: 400 }
      );
    }

    const updated = await prisma.organization.update({
      where: { id: session.orgId },
      data: {
        name: parsed.data.name,
        phone: parsed.data.phone,
        logoUrl: parsed.data.logoUrl || null,
        description: parsed.data.description || null,
      },
      select: {
        id: true,
        name: true,
        email: true,
        phone: true,
        logoUrl: true,
        description: true,
      },
    });

    return NextResponse.json({ organization: updated });
  } catch (err) {
    console.error('Profile update error:', err);
    return NextResponse.json({ error: 'Could not update organization profile.' }, { status: 500 });
  }
}
